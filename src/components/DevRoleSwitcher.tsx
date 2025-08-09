import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { routes, Role } from '@/routes';
import { useNavigate } from 'react-router-dom';

const BYPASS_AUTH = (import.meta as any).env?.VITE_DEV_BYPASS_AUTH === 'true';

export const DevRoleSwitcher: React.FC = () => {
  const { setDevRole } = useAuth();
  const navigate = useNavigate();

  if (!BYPASS_AUTH) return null;

  const handlePick = (role: Role) => {
    setDevRole(role);
    navigate(routes[role].dashboard, { replace: true });
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        zIndex: 1000,
      }}
      className="rounded-lg shadow-lg border bg-card p-2 flex gap-2"
      aria-label="Dev Role Switcher"
    >
      <Button size="sm" variant="secondary" onClick={() => handlePick('abs-admin')}>Admin</Button>
      <Button size="sm" variant="secondary" onClick={() => handlePick('institute')}>Institute</Button>
      <Button size="sm" variant="secondary" onClick={() => handlePick('teacher')}>Teacher</Button>
      <Button size="sm" variant="secondary" onClick={() => handlePick('parent')}>Parent</Button>
    </div>
  );
};

export default DevRoleSwitcher;

