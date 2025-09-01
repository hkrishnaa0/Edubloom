import React, { useEffect, useRef, Suspense, lazy } from 'react';
import LoadingScreen from '@/components/LoadingScreen';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar } from '@capacitor/status-bar';
import { DashboardLayout } from '@/components/DashboardLayout';
import AuthPortal from '@/components/AuthPortal';
import { ProtectedRoute } from '@/components/ProtectedRoute';
const Gallery = lazy(() => import('@/pages/Gallery').then(m => ({ default: m.Gallery })));
const Notices = lazy(() => import('@/pages/Notices').then(m => ({ default: m.Notices })));
const NotFound = lazy(() => import('./pages/NotFound'));
import { routes } from '@/routes';
import SplashScreen from '@/components/SplashScreen';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const AdminStudents = lazy(() => import('@/pages/admin/Students').then(m => ({ default: m.Students })));
const AdminLessonPlans = lazy(() => import('@/pages/admin/LessonPlans').then(m => ({ default: m.LessonPlans })));
const AdminEvents = lazy(() => import('@/pages/admin/Events').then(m => ({ default: m.Events })));
const InstitutionsList = lazy(() => import('@/pages/admin/Institutions/List'));
const InstitutionsCreate = lazy(() => import('@/pages/admin/Institutions/Create'));
const InstitutionsEdit = lazy(() => import('@/pages/admin/Institutions/Edit'));
// Teacher pages removed as role no longer exists
const ParentDashboard = lazy(() => import('@/pages/parent/Dashboard').then(m => ({ default: m.Dashboard })));
const ParentEvents = lazy(() => import('@/pages/parent/Events').then(m => ({ default: m.Events })));
const FeedbackPage = lazy(() => import('@/pages/Feedback'));
const FeedbackManagement = lazy(() => import('@/pages/FeedbackManagement'));
// JoinInstitution removed for teacher role
const InstituteDashboard = lazy(() => import('@/pages/institute/Dashboard').then(m => ({ default: m.Dashboard })));
const InstituteSettings = lazy(() => import('@/pages/institute/Settings'));
const SharedEvents = lazy(() => import('@/pages/shared/Events').then(m => ({ default: m.Events })));
const SharedStudents = lazy(() => import('@/pages/shared/Students').then(m => ({ default: m.Students })));
const SharedLessonPlans = lazy(() => import('@/pages/shared/LessonPlans').then(m => ({ default: m.LessonPlans })));
const PendingApproval = lazy(() => import('@/pages/PendingApproval'));
import DevRoleSwitcher from '@/components/DevRoleSwitcher';
const Settings = lazy(() => import('@/pages/Settings'));
const AboutCredits = lazy(() => import('@/pages/AboutCredits'));
const About = lazy(() => import('@/pages/About'));
const ActivitiesPlanner = lazy(() => import('@/pages/shared/ActivitiesPlanner'));
const ChildActivities = lazy(() => import('@/pages/parent/ChildActivities'));
import { subscribeToUserNotifications, type NotificationDoc } from '@/lib/firestoreService';
import { tryLocalNotify } from '@/utils/capNotifications';
const LaunchCeremony = lazy(() => import('@/pages/LaunchCeremony'));

const ProfilePlaceholder = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your profile settings</p>
      </div>
    </div>
    <div className="text-center py-12">
      <h3 className="text-lg font-medium mb-2">Profile Coming Soon</h3>
      <p className="text-muted-foreground">This feature is under development</p>
    </div>
  </div>
);

const SettingsPlaceholder = () => (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your preferences</p>
      </div>
    </div>
    <div className="text-center py-12">
      <h3 className="text-lg font-medium mb-2">Settings Coming Soon</h3>
      <p className="text-muted-foreground">This feature is under development</p>
    </div>
  </div>
);

