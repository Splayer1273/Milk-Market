import { apiGet, apiPost, apiPatch, apiDelete } from './api/client';

export async function fetchRoutes() {
  const { data } = await apiGet('/routes');
  return data ?? [];
}

export async function createRoute(payload) {
  const { data } = await apiPost('/routes', payload);
  return data;
}

export async function updateRoute(id, payload) {
  const { data } = await apiPatch(`/routes/${id}`, payload);
  return data;
}

export async function deleteRoute(id) {
  await apiDelete(`/routes/${id}`);
}
