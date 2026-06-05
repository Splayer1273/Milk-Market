import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './api/client';
import { mockWorkers, paginate, filterBySearch } from './mocks';

export async function fetchWorkers(params = {}) {
  try {
    const { data, pagination } = await apiGet('/workers', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = filterBySearch(mockWorkers, params.search, ['user.name', 'user.mobile']);
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}

export async function fetchWorker(id) {
  const { data } = await apiGet(`/workers/${id}`);
  return data;
}

export async function createWorker(payload) {
  const { data } = await apiPost('/workers', payload);
  return data;
}

export async function recordAttendance(workerId, payload) {
  const { data } = await apiPost(`/workers/${workerId}/attendance`, payload);
  return data;
}

export async function recordSalary(workerId, payload) {
  const { data } = await apiPost(`/workers/${workerId}/salary`, payload);
  return data;
}

export async function assignWorkerRoute(workerId, routeId) {
  const { data } = await apiPatch(`/workers/${workerId}/route`, { routeId });
  return data;
}

export async function deleteWorker(id) {
  await apiDelete(`/workers/${id}`);
}
