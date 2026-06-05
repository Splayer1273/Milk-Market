import { apiGet, apiPost, apiPatch } from './api/client';
import { mockDeliveries, paginate } from './mocks';

export async function fetchDeliveries(params = {}) {
  try {
    const { data, pagination } = await apiGet('/deliveries', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = [...mockDeliveries];
    if (params.status) items = items.filter((d) => d.status === params.status);
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}

export async function fetchMyDeliveries(params = {}) {
  const today = new Date().toISOString().split('T')[0];
  const { data } = await apiGet('/deliveries/my', { params: { date: params.date || today, ...params } });
  return { data: data ?? [], fromMock: false };
}

export async function generateDeliverySheet({ date, routeId }) {
  const { data } = await apiPost('/deliveries/generate', { date, routeId });
  return data;
}

export async function updateDeliveryStatus(id, status, notes) {
  const { data } = await apiPatch(`/deliveries/${id}/status`, { status, notes });
  return data;
}
