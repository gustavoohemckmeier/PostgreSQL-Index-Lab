import { apiRequest } from './apiClient.js';

export function getDashboardSummary() {
  return apiRequest('/dashboard/summary');
}
