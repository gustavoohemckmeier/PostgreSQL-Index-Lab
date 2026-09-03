import { AppError } from '../utils/AppError.js';
import { performanceQueries } from '../repositories/performanceRepository.js';

export function listPerformanceScenarios() {
  return Object.entries(performanceQueries).map(([key, scenario]) => ({
    key,
    title: scenario.title,
    indexName: scenario.indexName,
    explanation: scenario.explanation,
  }));
}

export async function runPerformanceScenario(key) {
  const scenario = performanceQueries[key];

  if (!scenario) {
    throw new AppError('Cenário de performance não encontrado.', 404);
  }

  const result = await scenario.run();

  return {
    key,
    title: scenario.title,
    indexName: scenario.indexName,
    educationalExplanation: scenario.explanation,
    ...result,
  };
}
