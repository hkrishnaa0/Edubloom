import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getInstitutions, 
  getPendingInstituteUsers, 
  approveInstituteUser, 
  rejectInstituteUser,
  type PendingInstituteUser 
} from '@/lib/firestoreService';
import type { Institution } from '@/lib/types';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { CheckCircle, XCircle, Clock, Building2, Mail, Phone, Calendar } from 'lucide-react';

const List: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [pending, setPending] = useState<PendingInstituteUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  
  // Form states for approval/rejection
  const [institutionNames, setInstitutionNames] = useState<Record<string, string>>({});
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});

  const loadData = async () => {
    try {
      setLoading(true);
      const [institutionsList, pendingList] = await Promise.all([
        getInstitutions(),
        getPendingInstituteUsers()
      ]);
      
      setInstitutions(institutionsList);
      setPending(pendingList);
      
      // Pre-populate institution names with requested names
      const names: Record<string, string> = {};
      pendingList.forEach(user => {
        if (user.institutionName) {
          names[user.id] = user.institutionName;
        }
      });
      setInstitutionNames(names);
      
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load institutions and pending requests',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (userId: string) => {
    const institutionName = institutionNames[userId]?.trim();
    
    if (!institutionName) {
      toast({
        title: 'Error',
        description: 'Please enter an institution name',
        variant: 'destructive'
      });
      return;
    }

    if (!user?.uid) {
      toast({
        title: 'Error',
        description: 'Admin user not found',
        variant: 'destructive'
      });
      return;
    }

    try {
      setProcessing(userId);
      const result = await approveInstituteUser(userId, institutionName, user.uid);
      
      toast({
        title: 'Success',
        description: `Institute approved successfully. Join code: ${result.joinCode}`,
      });
      
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Error approving user:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to approve institute user',
        variant: 'destructive'
      });
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (userId: string) => {
    const reason = rejectionReasons[userId]?.trim() || 'No reason provided';

    if (!user?.uid) {
      toast({
        title: 'Error',
        description: 'Admin user not found',
        variant: 'destructive'
      });
      return;
    }

    try {
      setProcessing(userId);
      await rejectInstituteUser(userId, user.uid, reason);
      
      toast({
        title: 'Success',
        description: 'Institute request rejected successfully',
      });
      
      await loadData(); // Refresh data
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to reject institute user',
        variant: 'destructive'
      });
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Clock className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p>Loading institutions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Institutions Management</h1>
          <p className="text-muted-foreground">Manage institutions and approve new requests</p>
        </div>
        <Button asChild>
          <Link to="new">
            <Building2 className="h-4 w-4 mr-2" />
            Create Institution
          </Link>
        </Button>
      </div>

      {/* Pending Approvals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Pending Institute Approvals
            {pending.length > 0 && (
              <Badge variant="secondary">{pending.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-muted-foreground">No pending institute requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((request) => (
                <div key={request.id} className="border rounded-lg p-4 space-y-4">
                  {/* User Info */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{request.name}</h3>
                        <Badge variant="outline">Pending</Badge>
                      </div>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          {request.email}
                        </div>
                        {request.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            {request.phone}
                          </div>
                        )}
                        {request.createdAt && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            Requested: {new Date(request.createdAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Institution Name Input */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Institution Name</label>
                    <Input
                      placeholder="Enter institution name"
                      value={institutionNames[request.id] || ''}
                      onChange={(e) => setInstitutionNames(prev => ({
                        ...prev,
                        [request.id]: e.target.value
                      }))}
                      disabled={processing === request.id}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleApprove(request.id)}
                      disabled={processing === request.id || !institutionNames[request.id]?.trim()}
                      className="flex-1"
                    >
                      {processing === request.id ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </>
                      )}
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button 
                          variant="destructive" 
                          disabled={processing === request.id}
                          className="flex-1"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reject Institute Request</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to reject {request.name}'s institute request?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Rejection Reason (Optional)</label>
                          <Textarea
                            placeholder="Enter reason for rejection..."
                            value={rejectionReasons[request.id] || ''}
                            onChange={(e) => setRejectionReasons(prev => ({
                              ...prev,
                              [request.id]: e.target.value
                            }))}
                          />
                        </div>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleReject(request.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Reject Request
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Existing Institutions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Active Institutions
            {institutions.length > 0 && (
              <Badge variant="secondary">{institutions.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {institutions.length === 0 ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No institutions created yet</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {institutions.map((institution) => (
                <Card key={institution.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{institution.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {institution.contactInfo?.email && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        {institution.contactInfo.email}
                      </div>
                    )}
                    {institution.contactInfo?.phone && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-4 w-4" />
                        {institution.contactInfo.phone}
                      </div>
                    )}
                    <div className="pt-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`${institution.id}/edit`}>
                          Edit Institution
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default List;
