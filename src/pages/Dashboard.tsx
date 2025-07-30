import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  BookOpen, 
  UserCheck, 
  GraduationCap,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { sampleStudents, sampleAttendance } from '@/data/sampleData';

export const Dashboard = () => {
  const { user } = useAuth();

  // Calculate statistics
  const totalStudents = sampleStudents.length;
  const averageAttendance = sampleStudents.reduce((acc, student) => acc + student.attendanceRate, 0) / totalStudents;
  const presentToday = sampleAttendance.filter(record => 
    record.date === '2024-01-15' && record.status === 'present'
  ).length;
  const lateToday = sampleAttendance.filter(record => 
    record.date === '2024-01-15' && record.status === 'late'
  ).length;

  const getDashboardCards = () => {
    switch (user?.role) {
      case 'admin':
        return [
          {
            title: 'Total Students',
            value: totalStudents.toString(),
            description: 'Active enrollments',
            icon: Users,
            color: 'text-primary'
          },
          {
            title: 'Average Attendance',
            value: `${averageAttendance.toFixed(1)}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success'
          },
          {
            title: 'Present Today',
            value: presentToday.toString(),
            description: `${lateToday} late arrivals`,
            icon: CheckCircle,
            color: 'text-success'
          },
          {
            title: 'Academic Performance',
            value: '85.2%',
            description: 'Average grade',
            icon: TrendingUp,
            color: 'text-primary'
          }
        ];

      case 'teacher':
        return [
          {
            title: 'My Students',
            value: '28',
            description: 'In my classes',
            icon: Users,
            color: 'text-primary'
          },
          {
            title: 'Lesson Plans',
            value: '12',
            description: 'This week',
            icon: BookOpen,
            color: 'text-accent-foreground'
          },
          {
            title: 'Attendance Rate',
            value: '92.5%',
            description: 'My classes average',
            icon: UserCheck,
            color: 'text-success'
          },
          {
            title: 'Upcoming Classes',
            value: '6',
            description: 'Today',
            icon: Clock,
            color: 'text-warning'
          }
        ];

      case 'student':
        const student = sampleStudents.find(s => s.email === user.email);
        return [
          {
            title: 'My Attendance',
            value: `${student?.attendanceRate || 0}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success'
          },
          {
            title: 'Current Grade',
            value: 'A-',
            description: 'Overall GPA: 3.7',
            icon: GraduationCap,
            color: 'text-primary'
          },
          {
            title: 'Assignments Due',
            value: '3',
            description: 'This week',
            icon: BookOpen,
            color: 'text-warning'
          },
          {
            title: 'Next Class',
            value: '2:30 PM',
            description: 'Biology Lab',
            icon: Clock,
            color: 'text-accent-foreground'
          }
        ];

      case 'parent':
        const child = sampleStudents.find(s => s.parentId === user.id);
        return [
          {
            title: 'Child\'s Attendance',
            value: `${child?.attendanceRate || 0}%`,
            description: 'This semester',
            icon: UserCheck,
            color: 'text-success'
          },
          {
            title: 'Current Grade',
            value: 'B+',
            description: 'Overall performance',
            icon: GraduationCap,
            color: 'text-primary'
          },
          {
            title: 'Upcoming Events',
            value: '2',
            description: 'Parent-teacher conferences',
            icon: Calendar,
            color: 'text-accent-foreground'
          },
          {
            title: 'Messages',
            value: '1',
            description: 'From teachers',
            icon: AlertTriangle,
            color: 'text-warning'
          }
        ];

      default:
        return [];
    }
  };

  const dashboardCards = getDashboardCards();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-primary rounded-lg p-6 text-white">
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
            <Card key={index}>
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

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {user?.role === 'admin' && (
              <>
                <button className="w-full text-left p-3 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors">
                  <div className="font-medium">Add New Student</div>
                  <div className="text-sm text-muted-foreground">Register a new student</div>
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-secondary/20 hover:bg-secondary/30 transition-colors">
                  <div className="font-medium">Generate Reports</div>
                  <div className="text-sm text-muted-foreground">Create attendance and performance reports</div>
                </button>
              </>
            )}
            
            {user?.role === 'teacher' && (
              <>
                <button className="w-full text-left p-3 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors">
                  <div className="font-medium">Take Attendance</div>
                  <div className="text-sm text-muted-foreground">Mark today's attendance</div>
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-accent/20 hover:bg-accent/30 transition-colors">
                  <div className="font-medium">Create Lesson Plan</div>
                  <div className="text-sm text-muted-foreground">Plan your next class</div>
                </button>
              </>
            )}
            
            {user?.role === 'student' && (
              <>
                <button className="w-full text-left p-3 rounded-lg bg-primary/5 hover:bg-primary/10 transition-colors">
                  <div className="font-medium">View Assignments</div>
                  <div className="text-sm text-muted-foreground">Check upcoming deadlines</div>
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-success/20 hover:bg-success/30 transition-colors">
                  <div className="font-medium">Check Grades</div>
                  <div className="text-sm text-muted-foreground">View your academic progress</div>
                </button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart Placeholder */}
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
                <span>Overall Performance</span>
                <span>85%</span>
              </div>
              <Progress value={85} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Attendance Rate</span>
                <span>{averageAttendance.toFixed(1)}%</span>
              </div>
              <Progress value={averageAttendance} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Assignment Completion</span>
                <span>92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};