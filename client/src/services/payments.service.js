import { apiGet } from './api/client';
import { mockPayments, paginate } from './mocks';

export async function fetchPayments(params = {}) {
  try {
    const { data, pagination } = await apiGet('/payments', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = [...mockPayments];
    if (params.status) items = items.filter((p) => p.status === params.status);
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}

export async function fetchMyPayments(params = {}) {
  try {
    const { data, pagination } = await apiGet('/payments/my', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    return { data: [], pagination: undefined, fromMock: true };
  }
}