const AppRoutes = () => {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const BYPASS_AUTH = (import.meta as any).env?.VITE_DEV_BYPASS_AUTH === 'true';
  const navigate = useNavigate();
  const location = useLocation();
  const isLaunchRoute = location.pathname === '/launch';
  const [showSplash, setShowSplash] = React.useState(true);
  const [minSplashTimeElapsed, setMinSplashTimeElapsed] = React.useState(false);
  const lastSeenNotif = useRef<string | null>(null);

  useEffect(() => {
    // Ensure status bar does not overlay the webview (header should sit below it)
    if (!Capacitor.isNativePlatform()) return;
    (async () => {
      try {
        await StatusBar.setOverlaysWebView({ overlay: false });
        // Add a root class so we can target Android-native only in CSS
        try {
          if (Capacitor.getPlatform && Capacitor.getPlatform() === 'android') {
            document.documentElement.classList.add('native-android');
          }
        } catch {}
      } catch (_) {
        // noop
      }
    })();
  }, []);

  useEffect(() => {
    // Ensure splash screen shows for minimum 3 seconds
    const timer = setTimeout(() => {
      setMinSplashTimeElapsed(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Hide splash screen only when both loading is done AND minimum time has elapsed
    if (!loading && minSplashTimeElapsed) {
      setShowSplash(false);
    }
  }, [loading, minSplashTimeElapsed]);

  // Background notifications: mobile via Capacitor LocalNotifications, web via Web Notifications API
  useEffect(() => {
    if (!user?.uid || user.role !== 'parent') return;
    const unsub = subscribeToUserNotifications(
      user.uid,
      (docs: NotificationDoc[]) => {
        if (!docs || docs.length === 0) return;
        const newest = docs[0];
        // Initialize lastSeen on first run to avoid spamming existing items
        if (!lastSeenNotif.current) {
          lastSeenNotif.current = newest.createdAt || null;
          return;
        }
        if (newest.createdAt && lastSeenNotif.current && newest.createdAt > lastSeenNotif.current) {
          lastSeenNotif.current = newest.createdAt;
          const title = newest.title || t('notification');
          const body = newest.body || '';
          if (Capacitor.isNativePlatform()) {
            tryLocalNotify(title, body);
          } else if (typeof window !== 'undefined' && 'Notification' in window) {
            try {
              if (Notification.permission === 'granted') {
                new Notification(title, { body });
              } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then((perm) => {
                  if (perm === 'granted') new Notification(title, { body });
                });
              }
            } catch {}
          }
        }
      },
      true // onlyUnread
    );
    return () => {
      try { unsub?.(); } catch {}
    };
  }, [user?.uid, user?.role, t]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let sub: { remove: () => void } | undefined;
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        navigate(-1);
      } else {
        CapApp.exitApp();
      }
    }).then(h => { sub = h; });
    return () => {
      try { sub?.remove(); } catch (_) { /* no-op */ }
    };
  }, [navigate]);

  if (!isLaunchRoute && showSplash) return <SplashScreen />;
  if (!isLaunchRoute && !user && !BYPASS_AUTH) {
    return <AuthPortal />;
  }

  // Teacher role removed

  if (user?.role === 'institute' && user?.status === 'pending') {
    return <PendingApproval />;
  }

  return (
    <Suspense fallback={<LoadingScreen label={t('loading') || 'Loading...'} /> }>
    <Routes>
      {/* Manual launch ceremony route (not linked in UI) */}
      <Route path="/launch" element={<LaunchCeremony />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route
        path="/admin/*"
        element={<ProtectedRoute roles={['abs-admin']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes['abs-admin'].dashboard} replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="institutions">
          <Route index element={<InstitutionsList />} />
          <Route path="new" element={<InstitutionsCreate />} />
          <Route path=":id/edit" element={<InstitutionsEdit />} />
        </Route>
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="activities-planner" element={<ActivitiesPlanner />} />
        <Route path="events" element={<Notices />} />
        <Route path="feedbacks" element={<FeedbackManagement />} />
        <Route path="profile" element={<Settings />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Teacher role routes removed */}

      {/* Student role removed */}

      <Route
        path="/parent/*"
        element={<ProtectedRoute roles={['parent']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes.parent.dashboard} replace />} />
        <Route path="dashboard" element={<ParentDashboard />} />
        <Route path="events" element={<Notices />} />
        <Route path="child-activities" element={<ChildActivities />} />
        <Route path="my-attendance" element={<Navigate to={routes.parent.childActivities!} replace />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="feedback" element={<FeedbackPage />} />
        <Route path="profile" element={<Settings />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route
        path="/institute/*"
        element={<ProtectedRoute roles={['institute']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes['institute'].dashboard} replace />} />
        <Route path="dashboard" element={<InstituteDashboard />} />
        <Route path="students" element={<SharedStudents />} />
        <Route path="lesson-plans" element={<SharedLessonPlans />} />
        <Route path="activities-planner" element={<ActivitiesPlanner />} />
        <Route path="events" element={<Notices />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<Settings />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="/pending-approval" element={<PendingApproval />} />

      {/* About inside app shell */}
      <Route
        path="/about/*"
        element={
          <ProtectedRoute roles={['abs-admin','parent','institute']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<About />} />
        <Route path="credits" element={<AboutCredits />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  );
};

function App() {
  return (
    <Router>
      <AppRoutes />
      <DevRoleSwitcher />
    </Router>
  );
}

export default App;

function HomeRedirect() {
  const { user } = useAuth();
  // If user exists, go to their dashboard; otherwise default to about page
  if (user?.role && routes[user.role]?.dashboard) {
    return <Navigate to={routes[user.role].dashboard} replace />
  }
  return <Navigate to="/about" replace />
}

