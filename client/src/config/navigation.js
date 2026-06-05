import {
  LayoutDashboard,
  Users,
  UserCog,
  Truck,
  Package,
  ClipboardList,
  FileText,
  CreditCard,
  BarChart3,
  Building2,
  User,
  Receipt,
} from 'lucide-react';

export const ownerNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/deliveries', label: 'Deliveries', icon: ClipboardList },
  { to: '/billing', label: 'Billing', icon: FileText },
  { to: '/payments', label: 'Payments', icon: CreditCard },
];

export const ownerMoreItems = [
  { to: '/workers', label: 'Workers', icon: UserCog },
  { to: '/vendors', label: 'Vendors', icon: Building2 },
  { to: '/inventory', label: 'Inventory', icon: Package },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

export const ownerSidebarItems = [
  ...ownerNavItems,
  ...ownerMoreItems,
];

export const workerNavItems = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/profile', label: 'Profile', icon: User },
];

export const customerNavItems = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/billing', label: 'Bills', icon: FileText },
  { to: '/payments', label: 'Pay', icon: CreditCard },
  { to: '/profile', label: 'Profile', icon: User },
];

export function getNavForRole(role) {
  if (role === 'WORKER') return { main: workerNavItems, more: [], sidebar: workerNavItems };
  if (role === 'CUSTOMER') return { main: customerNavItems, more: [], sidebar: customerNavItems };
  return { main: ownerNavItems, more: ownerMoreItems, sidebar: ownerSidebarItems };
}
