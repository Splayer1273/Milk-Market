export const ROLES = {
  ADMIN: 'ADMIN',
  OWNER: 'OWNER',
  WORKER: 'WORKER',
  CUSTOMER: 'CUSTOMER',
};

export const OWNER_ROLES = [ROLES.ADMIN, ROLES.OWNER];
export const STAFF_ROLES = [...OWNER_ROLES, ROLES.WORKER];

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'milk_access_token',
  REFRESH_TOKEN: 'milk_refresh_token',
  USER: 'milk_user',
  THEME: 'milk_theme',
};

export const CUSTOMER_STATUSES = ['ACTIVE', 'SUSPENDED', 'PAUSED'];
export const DELIVERY_STATUSES = ['PENDING', 'DELIVERED', 'MISSED', 'CANCELLED'];
export const BILL_STATUSES = ['DRAFT', 'GENERATED', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED'];
export const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];
