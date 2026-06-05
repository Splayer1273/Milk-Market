import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './api/client';
import { mockCustomers, paginate, filterBySearch } from './mocks';

export async function fetchCustomers(params = {}) {
  try {
    const { data, pagination } = await apiGet('/customers', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = [...mockCustomers];
    items = filterBySearch(items, params.search, ['name', 'mobile', 'area', 'address']);
    if (params.status) items = items.filter((c) => c.status === params.status);
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}

export async function createCustomer(payload) {
  const { data } = await apiPost('/customers', payload);
  return data;
}

export async function updateCustomer(id, payload) {
  const { data } = await apiPut(`/customers/${id}`, payload);
  return data;
}

export async function suspendCustomer(id) {
  const { data } = await apiPatch(`/customers/${id}/suspend`);
  return data;
}

export async function pauseMyDelivery() {
  const { data } = await apiPatch('/customers/me/pause');
  return data;
}

export async function resumeMyDelivery() {
  const { data } = await apiPatch('/customers/me/resume');
  return data;
}

export async function deleteCustomer(id) {
  await apiDelete(`/customers/${id}`);
}

export async function exportCustomers() {
  const { data } = await apiGet('/customers/export');
  return data;
}
