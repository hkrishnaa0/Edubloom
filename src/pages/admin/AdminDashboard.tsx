import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Building2,
  BarChart3,
  TrendingUp,
  Upload,
  Globe,
  Loader2,
  Plus,
  FileText,
  Image,
  School
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { useMobile } from '@/hooks/use-mobile';
import { getAdminStats, uploadGlobalMedia } from '@/lib/firestoreService';

interface AdminStats {
  totalInstitutions: number;
  totalStudents: number;
  averageStudentsPerInstitution: number;
  activeInstitutions: number;
  pendingInstitutions: number;
  totalTeachers: number;
  globalMediaCount: number;
}

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t, speakText } = useLanguage();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats>({
    totalInstitutions: 0,
    totalStudents: 0,
    averageStudentsPerInstitution: 0,
    activeInstitutions: 0,
    pendingInstitutions: 0,
    totalTeachers: 0,
    globalMediaCount: 0,
  });
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, [user]);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const adminStats = await getAdminStats();
      setStats(adminStats);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = (path: string, label: string) => {
    navigate(path);
    speakText(`${t('navigatingTo')} ${t(label)}`);
  };

  const handleGlobalMediaUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (const file of files) {
        await uploadGlobalMedia(file, user?.uid || '');
      }
      await loadAdminData(); // Refresh stats
      speakText('Global media uploaded successfully');
    } catch (error) {
      console.error('Error uploading global media:', error);
      speakText('Error uploading media');
    } finally {
      setIsUploading(false);
    }
  };

  const adminStatCards = [
    {
      title: 'Total Institutions',
      value: stats.totalInstitutions,
      icon: Building2,
      description: 'Registered institutions',
      color: 'text-primary',
      path: '/admin/institutions'
    },
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      description: 'Across all institutions',
      color: 'text-success'
    },
    {
      title: 'Avg Students/Institution',
      value: stats.averageStudentsPerInstitution.toFixed(1),
      icon: TrendingUp,
      description: 'Average enrollment',
      color: 'text-info'
    },
    {
      title: 'Active Institutions',
      value: stats.activeInstitutions,
      icon: School,
      description: 'Currently active',
      color: 'text-success'
    },
    {
      title: 'Pending Approvals',
      value: stats.pendingInstitutions,
      icon: FileText,
      description: 'Awaiting approval',
      color: 'text-warning',
      path: '/admin/institutions?filter=pending'
    },
    {
      title: 'Total Teachers',
      value: stats.totalTeachers,
      icon: Users,
      description: 'Registered teachers',
      color: 'text-secondary'
    },
    {
      title: 'Global Media',
      value: stats.globalMediaCount,
      icon: Image,
      description: 'Shared resources',
      color: 'text-purple-600',
      path: '/admin/gallery'
    },
  ];

  const quickActions = [
    {
      title: 'Create Institution',
      description: 'Add new institution',
      icon: Building2,
      path: '/admin/institutions/new',
      color: 'bg-primary text-primary-foreground',
    },
    {
      title: 'Upload Global Media',
      description: 'Share with all institutions',
      icon: Globe,
      action: 'upload',
      color: 'bg-success text-success-foreground',
    },
    {
      title: 'View Reports',
      description: 'Analytics and insights',
      icon: BarChart3,
      path: '/admin/reports',
      color: 'bg-secondary text-secondary-foreground',
    },
    {
      title: 'Manage Institutions',
      description: 'Review and approve',
      icon: FileText,
      path: '/admin/institutions',
      color: 'bg-warning text-warning-foreground',
    }
  ];

  const { isDesktop } = useMobile();

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            System overview and management tools
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => handleCardClick('/admin/institutions/new', 'createInstitution')}
          >
            <Plus className="h-4 w-4" />
            New Institution
          </Button>
          <div className="relative">
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleGlobalMediaUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
            />
            <Button
              variant="default"
              size="sm"
              className="flex items-center gap-2"
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Upload Global Media
            </Button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 md:gap-4">
        {adminStatCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={stat.title} 
              className={`p-3 md:p-4 lg:p-5 ${stat.path ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
              onClick={stat.path ? () => handleCardClick(stat.path, stat.title) : undefined}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                <CardTitle className="text-xs md:text-sm lg:text-base font-medium">{stat.title}</CardTitle>
                <Icon className={`h-3 w-3 md:h-4 md:w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-lg md:text-xl lg:text-2xl font-bold">{stat.value}</div>
                <p className="text-xs md:text-sm text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Admin Actions</CardTitle>
          <CardDescription>System management and configuration</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <div key={action.title} className="relative">
                    {action.action === 'upload' && (
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleGlobalMediaUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        disabled={isUploading}
                      />
                    )}
                    <Button
                      variant="outline"
                      className="h-auto p-4 flex flex-col items-center gap-2 text-center w-full"
                      onClick={action.path ? () => handleCardClick(action.path, action.title) : undefined}
                      disabled={action.action === 'upload' && isUploading}
                    >
                      <div className={`p-3 rounded-lg ${action.color}`}>
                        {action.action === 'upload' && isUploading ? (
                          <Loader2 className="h-6 w-6 animate-spin" />
                        ) : (
                          <Icon className="h-6 w-6" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{action.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {action.description}
                        </p>
                      </div>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Institution Status</CardTitle>
            <CardDescription>Current institution breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Active Institutions</span>
                <Badge variant="default">{stats.activeInstitutions}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Pending Approvals</span>
                <Badge variant="secondary">{stats.pendingInstitutions}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Registered</span>
                <Badge variant="outline">{stats.totalInstitutions}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Global Resources</CardTitle>
            <CardDescription>Shared across all institutions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Global Media Files</span>
                <Badge variant="default">{stats.globalMediaCount}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Teachers</span>
                <Badge variant="secondary">{stats.totalTeachers}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Students</span>
                <Badge variant="outline">{stats.totalStudents}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
