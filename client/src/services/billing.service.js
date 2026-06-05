import { apiGet, apiPost, apiGetBlob } from './api/client';
import { mockBills, paginate } from './mocks';

export async function fetchBills(params = {}) {
  try {
    const { data, pagination } = await apiGet('/billing', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = [...mockBills];
    if (params.status) items = items.filter((b) => b.status === params.status);
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}

export async function generateBills({ month, year, customerId }) {
  const { data } = await apiPost('/billing/generate', { month, year, customerId });
  return data;
}

export async function downloadBillPdf(billId, filename) {
  const blob = await apiGetBlob(`/billing/${billId}/pdf`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `invoice-${billId}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function sendBillWhatsApp(billId) {
  const { data } = await apiPost(`/billing/${billId}/send`);
  return data;
}
