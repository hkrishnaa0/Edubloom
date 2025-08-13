import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, User } from '@/contexts/AuthContext';
import { routes, Role } from '@/routes';
import { useLanguage } from '@/contexts/LanguageContext';
import { LoadingScreen } from '@/components/LoadingScreen';

interface ProtectedRouteProps {
  roles: User['role'][];
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ roles, children }) => {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  if (loading) return <LoadingScreen label={t('loading')} />;
  if (!user || !roles.includes(user.role)) {
    const role = (user?.role || 'parent') as Role;
    return <Navigate to={routes[role].dashboard} replace />;
  }
  return children;
};

export default ProtectedRoute;
