import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, User } from '@/contexts/AuthContext';
import { routes, Role } from '@/routes';
import { Spinner } from '@/components/ui/spinner';
import { useLanguage } from '@/contexts/LanguageContext';

interface ProtectedRouteProps {
  roles: User['role'][];
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ roles, children }) => {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  if (loading) return <Spinner label={t('loading')} size="md" className="py-8" />;
  if (!user || !roles.includes(user.role)) {
    const role = (user?.role || 'parent') as Role;
    return <Navigate to={routes[role].dashboard} replace />;
  }
  return children;
};

export default ProtectedRoute;
