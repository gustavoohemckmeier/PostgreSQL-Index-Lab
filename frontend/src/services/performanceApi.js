import { apiRequest } from './apiClient.js';

export function listPerformanceScenarios() {
  return apiRequest('/performance/scenarios');
}

export function runPerformanceScenario(key) {
  return apiRequest(`/performance/scenarios/${key}/run`, {
    method: 'POST',
  });
}
