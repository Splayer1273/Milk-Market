import { apiGet, apiPost, apiPut, apiDelete } from './api/client';

export const EXPENSE_CATEGORIES = [
  { value: 'VENDOR_PAYMENT', label: 'Vendor Payments' },
  { value: 'SALARY', label: 'Salaries' },
  { value: 'FUEL', label: 'Fuel' },
  { value: 'VEHICLE_MAINTENANCE', label: 'Vehicle Maintenance' },
  { value: 'MISC', label: 'Miscellaneous' },
];

export async function fetchExpenses(params = {}) {
  const { data, pagination } = await apiGet('/expenses', { params });
  return { data: data ?? [], pagination, fromMock: false };
}

export async function createExpense(payload) {
  const { data } = await apiPost('/expenses', payload);
  return data;
}

export async function updateExpense(id, payload) {
  const { data } = await apiPut(`/expenses/${id}`, payload);
  return data;
}

export async function deleteExpense(id) {
  await apiDelete(`/expenses/${id}`);
}
