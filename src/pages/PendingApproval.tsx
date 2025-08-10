import React from 'react';

const PendingApproval: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center p-4">
    <div className="text-center space-y-2">
      <h2 className="text-2xl font-semibold">Account Pending Approval</h2>
      <p>Your account is awaiting approval. Please check back later.</p>
    </div>
  </div>
);

export default PendingApproval;
