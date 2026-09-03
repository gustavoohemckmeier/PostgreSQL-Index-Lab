import { asyncHandler } from '../utils/asyncHandler.js';
import { parseInteger } from '../utils/numberUtils.js';
import * as categoryService from '../services/categoryService.js';

export const listCategories = asyncHandler(async (request, response) => {
  const categories = await categoryService.listCategories();
  response.json(categories);
});

export const getCategory = asyncHandler(async (request, response) => {
  const category = await categoryService.getCategory(parseInteger(request.params.id));
  response.json(category);
});

export const createCategory = asyncHandler(async (request, response) => {
  const category = await categoryService.createCategory(request.body);
  response.status(201).json(category);
});

export const updateCategory = asyncHandler(async (request, response) => {
  const category = await categoryService.updateCategory(parseInteger(request.params.id), request.body);
  response.json(category);
});

export const deleteCategory = asyncHandler(async (request, response) => {
  await categoryService.deleteCategory(parseInteger(request.params.id));
  response.status(204).send();
});
