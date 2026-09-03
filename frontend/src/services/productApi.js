import { apiRequest } from './apiClient.js';

export function listProducts(filters) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, value);
    }
  });

  return apiRequest(`/products?${params.toString()}`);
}

export function createProduct(data) {
  return apiRequest('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteProduct(productId) {
  return apiRequest(`/products/${productId}`, {
    method: 'DELETE',
  });
}
