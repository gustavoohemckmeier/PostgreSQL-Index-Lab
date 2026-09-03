import { asyncHandler } from '../utils/asyncHandler.js';
import { parseInteger } from '../utils/numberUtils.js';
import * as productService from '../services/productService.js';

export const listProducts = asyncHandler(async (request, response) => {
  const products = await productService.listProducts(request.query);
  response.json(products);
});

export const getProduct = asyncHandler(async (request, response) => {
  const product = await productService.getProduct(parseInteger(request.params.id));
  response.json(product);
});

export const createProduct = asyncHandler(async (request, response) => {
  const product = await productService.createProduct(request.body);
  response.status(201).json(product);
});

export const updateProduct = asyncHandler(async (request, response) => {
  const product = await productService.updateProduct(parseInteger(request.params.id), request.body);
  response.json(product);
});

export const deleteProduct = asyncHandler(async (request, response) => {
  await productService.deleteProduct(parseInteger(request.params.id));
  response.status(204).send();
});
