import { apiRequest } from './apiClient.js';

export function listCategories() {
  return apiRequest('/categories');
}

export function createCategory(data) {
  return apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateCategory(categoryId, data) {
  return apiRequest(`/categories/${categoryId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteCategory(categoryId) {
  return apiRequest(`/categories/${categoryId}`, {
    method: 'DELETE',
  });
}
