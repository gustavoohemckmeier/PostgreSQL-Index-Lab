import { AppError } from '../utils/AppError.js';
import { parseInteger, parseNumber } from '../utils/numberUtils.js';
import * as categoryRepository from '../repositories/categoryRepository.js';
import * as productRepository from '../repositories/productRepository.js';

export async function listProducts(query) {
  const filters = {
    search: query.search?.trim() || '',
    categoryId: parseNumber(query.categoryId),
    minimumPrice: parseNumber(query.minimumPrice),
    maximumPrice: parseNumber(query.maximumPrice),
    sortDirection: query.sortDirection === 'desc' ? 'desc' : 'asc',
    page: Math.max(parseInteger(query.page, 1), 1),
    pageSize: Math.min(Math.max(parseInteger(query.pageSize, 20), 1), 100),
  };

  const result = await productRepository.findProducts(filters);

  return {
    items: result.items,
    total: result.total,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.ceil(result.total / filters.pageSize),
  };
}

export async function getProduct(productId) {
  const product = await productRepository.findProductById(productId);

  if (!product) {
    throw new AppError('Produto não encontrado.', 404);
  }

  return product;
}

export async function createProduct(data) {
  const productData = await buildValidatedProductData(data);
  return productRepository.createProduct(productData);
}

export async function updateProduct(productId, data) {
  await getProduct(productId);
  const productData = await buildValidatedProductData(data);
  return productRepository.updateProduct(productId, productData);
}

export async function deleteProduct(productId) {
  await getProduct(productId);
  return productRepository.deleteProduct(productId);
}

export async function getDashboardSummary() {
  return productRepository.countProductsByStatus();
}

async function buildValidatedProductData(data) {
  const categoryId = Number(data.categoryId);
  const category = await categoryRepository.findCategoryById(categoryId);

  if (!category) {
    throw new AppError('Informe uma categoria existente.');
  }

  if (!data.name || data.name.trim().length < 2) {
    throw new AppError('Informe um nome de produto com pelo menos 2 caracteres.');
  }

  if (!data.sku || data.sku.trim().length < 3) {
    throw new AppError('Informe um SKU com pelo menos 3 caracteres.');
  }

  const price = Number(data.price);
  const stock = Number(data.stock);
  const latitude = Number(data.latitude);
  const longitude = Number(data.longitude);

  if (Number.isNaN(price) || price < 0) {
    throw new AppError('Informe um preço válido.');
  }

  if (!Number.isInteger(stock) || stock < 0) {
    throw new AppError('Informe um estoque inteiro e maior ou igual a zero.');
  }

  if (Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    throw new AppError('Informe uma latitude entre -90 e 90.');
  }

  if (Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    throw new AppError('Informe uma longitude entre -180 e 180.');
  }

  return {
    name: data.name.trim(),
    description: data.description?.trim() || 'Sem descrição.',
    sku: data.sku.trim().toUpperCase(),
    categoryId,
    price,
    stock,
    active: data.active !== false,
    latitude,
    longitude,
  };
}
