import { prisma } from '../database/prismaClient.js';

export async function findAllCategories() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });
}

export async function findCategoryById(categoryId) {
  return prisma.category.findUnique({
    where: { id: categoryId },
  });
}

export async function createCategory(data) {
  return prisma.category.create({ data });
}

export async function updateCategory(categoryId, data) {
  return prisma.category.update({
    where: { id: categoryId },
    data,
  });
}

export async function deleteCategory(categoryId) {
  return prisma.category.delete({
    where: { id: categoryId },
  });
}
