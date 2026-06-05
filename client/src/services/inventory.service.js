import { apiGet } from './api/client';
import { mockProducts, paginate, filterBySearch } from './mocks';

export async function fetchInventory(params = {}) {
  try {
    const { data, pagination } = await apiGet('/products', { params });
    return { data: data ?? [], pagination, fromMock: false };
  } catch {
    let items = filterBySearch(mockProducts, params.search, ['name', 'brand']);
    if (params.lowStock === 'true') {
      items = items.filter((p) => p.stock <= p.lowStockThreshold);
    }
    const { data, pagination } = paginate(items, Number(params.page) || 1, Number(params.limit) || 20);
    return { data, pagination, fromMock: true };
  }
}
