const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Não foi possível completar a requisição.');
  }

  return data;
}
