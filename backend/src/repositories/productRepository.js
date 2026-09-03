import { prisma } from '../database/prismaClient.js';

export async function findProducts(filters) {
  const where = buildProductWhere(filters);
  const orderBy = buildProductOrder(filters.sortDirection);
  const skip = (filters.page - 1) * filters.pageSize;

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: filters.pageSize,
      include: { category: true },
    }),
    prisma.product.count({ where }),
  ]);

  return { items, total };
}

export async function findProductById(productId) {
  return prisma.product.findUnique({
    where: { id: productId },
    include: { category: true },
  });
}

export async function createProduct(data) {
  const createdProduct = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      sku: data.sku,
      categoryId: data.categoryId,
      price: data.price,
      stock: data.stock,
      active: data.active,
      latitude: data.latitude,
      longitude: data.longitude,
    },
  });

  await updateProductLocation(createdProduct.id, data.latitude, data.longitude);
  return findProductById(createdProduct.id);
}

export async function updateProduct(productId, data) {
  const updatedProduct = await prisma.product.update({
    where: { id: productId },
    data,
  });

  if (data.latitude !== undefined || data.longitude !== undefined) {
    await updateProductLocation(updatedProduct.id, updatedProduct.latitude, updatedProduct.longitude);
  }

  return findProductById(updatedProduct.id);
}

export async function deleteProduct(productId) {
  return prisma.product.delete({
    where: { id: productId },
  });
}

export async function countProductsByStatus() {
  const [totalProducts, activeProducts, inactiveProducts, categories] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { active: true } }),
    prisma.product.count({ where: { active: false } }),
    prisma.category.count(),
  ]);

  return { totalProducts, activeProducts, inactiveProducts, categories };
}

function buildProductWhere(filters) {
  const where = {};

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { sku: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.minimumPrice !== null || filters.maximumPrice !== null) {
    where.price = {};

    if (filters.minimumPrice !== null) {
      where.price.gte = filters.minimumPrice;
    }

    if (filters.maximumPrice !== null) {
      where.price.lte = filters.maximumPrice;
    }
  }

  return where;
}

function buildProductOrder(sortDirection) {
  if (sortDirection === 'desc') {
    return { price: 'desc' };
  }

  return { price: 'asc' };
}

async function updateProductLocation(productId, latitude, longitude) {
  /*
  Prisma ainda não modela o tipo PostGIS geography no schema de forma nativa.
  Por isso usamos SQL parametrizado apenas neste ponto, mantendo o restante do
  CRUD com Prisma. O uso de template tag protege os valores contra injeção.
  */
  await prisma.$executeRaw`
    UPDATE products
    SET location = ST_SetSRID(ST_MakePoint(${Number(longitude)}, ${Number(latitude)}), 4326)::geography
    WHERE id = ${productId}
  `;
}
