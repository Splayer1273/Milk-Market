import { apiGet } from './api/client';

export async function fetchDailyDelivery(date) {
  const { data } = await apiGet('/reports/daily-delivery', { params: { date } });
  return data;
}

export async function fetchMonthlyRevenue(month, year) {
  const { data } = await apiGet('/reports/monthly-revenue', { params: { month, year } });
  return data;
}

export async function fetchMonthlyExpenses(month, year) {
  const { data } = await apiGet('/reports/monthly-expenses', { params: { month, year } });
  return data;
}

export async function fetchProfitReport(month, year) {
  const { data } = await apiGet('/reports/profit', { params: { month, year } });
  return data;
}

export async function fetchCustomerOutstanding() {
  const { data } = await apiGet('/reports/customer-outstanding');
  return data ?? [];
}

export async function fetchVendorOutstanding() {
  const { data } = await apiGet('/reports/vendor-outstanding');
  return data ?? [];
}
