import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthGuard, GuestGuard, OwnerGuard } from './guards';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { OWNER_ROLES, ROLES } from '@/lib/constants';

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const OwnerDashboard = lazy(() => import('@/features/dashboard/pages/OwnerDashboard'));
const WorkerDashboard = lazy(() => import('@/features/dashboard/pages/WorkerDashboard'));
const CustomerDashboard = lazy(() => import('@/features/dashboard/pages/CustomerDashboard'));
const CustomersPage = lazy(() => import('@/features/customers/pages/CustomersPage'));
const WorkersPage = lazy(() => import('@/features/workers/pages/WorkersPage'));
const VendorsPage = lazy(() => import('@/features/vendors/pages/VendorsPage'));
const InventoryPage = lazy(() => import('@/features/inventory/pages/InventoryPage'));
const DeliveriesPage = lazy(() => import('@/features/deliveries/pages/DeliveriesPage'));
const BillingPage = lazy(() => import('@/features/billing/pages/BillingPage'));
const PaymentsPage = lazy(() => import('@/features/payments/pages/PaymentsPage'));
const ReportsPage = lazy(() => import('@/features/reports/pages/ReportsPage'));
const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
const ExpensesPage = lazy(() => import('@/features/expenses/pages/ExpensesPage'));
const PurchasesPage = lazy(() => import('@/features/purchases/pages/PurchasesPage'));

function PageLoader() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-lg" />
    </div>
  );
}

function LazyPage({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function RoleDashboard() {
  const { user } = useAuth();
  if (OWNER_ROLES.includes(user?.role)) {
    return (
      <LazyPage>
        <OwnerDashboard />
      </LazyPage>
    );
  }
  if (user?.role === ROLES.WORKER) {
    return (
      <LazyPage>
        <WorkerDashboard />
      </LazyPage>
    );
  }
  return (
    <LazyPage>
      <CustomerDashboard />
    </LazyPage>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestGuard>
            <LazyPage>
              <LoginPage />
            </LazyPage>
          </GuestGuard>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <GuestGuard>
            <LazyPage>
              <ForgotPasswordPage />
            </LazyPage>
          </GuestGuard>
        }
      />

      <Route
        element={
          <AuthGuard>
            <DashboardLayout />
          </AuthGuard>
        }
      >
        <Route path="/dashboard" element={<RoleDashboard />} />
        <Route
          path="/customers"
          element={
            <OwnerGuard>
              <LazyPage>
                <CustomersPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/workers"
          element={
            <OwnerGuard>
              <LazyPage>
                <WorkersPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/vendors"
          element={
            <OwnerGuard>
              <LazyPage>
                <VendorsPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/inventory"
          element={
            <OwnerGuard>
              <LazyPage>
                <InventoryPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/deliveries"
          element={
            <LazyPage>
              <DeliveriesPage />
            </LazyPage>
          }
        />
        <Route
          path="/billing"
          element={
            <LazyPage>
              <BillingPage />
            </LazyPage>
          }
        />
        <Route
          path="/payments"
          element={
            <LazyPage>
              <PaymentsPage />
            </LazyPage>
          }
        />
        <Route
          path="/reports"
          element={
            <OwnerGuard>
              <LazyPage>
                <ReportsPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/expenses"
          element={
            <OwnerGuard>
              <LazyPage>
                <ExpensesPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/purchases"
          element={
            <OwnerGuard>
              <LazyPage>
                <PurchasesPage />
              </LazyPage>
            </OwnerGuard>
          }
        />
        <Route
          path="/profile"
          element={
            <LazyPage>
              <ProfilePage />
            </LazyPage>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
