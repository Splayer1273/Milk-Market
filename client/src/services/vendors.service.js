import { apiGet, apiPost, apiPut, apiPatch } from './api/client';
import { mockVendors, paginate } from './mocks';

export async function fetchVendors(params = {}) {
  try {
    const { data, pagination } = await apiGet('/vendors', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    const { data, pagination } = paginate(mockVendors, Number(params.page) || 1, 20);
    return { data, pagination, fromMock: true };
  }
}

export async function fetchVendor(id) {
  const { data } = await apiGet(`/vendors/${id}`);
  return data;
}

export async function createVendor(payload) {
  const { data } = await apiPost('/vendors', payload);
  return data;
}

export async function recordVendorPayment(vendorId, { amount, notes }) {
  const { data } = await apiPost(`/vendors/${vendorId}/payments`, { amount, notes });
  return data;
}
