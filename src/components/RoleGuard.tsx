import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, User } from '@/contexts/AuthContext';
import { routes, Role } from '@/routes';

interface RoleGuardProps {
  allowedRoles: User['role'][];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    const role = (user?.role || 'student') as Role;
    return <Navigate to={routes[role].dashboard} replace />;
  }

  return <>{children}</>;
};
