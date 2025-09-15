import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Clock, Building2, Mail, RefreshCw, LogOut, CheckCircle } from 'lucide-react';

const PendingApproval: React.FC = () => {
  const { user, reloadUser, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await reloadUser();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-orange-100 rounded-full w-fit">
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
          <CardTitle className="text-2xl">Institute Account Pending</CardTitle>
          <Badge variant="secondary" className="w-fit mx-auto">
            Awaiting Approval
          </Badge>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* User Info */}
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Institute Request</span>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">Name:</span>
                {user?.name}
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {user?.email}
              </div>
            </div>
          </div>

          {/* Status Message */}
          <div className="text-center space-y-3">
            <h3 className="font-semibold text-lg">Your Request is Being Reviewed</h3>
            <p className="text-muted-foreground">
              Our administrators are reviewing your institute registration request. 
              You'll receive access once your application is approved.
            </p>
          </div>

          {/* What happens next */}
          <div className="space-y-3 p-4 border rounded-lg">
            <h4 className="font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              What happens next?
            </h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Our team will review your institute details</li>
              <li>• You'll receive an email notification once approved</li>
              <li>• After approval, you can access your institute dashboard</li>
              <li>• You'll be able to manage students, activities, and notices</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex-1"
            >
              {refreshing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Check Status
                </>
              )}
            </Button>
            <Button 
              variant="ghost" 
              onClick={logout}
              className="flex-1"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>

          {/* Contact Info */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Need help? Contact support at{' '}
              <a href="mailto:support@edubloom.com" className="text-blue-600 hover:underline">
                support@edubloom.com
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PendingApproval;
