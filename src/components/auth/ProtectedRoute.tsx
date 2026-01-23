import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, Permission } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';
import { LoadingState } from '@/components/ui/empty-states';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requiredPermission?: Permission;
  requireOnboarding?: boolean;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  requiredPermission,
  requireOnboarding = true,
  redirectTo = '/auth',
}) => {
  const { isAuthenticated, isLoading, role, hasPermission, isOnboarded } = useAuth();
  const location = useLocation();

  // Wait for auth to initialize
  if (isLoading) {
    return <LoadingState text="Загрузка..." />;
  }

  // Not authenticated - redirect to auth
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check role access
  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect based on role
    const roleRedirects: Record<UserRole, string> = {
      guest: '/',
      parent: '/dashboard',
      student: '/dashboard',
      teacher: '/teacher/classes',
      admin: '/admin',
      master: '/admin',
    };
    return <Navigate to={roleRedirects[role]} replace />;
  }

  // Check permission
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check onboarding
  if (requireOnboarding && !isOnboarded) {
    // Redirect to onboarding based on role
    const onboardingRoutes: Record<UserRole, string> = {
      guest: '/',
      parent: '/onboarding/parent',
      student: '/onboarding/student',
      teacher: '/onboarding/teacher',
      admin: '/onboarding/admin',
      master: '/onboarding/admin',
    };
    return <Navigate to={onboardingRoutes[role]} replace />;
  }

  return <>{children}</>;
};

// Guest route - accessible only to non-authenticated users
interface GuestRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export const GuestRoute: React.FC<GuestRouteProps> = ({
  children,
  redirectTo,
}) => {
  const { isAuthenticated, isLoading, role, isOnboarded } = useAuth();

  // Wait for auth to initialize
  if (isLoading) {
    return <LoadingState text="Загрузка..." />;
  }

  if (isAuthenticated) {
    // If not onboarded, redirect to onboarding
    if (!isOnboarded) {
      const onboardingRoutes: Record<UserRole, string> = {
        guest: '/',
        parent: '/onboarding/parent',
        student: '/onboarding/student',
        teacher: '/onboarding/teacher',
        admin: '/onboarding/admin',
        master: '/onboarding/admin',
      };
      return <Navigate to={onboardingRoutes[role]} replace />;
    }

    // Redirect to appropriate dashboard
    const dashboardRoutes: Record<UserRole, string> = {
      guest: '/',
      parent: '/dashboard',
      student: '/dashboard',
      teacher: '/teacher/classes',
      admin: '/admin',
      master: '/admin',
    };
    return <Navigate to={redirectTo || dashboardRoutes[role]} replace />;
  }

  return <>{children}</>;
};

// Public route - accessible to everyone
export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};
