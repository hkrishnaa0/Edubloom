import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  BookOpen, 
  UserCheck, 
  GraduationCap,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  FileText,
  Image,
  Megaphone,
  Plus,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/lib/dataService';
import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  totalStudents: number;
  averageAttendance: number;
  averageGrade: number;
  recentStudents: number;
  attendanceTrend: 'up' | 'down' | 'stable';
  gradeTrend: 'up' | 'down' | 'stable';
}

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    averageAttendance: 0,
    averageGrade: 0,
    recentStudents: 0,
    attendanceTrend: 'stable',
    gradeTrend: 'stable'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Load data from local storage (which is populated from JSON)
      const students = dataService.getStudents();
      const attendance = dataService.getAttendanceReport();
      const grades = dataService.getGrades();
      
      // Calculate statistics
      const totalStudents = students.length;
      const averageAttendance = attendance.length > 0 
        ? attendance.reduce((sum: number, record: any) => sum + record.attendanceRate, 0) / attendance.length 
        : 0;
      
      const averageGrade = grades.length > 0 
        ? grades.reduce((sum: number, grade: any) => sum + grade.score, 0) / grades.length 
        : 0;
      
      const recentStudents = students.filter(s => {
        const enrollmentDate = new Date(s.enrollmentDate);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return enrollmentDate > thirtyDaysAgo;
      }).length;
      
      const attendanceTrend = averageAttendance > 85 ? 'up' : averageAttendance < 75 ? 'down' : 'stable';
      const gradeTrend = averageGrade > 80 ? 'up' : averageGrade < 70 ? 'down' : 'stable';
      
      setStats({
        totalStudents,
        averageAttendance,
        averageGrade,
        recentStudents,
        attendanceTrend,
        gradeTrend
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDashboardCards = () => {
    switch (user?.role) {
      case 'admin':
        return [
          {
            title: 'Total Students',
            value: stats.totalStudents.toString(),
            description: 'Active enrollments',
            icon: Users,
            color: 'text-primary',
            path: '/students'
          },
          {
            title: 'Average Attendance',
            value: `${stats.averageAttendance.toFixed(1)}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success',
            path: '/attendance'
          },
          {
            title: 'Recent Additions',
            value: stats.recentStudents.toString(),
            description: 'Last 30 days',
            icon: TrendingUp,
            color: 'text-primary',
            path: '/students'
          },
          {
            title: 'Average Grade',
            value: `${stats.averageGrade.toFixed(1)}%`,
            description: 'Overall performance',
            icon: GraduationCap,
            color: 'text-success',
            path: '/reports'
          }
        ];

      case 'teacher':
        return [
          {
            title: 'My Students',
            value: stats.totalStudents.toString(),
            description: 'In my classes',
            icon: Users,
            color: 'text-primary',
            path: '/students'
          },
          {
            title: 'Lesson Plans',
            value: '12',
            description: 'This week',
            icon: BookOpen,
            color: 'text-accent-foreground',
            path: '/lesson-plans'
          },
          {
            title: 'Attendance Rate',
            value: `${stats.averageAttendance.toFixed(1)}%`,
            description: 'My classes average',
            icon: UserCheck,
            color: 'text-success',
            path: '/attendance'
          },
          {
            title: 'Upcoming Classes',
            value: '6',
            description: 'Today',
            icon: Clock,
            color: 'text-warning',
            path: '/calendar'
          }
        ];

      case 'student':
        const student = dataService.getStudents().find(s => s.email === user.email);
        return [
          {
            title: 'My Attendance',
            value: `${student?.attendanceRate || 0}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success',
            path: '/attendance'
          },
          {
            title: 'Current Grade',
            value: 'A-',
            description: 'Overall GPA: 3.7',
            icon: GraduationCap,
            color: 'text-primary',
            path: '/reports'
          },
          {
            title: 'Assignments Due',
            value: '3',
            description: 'This week',
            icon: BookOpen,
            color: 'text-warning',
            path: '/calendar'
          },
          {
            title: 'Next Class',
            value: '2:30 PM',
            description: 'Biology Lab',
            icon: Clock,
            color: 'text-accent-foreground',
            path: '/calendar'
          }
        ];

      case 'parent':
        const child = dataService.getStudents().find(s => s.parentId === user.id);
        return [
          {
            title: 'Child\'s Attendance',
            value: `${child?.attendanceRate || 0}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success',
            path: '/attendance'
          },
          {
            title: 'Current Grade',
            value: 'B+',
            description: 'Overall performance',
            icon: GraduationCap,
            color: 'text-primary',
            path: '/reports'
          },
          {
            title: 'Upcoming Events',
            value: '2',
            description: 'Parent-teacher conferences',
            icon: Calendar,
            color: 'text-accent-foreground',
            path: '/calendar'
          },
          {
            title: 'Messages',
            value: '1',
            description: 'From teachers',
            icon: AlertTriangle,
            color: 'text-warning',
            path: '/notices'
          }
        ];

      default:
        return [];
    }
  };

  const getQuickActions = () => {
    switch (user?.role) {
      case 'admin':
        return [
          { title: 'Add New Student', icon: Plus, path: '/students', color: 'bg-primary/10 text-primary' },
          { title: 'Generate Reports', icon: BarChart3, path: '/reports', color: 'bg-secondary/20 text-secondary-foreground' },
          { title: 'Post Notice', icon: Megaphone, path: '/notices', color: 'bg-accent/20 text-accent-foreground' },
          { title: 'View Gallery', icon: Image, path: '/gallery', color: 'bg-success/20 text-success' }
        ];
      case 'teacher':
        return [
          { title: 'Take Attendance', icon: UserCheck, path: '/attendance', color: 'bg-primary/10 text-primary' },
          { title: 'Create Lesson Plan', icon: BookOpen, path: '/lesson-plans', color: 'bg-accent/20 text-accent-foreground' },
          { title: 'Post Notice', icon: Megaphone, path: '/notices', color: 'bg-warning/20 text-warning' },
          { title: 'View Reports', icon: BarChart3, path: '/reports', color: 'bg-success/20 text-success' }
        ];
      case 'student':
        return [
          { title: 'View Assignments', icon: BookOpen, path: '/calendar', color: 'bg-primary/10 text-primary' },
          { title: 'Check Grades', icon: GraduationCap, path: '/reports', color: 'bg-success/20 text-success' },
          { title: 'View Notices', icon: Megaphone, path: '/notices', color: 'bg-accent/20 text-accent-foreground' },
          { title: 'Photo Gallery', icon: Image, path: '/gallery', color: 'bg-warning/20 text-warning' }
        ];
      case 'parent':
        return [
          { title: 'View Child\'s Progress', icon: TrendingUp, path: '/reports', color: 'bg-primary/10 text-primary' },
          { title: 'Check Notices', icon: Megaphone, path: '/notices', color: 'bg-accent/20 text-accent-foreground' },
          { title: 'View Calendar', icon: Calendar, path: '/calendar', color: 'bg-success/20 text-success' },
          { title: 'Photo Gallery', icon: Image, path: '/gallery', color: 'bg-warning/20 text-warning' }
        ];
      default:
        return [];
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-success" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-destructive rotate-180" />;
      case 'stable': return <CheckCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const dashboardCards = getDashboardCards();
  const quickActions = getQuickActions();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-edubloom rounded-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-white/90">
          {user?.role === 'admin' && "Manage your institution's resources and track overall performance."}
          {user?.role === 'teacher' && "Plan your lessons and track your students' progress."}
          {user?.role === 'student' && "Stay on top of your assignments and academic progress."}
          {user?.role === 'parent' && "Monitor your child's educational journey and stay connected."}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(card.path)}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {card.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
                <p className="text-xs text-muted-foreground">
                  {card.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Performance Overview</CardTitle>
            <CardDescription>
              {user?.role === 'admin' && "Institution-wide performance metrics"}
              {user?.role === 'teacher' && "Your classes' performance trends"}
              {user?.role === 'student' && "Your academic progress over time"}
              {user?.role === 'parent' && "Your child's performance trends"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Attendance Rate</span>
                  <div className="flex items-center gap-1">
                    <span>{stats.averageAttendance.toFixed(1)}%</span>
                    {getTrendIcon(stats.attendanceTrend)}
                  </div>
                </div>
                <Progress value={stats.averageAttendance} className="h-2" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Academic Performance</span>
                  <div className="flex items-center gap-1">
                    <span>{stats.averageGrade.toFixed(1)}%</span>
                    {getTrendIcon(stats.gradeTrend)}
                  </div>
                </div>
                <Progress value={stats.averageGrade} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  variant="ghost"
                  className={`w-full justify-start p-4 h-auto ${action.color} hover:opacity-80`}
                  onClick={() => navigate(action.path)}
                >
                  <Icon className="mr-3 h-5 w-5" />
                  <div className="flex-1 text-left">
                    <div className="font-medium">{action.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates and notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="bg-success/10 p-2 rounded-full">
              <CheckCircle className="h-4 w-4 text-success" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Attendance recorded</p>
              <p className="text-xs text-muted-foreground">2 hours ago</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <BookOpen className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">New lesson plan created</p>
              <p className="text-xs text-muted-foreground">5 hours ago</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-warning/10 p-2 rounded-full">
              <AlertTriangle className="h-4 w-4 text-warning" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Assignment deadline reminder</p>
              <p className="text-xs text-muted-foreground">1 day ago</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-accent/10 p-2 rounded-full">
              <Megaphone className="h-4 w-4 text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">New notice posted</p>
              <p className="text-xs text-muted-foreground">2 days ago</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};