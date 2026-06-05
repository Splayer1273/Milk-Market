import { apiGet, apiPost, apiPut } from './api/client';
import { mockProducts } from './mocks';

export async function fetchProducts(params = {}) {
  try {
    const { data, pagination } = await apiGet('/products', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    return { data: mockProducts, fromMock: true };
  }
}

export async function createProduct(payload) {
  const { data } = await apiPost('/products', payload);
  return data;
}

export async function updateProduct(id, payload) {
  const { data } = await apiPut(`/products/${id}`, payload);
  return data;
}
