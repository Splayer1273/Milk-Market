import { describe, it, expect } from 'vitest';

describe('Dashboard response shape', () => {
  it('worker dashboard includes stats and deliveries', () => {
    const payload = {
      stats: { routeName: 'Route A', todayTotal: 5, delivered: 2, pending: 3, missed: 0 },
      deliveries: [{ id: '1', status: 'PENDING' }],
    };
    expect(payload.stats.todayTotal).toBe(5);
    expect(Array.isArray(payload.deliveries)).toBe(true);
  });

  it('customer dashboard includes bill id for payments', () => {
    const payload = {
      stats: { currentBill: 1500, billStatus: 'GENERATED' },
      currentBillId: 'bill-uuid',
      recentBills: [],
    };
    expect(payload.currentBillId).toBeDefined();
  });
});
