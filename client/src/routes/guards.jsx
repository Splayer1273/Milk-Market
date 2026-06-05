import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { OWNER_ROLES, ROLES } from '@/lib/constants';
import { Skeleton } from '@/components/ui/Skeleton';

export function GuestGuard({ children }) {
  const { isAuthenticated, loading, initialized } = useAuth();
  const location = useLocation();

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Skeleton className="h-12 w-48" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  return children;
}

export function AuthGuard({ children }) {
  const { isAuthenticated, loading, initialized } = useAuth();
  const location = useLocation();

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 space-y-4 w-full max-w-md">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-8 w-2/3" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

export function RoleGuard({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export function OwnerGuard({ children }) {
  return <RoleGuard allowedRoles={OWNER_ROLES}>{children}</RoleGuard>;
}

export function getDashboardElement(role) {
  if (OWNER_ROLES.includes(role)) {
    return import('@/features/dashboard/pages/OwnerDashboard');
  }
  if (role === ROLES.WORKER) {
    return import('@/features/dashboard/pages/WorkerDashboard');
  }
  return import('@/features/dashboard/pages/CustomerDashboard');
}
