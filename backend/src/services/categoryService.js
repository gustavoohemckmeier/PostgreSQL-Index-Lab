import { AppError } from '../utils/AppError.js';
import * as categoryRepository from '../repositories/categoryRepository.js';

export async function listCategories() {
  return categoryRepository.findAllCategories();
}

export async function getCategory(categoryId) {
  const category = await categoryRepository.findCategoryById(categoryId);

  if (!category) {
    throw new AppError('Categoria não encontrada.', 404);
  }

  return category;
}

export async function createCategory(data) {
  validateCategoryData(data);

  return categoryRepository.createCategory({
    name: data.name.trim(),
    description: data.description?.trim() || null,
  });
}

export async function updateCategory(categoryId, data) {
  await getCategory(categoryId);
  validateCategoryData(data);

  return categoryRepository.updateCategory(categoryId, {
    name: data.name.trim(),
    description: data.description?.trim() || null,
  });
}

export async function deleteCategory(categoryId) {
  await getCategory(categoryId);
  return categoryRepository.deleteCategory(categoryId);
}

function validateCategoryData(data) {
  if (!data.name || data.name.trim().length < 2) {
    throw new AppError('Informe um nome de categoria com pelo menos 2 caracteres.');
  }
}
