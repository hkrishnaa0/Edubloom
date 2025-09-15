import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import { Button, IconButton } from '@/components/ui/button';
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
  Plus,
  FileText,
  X
} from 'lucide-react';
import { getStudents, getEvents, getNotices } from '@/lib/firestoreService';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import NoticeCard from '@/components/NoticeCard';
import { useMobile } from '@/hooks/use-mobile';
import type { Notice as FSNotice } from '@/lib/firestoreService';
import type { Notice as NoticeType } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { t, speakText } = useLanguage();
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
  const [studentList, setStudentList] = useState<any[]>([]);
  const [eventList, setEventList] = useState<any[]>([]);
  const [noticeList, setNoticeList] = useState<FSNotice[]>([]);
  const [dismissedNotices, setDismissedNotices] = useState<string[]>([]);

  // Persist dismissed notices per-user
  useEffect(() => {
    if (!user?.uid) return;
    const key = `dismissedNotices:${user.uid}`;
    try {
      const raw = localStorage.getItem(key);
      if (raw) setDismissedNotices(JSON.parse(raw));
    } catch {}
  }, [user?.uid]);
  useEffect(() => {
    if (!user?.uid) return;
    const key = `dismissedNotices:${user.uid}`;
    try {
      localStorage.setItem(key, JSON.stringify(dismissedNotices));
    } catch {}
  }, [user?.uid, dismissedNotices]);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      let students = await getStudents(user?.institutionId);
      if (user?.role === 'parent') {
        students = students.filter(s => (user.childIds || []).includes(s.id));
      }
      const events = await getEvents(user?.institutionId);
      const notices = await getNotices(user?.institutionId);
      const sortedNotices = [...notices].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setStudentList(students);
      setEventList(events);
      setNoticeList(sortedNotices);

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

  const handleDismissNotice = (id: string) => {
    setDismissedNotices((prev) => Array.from(new Set([...prev, id])));
  };

  const handleCardClick = (path: string, label: string) => {
    navigate(path);
    speakText(`${t('navigatingTo')} ${t(label)}`);
  };

  // Role-based quick actions
  let quickActions = [];
  if (user?.role === 'abs-admin' || user?.role === 'institute') {
    quickActions.push(
      {
        title: 'addStudent',
        description: 'registerNewStudent',
        icon: Users,
        path: `/${user?.role}/students`,
        color: 'bg-primary text-primary-foreground',
      },
      {
        title: 'markAttendance',
        description: 'recordDailyAttendance',
        icon: UserCheck,
        path: `/${user?.role}/students?tab=attendance`,
        color: 'bg-success text-success-foreground',
      },
      {
        title: 'createNotice',
        description: 'postAnnouncements',
        icon: FileText,
        path: '/notices',
        color: 'bg-warning text-warning-foreground',
      }
    );
  }
  if (user?.role === 'abs-admin') {
    quickActions.push({
      title: 'viewReports',
      description: 'analyticsAndInsights',
      icon: BarChart3,
      path: `/${user?.role}/students?tab=reports`,
      color: 'bg-secondary text-secondary-foreground',
    });
  }

  // Role-based stat cards
  let statCards = [];
  if (user?.role === 'abs-admin' || user?.role === 'institute') {
    statCards = [
      {
        title: 'totalStudents',
        value: stats.totalStudents,
        icon: Users,
        description: 'enrolledStudents',
        color: 'text-muted-foreground'
      },
      {
        title: 'activeStudents',
        value: stats.activeStudents,
        icon: UserCheck,
        description: 'currentlyActive',
        color: 'text-success'
      },
      {
        title: 'averageAttendance',
        value: `${stats.averageAttendance}%`,
        icon: TrendingUp,
        description: 'overallRate',
        color: 'text-primary'
      },
      {
        title: 'totalEvents',
        value: stats.totalEvents,
        icon: Calendar,
        description: 'scheduledEvents',
        color: 'text-warning'
      },
      {
        title: 'upcomingEvents',
        value: stats.upcomingEvents,
        icon: Clock,
        description: 'nextEvents',
        color: 'text-info'
      },
      {
        title: 'recentNotices',
        value: stats.recentNotices,
        icon: BookOpen,
        description: 'last30Days',
        color: 'text-secondary'
      },
    ];
  } else if (user?.role === 'parent') {
    statCards = [
      {
        title: 'averageAttendance',
        value: `${stats.averageAttendance}%`,
        icon: TrendingUp,
        description: 'yourAttendance',
        color: 'text-primary'
      },
      {
        title: 'upcomingEvents',
        value: stats.upcomingEvents,
        icon: Clock,
        description: 'nextEvents',
        color: 'text-info'
      },
      {
        title: 'recentNotices',
        value: stats.recentNotices,
        icon: BookOpen,
        description: 'last30Days',
        color: 'text-secondary'
      },
    ];
  }

  const visibleNotices = noticeList
    .filter(n => !dismissedNotices.includes(n.id));
  const { isDesktop } = useMobile();

  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-3">
            <div className="h-8 w-8 animate-spin mx-auto border-2 border-primary border-t-transparent rounded-full" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {visibleNotices.length > 0 && (
        isDesktop ? (
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('recentNotices') || 'Recent Notices'}</h2>
              <Button
                variant="link"
                className="h-auto px-0 text-sm"
                onClick={() => handleCardClick(`/${user?.role}/notices`, 'notices')}
              >
                {t('viewAll')}
              </Button>
            </div>
            <div className="mt-3">
              {visibleNotices.slice(0, 1).map((notice) => (
                <div key={notice.id} className="relative">
                  <NoticeCard notice={notice as unknown as NoticeType} canModify={false} />
                </div>
              ))}
            </div>
          </section>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between py-2">
              <CardTitle className="text-lg">{t('notices')}</CardTitle>
              <Button
                variant="link"
                className="h-auto px-0 text-sm"
                onClick={() => handleCardClick(`/${user?.role}/notices`, 'notices')}
              >
                {t('viewAll')}
              </Button>
            </CardHeader>
            <CardContent className="p-4">
              {visibleNotices.slice(0, 1).map((notice) => (
                <div key={notice.id}>
                  <NoticeCard notice={notice as unknown as NoticeType} canModify={false} />
                </div>
              ))}
            </CardContent>
          </Card>
        )
      )}

      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">{t('dashboard')}</h1>
          </div>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}! Here's your overview.
          </p>
        </div>
        {/* Only abs-admin/institute can add students */}
        {(user?.role === 'abs-admin' || user?.role === 'institute') && (
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            onClick={() => handleCardClick(`/${user?.role}/students`, 'addStudent')}
          >
            <Plus className="h-4 w-4" />
            {t('addStudent')}
          </Button>
        )}
      </div>

      {/* Statistics (Copied from Students page) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-3 md:p-4 lg:p-5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
                <CardTitle className="text-xs md:text-sm lg:text-base font-medium">{t(stat.title)}</CardTitle>
                <Icon className={`h-3 w-3 md:h-4 md:w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-lg md:text-xl lg:text-2xl font-bold">{stat.value}</div>
                <p className="text-xs md:text-sm text-muted-foreground">{t(stat.description)}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t('quickActions')}</CardTitle>
            <CardDescription>{t('commonTasks')}</CardDescription>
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
                    <Button
                      key={action.path}
                      variant="outline"
                      className="h-auto p-1 flex flex-col items-center gap-0 text-center"
                      onClick={() => handleCardClick(action.path, action.title)}
                    >
                      <div className={`p-1 rounded-lg ${action.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-sm">{t(action.title)}</h3>
                        <p className="hidden md:block text-xs text-muted-foreground mt-0">
                          {t(action.description)}
                        </p>
                      </div>
                    </Button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
        {/* Only abs-admin/institute see registrations */}
        {(user?.role === 'abs-admin' || user?.role === 'institute') && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('latestRegistrations')}</CardTitle>
              <CardDescription>{t('recentActivity')}</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-3">
                  {studentList.slice(0, 5).map((student) => (
                    <div key={student.id} className="flex items-center gap-1 p-1 rounded-lg border text-sm">
                      <div className="bg-primary/10 p-1 rounded-full">
                        <GraduationCap className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-base truncate">{`${student.firstName} ${student.lastName}`}</p>
                        <p className="text-sm text-muted-foreground">{t('grade')} {student.grade}</p>
                      </div>
                      <Badge variant="secondary" className="text-sm">
                        {student.isActive ? t('active') : t('inactive')}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t('nextScheduledEvents')}</CardTitle>
            <CardDescription>{t('recentActivity')}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="space-y-3">
                {eventList
                  .filter(e => new Date(e.date) >= new Date())
                  .slice(0, 5)
                  .map((event) => (
                    <div key={event.id} className="flex items-center gap-2 p-2 rounded-lg border text-sm">
                      <div className="bg-warning/10 p-2 rounded-full">
                        <Calendar className="h-4 w-4 text-warning" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{event.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(event.date)}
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
