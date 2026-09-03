import { asyncHandler } from '../utils/asyncHandler.js';
import * as productService from '../services/productService.js';

export const getDashboardSummary = asyncHandler(async (request, response) => {
  const summary = await productService.getDashboardSummary();
  response.json(summary);
});
