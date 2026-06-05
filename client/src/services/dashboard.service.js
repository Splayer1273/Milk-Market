import { apiGet } from './api/client';
import {
  mockDashboardOwner,
  mockDashboardWorker,
  mockDashboardCustomer,
} from './mocks';

function mapOwnerDashboard(apiData) {
  if (!apiData) return mockDashboardOwner;
  const lowStock = Array.isArray(apiData.stockStatus)
    ? apiData.stockStatus.filter((p) => p.stock <= p.lowStockThreshold).length
    : 0;
  return {
    stats: {
      totalCustomers: apiData.totalCustomers ?? 0,
      activeDeliveries: apiData.activeCustomers ?? 0,
      pendingBills: apiData.pendingBills ?? 0,
      monthlyRevenue: apiData.revenue ?? 0,
      monthlyExpenses: apiData.expenses ?? 0,
      profit: apiData.profit ?? 0,
      totalWorkers: apiData.totalWorkers ?? 0,
      totalVendors: apiData.totalVendors ?? 0,
      lowStockItems: lowStock,
      todayDeliveries: { delivered: 0, pending: 0, missed: 0 },
    },
    recentDeliveries: apiData.recentDeliveries ?? [],
    recentPayments: apiData.recentPayments ?? [],
    stockStatus: apiData.stockStatus ?? [],
  };
}

export async function fetchOwnerDashboard() {
  try {
    const { data } = await apiGet('/reports/dashboard');
    return { data: mapOwnerDashboard(data), fromMock: false };
  } catch {
    return { data: mockDashboardOwner, fromMock: true };
  }
}

export async function fetchWorkerDashboard() {
  try {
    const { data } = await apiGet('/dashboard/worker');
    return { data, fromMock: false };
  } catch {
    return { data: mockDashboardWorker, fromMock: true };
  }
}

export async function fetchCustomerDashboard() {
  try {
    const { data } = await apiGet('/dashboard/customer');
    return { data, fromMock: false };
  } catch {
    return { data: mockDashboardCustomer, fromMock: true };
  }
}

export async function fetchReports(params = {}) {
  try {
    const [dashboard, revenue] = await Promise.all([
      apiGet('/reports/dashboard', { params }),
      apiGet('/reports/monthly-revenue', { params }),
    ]);
    return {
      data: {
        ...dashboard.data,
        revenue: revenue.data ?? dashboard.data?.revenueChart,
      },
      fromMock: false,
    };
  } catch {
    return {
      data: {
        revenue: mockDashboardOwner.revenueChart,
        topCustomers: [
          { name: 'Rajesh Kumar', amount: 2400 },
          { name: 'Priya Sharma', amount: 2100 },
        ],
        deliveryRate: 94.2,
        collectionRate: 87.5,
      },
      fromMock: true,
    };
  }
}
