export const mockCustomers = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    mobile: '9876543210',
    address: '12 MG Road, Sector 5',
    area: 'North Zone',
    status: 'ACTIVE',
    quantity: 2,
    morningDelivery: true,
    eveningDelivery: false,
    route: { name: 'Route A' },
    product: { name: 'Full Cream Milk', brand: 'Amul' },
  },
  {
    id: '2',
    name: 'Priya Sharma',
    mobile: '9876543211',
    address: '45 Park Street',
    area: 'South Zone',
    status: 'ACTIVE',
    quantity: 1,
    morningDelivery: true,
    eveningDelivery: true,
    route: { name: 'Route B' },
    product: { name: 'Toned Milk', brand: 'Mother Dairy' },
  },
  {
    id: '3',
    name: 'Amit Patel',
    mobile: '9876543212',
    address: '78 Lake View Apartments',
    area: 'East Zone',
    status: 'PAUSED',
    quantity: 3,
    morningDelivery: false,
    eveningDelivery: true,
    route: { name: 'Route C' },
    product: { name: 'Full Cream Milk', brand: 'Amul' },
  },
];

export const mockWorkers = [
  {
    id: '1',
    user: { name: 'Suresh Delivery', mobile: '8888888888' },
    route: { name: 'Route A' },
    salary: 15000,
    joiningDate: '2024-01-15',
  },
  {
    id: '2',
    user: { name: 'Ravi Kumar', mobile: '8888888887' },
    route: { name: 'Route B' },
    salary: 14000,
    joiningDate: '2024-03-01',
  },
];

export const mockVendors = [
  {
    id: '1',
    name: 'Amul Distributor',
    contactNumber: '9999000001',
    address: 'Industrial Area',
    milkBrands: ['Amul'],
    paymentTerms: 'Net 15',
  },
  {
    id: '2',
    name: 'Mother Dairy Hub',
    contactNumber: '9999000002',
    address: 'Wholesale Market',
    milkBrands: ['Mother Dairy'],
    paymentTerms: 'Net 7',
  },
];

export const mockProducts = [
  {
    id: '1',
    name: 'Full Cream Milk',
    brand: 'Amul',
    packetSize: '500ml',
    purchasePrice: 24,
    sellingPrice: 30,
    stock: 450,
    lowStockThreshold: 50,
    isActive: true,
  },
  {
    id: '2',
    name: 'Toned Milk',
    brand: 'Mother Dairy',
    packetSize: '1L',
    purchasePrice: 42,
    sellingPrice: 52,
    stock: 28,
    lowStockThreshold: 30,
    isActive: true,
  },
];

export const mockDeliveries = [
  {
    id: '1',
    customer: { name: 'Rajesh Kumar' },
    worker: { user: { name: 'Suresh Delivery' } },
    quantity: 2,
    slot: 'MORNING',
    status: 'DELIVERED',
    deliveryDate: new Date().toISOString(),
  },
  {
    id: '2',
    customer: { name: 'Priya Sharma' },
    worker: { user: { name: 'Suresh Delivery' } },
    quantity: 1,
    slot: 'EVENING',
    status: 'PENDING',
    deliveryDate: new Date().toISOString(),
  },
];

export const mockBills = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    customer: { name: 'Rajesh Kumar' },
    month: 11,
    year: 2024,
    total: 1800,
    status: 'PAID',
    dueDate: '2024-12-07',
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    customer: { name: 'Priya Sharma' },
    month: 11,
    year: 2024,
    total: 1560,
    status: 'OVERDUE',
    dueDate: '2024-12-01',
  },
];

export const mockPayments = [
  {
    id: '1',
    customer: { name: 'Rajesh Kumar' },
    amount: 1800,
    status: 'PAID',
    method: 'UPI',
    paidAt: new Date().toISOString(),
  },
  {
    id: '2',
    customer: { name: 'Priya Sharma' },
    amount: 1560,
    status: 'PENDING',
    method: null,
    paidAt: null,
  },
];

export const mockDashboardOwner = {
  stats: {
    totalCustomers: 248,
    activeDeliveries: 186,
    pendingBills: 42,
    monthlyRevenue: 485600,
    lowStockItems: 3,
    todayDeliveries: { delivered: 142, pending: 44, missed: 8 },
  },
  recentDeliveries: mockDeliveries,
  revenueChart: [
    { month: 'Jul', amount: 420000 },
    { month: 'Aug', amount: 445000 },
    { month: 'Sep', amount: 460000 },
    { month: 'Oct', amount: 472000 },
    { month: 'Nov', amount: 485600 },
  ],
};

export const mockDashboardWorker = {
  stats: {
    routeName: 'Route A',
    todayTotal: 48,
    delivered: 32,
    pending: 14,
    missed: 2,
  },
  deliveries: mockDeliveries,
};

export const mockDashboardCustomer = {
  stats: {
    nextDelivery: 'Tomorrow, 6:00 AM',
    monthlyConsumption: 60,
    currentBill: 1800,
    billStatus: 'PAID',
  },
  subscription: {
    product: 'Full Cream Milk 500ml',
    quantity: 2,
    morningDelivery: true,
    eveningDelivery: false,
  },
  recentBills: mockBills.slice(0, 3),
};

export function paginate(items, page = 1, limit = 20) {
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: items.length,
      totalPages: Math.ceil(items.length / limit) || 1,
    },
  };
}

export function filterBySearch(items, search, fields) {
  if (!search?.trim()) return items;
  const q = search.toLowerCase();
  return items.filter((item) =>
    fields.some((f) => {
      const val = f.split('.').reduce((o, k) => o?.[k], item);
      return String(val ?? '').toLowerCase().includes(q);
    })
  );
}
