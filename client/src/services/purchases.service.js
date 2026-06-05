import { apiGet, apiPost } from './api/client';

export async function fetchPurchases(params = {}) {
  const { data, pagination } = await apiGet('/purchases', { params });
  return { data: data ?? [], pagination, fromMock: false };
}

export async function createPurchase(payload) {
  const { data } = await apiPost('/purchases', payload);
  return data;
}

export async function createPurchaseReturn(payload) {
  const { data } = await apiPost('/purchases/return', payload);
  return data;
}
