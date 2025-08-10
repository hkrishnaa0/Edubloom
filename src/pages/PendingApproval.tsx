import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const PendingApproval: React.FC = () => {
  const { reloadUser, logout } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Account Pending Approval</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>Your account is awaiting approval. Please check back later.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={reloadUser}>Refresh status</Button>
            <Button variant="ghost" onClick={logout}>Sign out</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PendingApproval;
