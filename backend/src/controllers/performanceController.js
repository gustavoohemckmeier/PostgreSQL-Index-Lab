import { asyncHandler } from '../utils/asyncHandler.js';
import * as performanceService from '../services/performanceService.js';

export const listPerformanceScenarios = asyncHandler(async (request, response) => {
  response.json(performanceService.listPerformanceScenarios());
});

export const runPerformanceScenario = asyncHandler(async (request, response) => {
  const result = await performanceService.runPerformanceScenario(request.params.key);
  response.json(result);
});
