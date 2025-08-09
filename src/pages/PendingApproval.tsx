import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const PendingApproval: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <Card>
      <CardHeader>
        <CardTitle>Account Pending Approval</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Your account is awaiting approval. Please check back later.</p>
      </CardContent>
    </Card>
  </div>
);

export default PendingApproval;
