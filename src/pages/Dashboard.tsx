import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  UserCheck,
  BookOpen,
  BarChart3,
  TrendingUp,
  Calendar,
  Clock,
  GraduationCap,
  Loader2,
  Volume2
} from 'lucide-react';
import { dataService } from '@/lib/dataService';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    averageAttendance: 0,
    totalEvents: 0,
    upcomingEvents: 0,
    recentNotices: 0,
  });
  const [language, setLanguage] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const students = dataService.getStudents();
      const events = dataService.getEvents();
      const notices = dataService.getNotices();

      const activeStudents = students.filter(s => s.isActive).length;
      const averageAttendance = students.length > 0 
        ? Math.round(students.reduce((sum, s) => sum + s.attendanceRate, 0) / students.length)
        : 0;

      const upcomingEvents = events.filter(e => {
        const eventDate = new Date(e.date);
        const today = new Date();
        return eventDate >= today;
      }).length;

      const recentNotices = notices.filter(n => {
        const noticeDate = new Date(n.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return noticeDate > thirtyDaysAgo;
      }).length;

      setStats({
        totalStudents: students.length,
        activeStudents,
        averageAttendance,
        totalEvents: events.length,
        upcomingEvents,
        recentNotices,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (isTTSEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : 'ta-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const handleCardClick = (path: string, label: string) => {
    navigate(path);
    speakText(language === 'en' ? `Navigating to ${label}` : `${label}க்கு செல்கிறது`);
  };

  const quickActions = [
    {
      title: 'Add Student',
      description: 'Register a new student',
      icon: Users,
      path: '/students',
      color: 'bg-primary text-primary-foreground',
    },
    {
      title: 'Mark Attendance',
      description: 'Record daily attendance',
      icon: UserCheck,
      path: '/attendance',
      color: 'bg-success text-success-foreground',
    },
    {
      title: 'Create Notice',
      description: 'Post announcements',
      icon: BookOpen,
      path: '/notices',
      color: 'bg-warning text-warning-foreground',
    },
    {
      title: 'View Reports',
      description: 'Analytics and insights',
      icon: BarChart3,
      path: '/reports',
      color: 'bg-secondary text-secondary-foreground',
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Dashboard</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Welcome back, {user?.name}! Here's what's happening today.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {
            setIsTTSEnabled(!isTTSEnabled);
            speakText(language === 'en' ? 
              (isTTSEnabled ? 'Text to speech disabled' : 'Text to speech enabled') :
              (isTTSEnabled ? 'உரை முதல் பேச்சு முடக்கப்பட்டது' : 'உரை முதல் பேச்சு இயக்கப்பட்டது')
            );
          }}
          className={`h-8 w-8 md:h-9 md:w-9 ${isTTSEnabled ? 'text-primary' : 'text-muted-foreground'}`}
          aria-label={language === 'en' ? 'Toggle text to speech' : 'உரை முதல் பேச்சை மாற்று'}
        >
          <Volume2 className="h-4 w-4 md:h-5 md:w-5" />
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Total Students</CardTitle>
            <Users className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold">{stats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">
              Enrolled students
            </p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Active Students</CardTitle>
            <UserCheck className="h-3 w-3 md:h-4 md:w-4 text-success" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold text-success">
              {stats.activeStudents}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently active
            </p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Avg Attendance</CardTitle>
            <TrendingUp className="h-3 w-3 md:h-4 md:w-4 text-primary" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold text-primary">
              {stats.averageAttendance}%
            </div>
            <p className="text-xs text-muted-foreground">
              Overall rate
            </p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-3 w-3 md:h-4 md:w-4 text-warning" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold text-warning">
              {stats.totalEvents}
            </div>
            <p className="text-xs text-muted-foreground">
              Scheduled events
            </p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Upcoming</CardTitle>
            <Clock className="h-3 w-3 md:h-4 md:w-4 text-info" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold text-info">
              {stats.upcomingEvents}
            </div>
            <p className="text-xs text-muted-foreground">
              Next events
            </p>
          </CardContent>
        </Card>

        <Card className="p-3 md:p-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
            <CardTitle className="text-xs md:text-sm font-medium">Recent Notices</CardTitle>
            <BookOpen className="h-3 w-3 md:h-4 md:w-4 text-secondary" />
          </CardHeader>
          <CardContent className="p-0">
            <div className="text-lg md:text-2xl font-bold text-secondary">
              {stats.recentNotices}
            </div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base md:text-lg">Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.path}
                    variant="outline"
                    className="h-auto p-4 md:p-6 flex flex-col items-center gap-3 text-left"
                    onClick={() => handleCardClick(action.path, action.title)}
                  >
                    <div className={`p-2 rounded-lg ${action.color}`}>
                      <Icon className="h-4 w-4 md:h-5 md:w-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm md:text-base">{action.title}</h3>
                      <p className="text-xs md:text-sm text-muted-foreground mt-1">
                        {action.description}
                      </p>
                    </div>
                  </Button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base md:text-lg">Recent Students</CardTitle>
            <CardDescription>Latest student registrations</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-3">
                {dataService.getStudents().slice(0, 5).map((student) => (
                  <div key={student.id} className="flex items-center gap-3 p-3 rounded-lg border">
                    <div className="bg-primary/10 p-2 rounded-full">
                      <GraduationCap className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{`${student.firstName} ${student.lastName}`}</p>
                      <p className="text-xs text-muted-foreground">Grade {student.grade}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {student.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base md:text-lg">Upcoming Events</CardTitle>
            <CardDescription>Next scheduled events</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-3">
                {dataService.getEvents()
                  .filter(e => new Date(e.date) >= new Date())
                  .slice(0, 5)
                  .map((event) => (
                    <div key={event.id} className="flex items-center gap-3 p-3 rounded-lg border">
                      <div className="bg-warning/10 p-2 rounded-full">
                        <Calendar className="h-4 w-4 text-warning" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {event.type}
                      </Badge>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};