import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  BookOpen,
  Settings,
  GraduationCap,
  LogOut,
  Menu,
  X,
  Image,
  Megaphone,
  Building2,
  Bell,
  Plus,
  ChevronLeft,
  ChevronRight,
  Info,
  WifiOff
} from 'lucide-react';
import { Button, IconButton } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { routes, RouteMap, Role } from '@/routes';
import { useMediaQuery } from '@/hooks/use-mobile';
import MobileNavBar from '@/components/MobileNavBar';
import AssistantChat from '@/components/AssistantChat';
import BloomieIcon from '@/components/BloomieMascot';
import { startBloomieTour, getStepsForRole } from '@/lib/mascot';

interface NavItem {
  label: string;
  icon: React.ElementType;
  routeKey: keyof RouteMap;
  roles: string[];
  description: string;
  fullPath?: string;
}

const navItems: NavItem[] = [
  {
    label: 'dashboard',
    icon: Home,
    routeKey: 'dashboard',
    roles: ['abs-admin', 'parent', 'institute'],
    description: 'overview'
  },
  {
    label: 'students',
    icon: Users,
    routeKey: 'students',
    roles: ['institute'],
    description: 'manageStudents'
  },
  // Removed student flows; parent can still view My Attendance via page
  {
    label: 'activitiesPlanner',
    icon: BookOpen,
    routeKey: 'activitiesPlanner',
    roles: ['institute'],
    description: 'planActivities'
  },
  {
    label: 'childActivities',
    icon: GraduationCap,
    routeKey: 'childActivities',
    roles: ['parent'],
    description: 'viewYourChildActivities'
  },
  {
    label: 'gallery',
    icon: Image,
    routeKey: 'gallery',
    roles: ['abs-admin', 'parent', 'institute'],
    description: 'photoGallery'
  },
  {
    label: 'notices',
    icon: Megaphone,
    routeKey: 'notices',
    roles: ['abs-admin', 'parent', 'institute'],
    description: 'announcements'
  },
  {
    label: 'feedbackManagement',
    icon: Megaphone,
    routeKey: 'feedbacks',
    roles: ['abs-admin'],
    description: 'reviewAndRespond'
  },
  {
    label: 'settings',
    icon: Settings,
    routeKey: 'settings',
    roles: ['abs-admin', 'parent', 'institute'],
    description: 'profileAndSettings'
  },
  // Static About route (common across roles)
  {
    label: 'about',
    icon: Info,
    routeKey: 'settings', // placeholder, fullPath used below
    roles: ['abs-admin', 'parent', 'institute'],
    description: 'about',
    fullPath: '/about',
  },
  {
    label: 'institutions',
    icon: Building2,
    routeKey: 'institutions',
    roles: ['abs-admin'],
    description: 'manageInstitutions'
  },
  {
    label: 'parentFeedback',
    icon: Megaphone,
    routeKey: 'feedback',
    roles: ['parent'],
    description: 'submitFeedback'
  },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { t, speakText } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const isLg = useMediaQuery('(min-width: 1024px)');
  const isMd = useMediaQuery('(min-width: 768px)');
  const isMobile = !isMd;

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // On route changes, inform user if offline
  useEffect(() => {
    if (online === false) {
      toast({
        title: t('No internet connection'),
        description: t('Some actions may fail.'),
        variant: 'destructive',
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  // Ensure navigation is consistent after role changes (e.g., dev role switcher)
  useEffect(() => {
    if (!user) return;
    const role = user.role as Role;
    const allowedPaths = Object.values(routes[role]).filter((v) => typeof v === 'string') as string[];
    const isAllowed = allowedPaths.some((p) => p === location.pathname);
    if (!isAllowed) {
      navigate(routes[role].dashboard, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.role]);

  // First-time auto-start tour with per-role steps
  useEffect(() => {
    if (!user?.uid) return;
    try {
      const uid = user.uid;
      const completed = localStorage.getItem(`edubloom_tour_completed_${uid}`) || localStorage.getItem('edubloom_tour_completed');
      const dismissed = localStorage.getItem(`edubloom_tour_dismissed_${uid}`) || localStorage.getItem('edubloom_tour_dismissed');
      const autostarted = localStorage.getItem(`edubloom_tour_autostarted_${uid}`);
      if (!completed && !dismissed && !autostarted) {
        localStorage.setItem(`edubloom_tour_autostarted_${uid}`, '1');
        setTimeout(() => {
          try {
            startBloomieTour(getStepsForRole(user.role as Role));
          } catch {}
        }, 1000);
      }
    } catch {}
  }, [user?.uid, user?.role]);

  const handleLogout = () => {
    logout();
    speakText(t('logoutSuccess'));
    toast({
      title: t('loggedOut'),
      description: t('logoutSuccess'),
    });
  };

  const handleNavigation = (path: string, label: string) => {
    navigate(path);
    speakText(`${t('navigatingTo')} ${t(label)}`);
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  const filteredNavItems = navItems
    .filter(item => item.roles.includes(user?.role || ''))
    .map(item => {
      const role = (user?.role || 'institute') as Role;
      const routeValue = item.fullPath ?? routes[role][item.routeKey];
      const fullPath = typeof routeValue === 'function' ? '' : (routeValue || '');
      return { ...item, fullPath };
    })
    .filter(item => !!item.fullPath);

  // Items already available in the MobileNavBar (bottom bar) on small screens
  const bottomBarLabels = new Set(['dashboard', 'students', 'notices', 'gallery']);
  const mobileMenuItems = filteredNavItems.filter(i => !bottomBarLabels.has(i.label));

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'abs-admin': return 'bg-destructive';
      case 'parent': return 'bg-warning';
      case 'institute': return 'bg-secondary';
      default: return 'bg-muted';
    }
  };

  const currentItem = filteredNavItems.find(item => item.fullPath === location.pathname);
  const roleForBreadcrumb = (user?.role || 'institute') as Role;
  const noticesItem = filteredNavItems.find(i => i.label === 'notices');
  const settingsItem = filteredNavItems.find(i => i.label === 'settings');
  const pth = location.pathname;
  const isNoticesPath = pth.startsWith((routes[roleForBreadcrumb].notices || '') as string) || pth.startsWith((routes[roleForBreadcrumb].events || '') as string);
  const isSettingsPath = pth.startsWith((routes[roleForBreadcrumb].settings || '') as string) || (routes[roleForBreadcrumb].profile ? pth.startsWith((routes[roleForBreadcrumb].profile as string)) : false);
  const displayItem = isNoticesPath && noticesItem ? noticesItem : isSettingsPath && settingsItem ? settingsItem : currentItem;

  return (
    <div className="min-h-[100svh] bg-background flex">
      {/* Global offline banner */}
      {online === false && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-2 bg-amber-100 text-amber-900 border border-amber-200 rounded-md px-3 py-2 shadow-sm">
            <WifiOff className="h-4 w-4" />
            <span className="text-sm font-medium">No internet connection. Some actions may fail.</span>
          </div>
        </div>
      )}
      {/* Desktop Sidebar */}
      <div
        className={`hidden lg:flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-200 ${
          isSidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border relative flex items-center justify-center">
          {isSidebarCollapsed ? (
            <img src="/logo.png" alt="Edubloom" className="h-6 w-auto object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-1">
              <img
                src="/logo.png"
                alt="Edubloom"
                className="h-10 w-auto object-contain"
              />
              <p className="text-sm text-sidebar-foreground/70">by GRD SCIB</p>
            </div>
          )}
          <IconButton
            onClick={() => {
              setIsSidebarCollapsed(!isSidebarCollapsed);
              speakText(t(isSidebarCollapsed ? 'sidebarExpanding' : 'sidebarCollapsing'));
            }}
            aria-label={t('toggleSidebar')}
            className="absolute top-2 -right-3"
          >
            {isSidebarCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>
        </div>

        {/* Navigation */}
        <nav className={`flex-1 ${isSidebarCollapsed ? 'p-2' : 'p-4'}`}>
          <ul className="space-y-2">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const p = location.pathname;
              const role = (user?.role || 'institute') as Role;
              let isActive = p === item.fullPath;
              if (item.label === 'settings') {
                const settingsPath = routes[role].settings as string;
                const profilePath = routes[role].profile as string;
                isActive = p.startsWith(settingsPath) || (profilePath ? p.startsWith(profilePath) : false);
              }

              return (
                <li key={item.fullPath || item.routeKey}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full ${
                      isSidebarCollapsed
                        ? 'justify-center h-10'
                        : 'items-start justify-start gap-3 px-4 py-3 h-auto min-h-10'
                    } ${
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    }`}
                    onClick={() => handleNavigation(item.fullPath as string, item.label)}
                    aria-label={t(item.label)}
                    aria-current={isActive ? 'page' : undefined}
                    title={t(item.label)}
                    data-tour-id={`nav-${item.label}`}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
                    {!isSidebarCollapsed && (
                      <div className="flex-1 text-left whitespace-normal">
                        <div className="font-medium text-base leading-tight">{t(item.label)}</div>
                        <div className="text-xs text-sidebar-foreground/70 leading-snug">
                          {t(item.description)}
                        </div>
                      </div>
                    )}
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Tablet Icon Rail */}
      <div className="hidden md:flex lg:hidden flex-col w-16 bg-sidebar text-sidebar-foreground">
        <div className="p-4 border-b border-sidebar-border flex items-center justify-center">
          <img src="/logo.png" alt="Edubloom" className="h-6 w-auto object-contain" />
        </div>
        <nav className="flex-1 p-2">
          <ul className="space-y-2">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const p = location.pathname;
              const role = (user?.role || 'institute') as Role;
              let isActive = p === item.fullPath;
              if (item.label === 'settings') {
                const settingsPath = routes[role].settings as string;
                const profilePath = routes[role].profile as string;
                isActive = p.startsWith(settingsPath) || (profilePath ? p.startsWith(profilePath) : false);
              }
              return (
                <li key={item.fullPath || item.routeKey}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full justify-center ${
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    } h-10`}
                    onClick={() => handleNavigation(item.fullPath as string, item.label)}
                    aria-label={t(item.label)}
                    aria-current={isActive ? 'page' : undefined}
                    title={t(item.label)}
                    data-tour-id={`nav-${item.label}`}
                  >
                    <Icon className="h-5 w-5" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="safe-area-top bg-card border-b border-border px-4 py-3 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            {isMobile && (
              <IconButton
                onClick={() => {
                  setIsMobileMenuOpen(!isMobileMenuOpen);
                  speakText(t('mobileMenuToggled'));
                }}
                aria-label={t('toggleMobileMenu')}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                data-tour-id="hamburger"
              >
                {isMobileMenuOpen ? (
                  <X />
                ) : (
                  <Menu />
                )}
              </IconButton>
            )}

            {/* Brand + Breadcrumb */}
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2 min-w-0">
              <div className="flex items-center mr-2">
                <div className="flex flex-col items-center">
                  <img
                    src="/logo.png"
                    alt="Edubloom"
                    className="h-6 w-auto object-contain"
                  />
                </div>
              </div>
              <span className="text-muted-foreground">/</span>
              <span className="text-sm font-medium truncate">
                {displayItem ? t(displayItem.label) : t('dashboard')}
              </span>
            </nav>

            {/* Search removed for tablet/mobile as per requirement */}

            {/* Right Section */}
            <div className="ml-auto flex items-center gap-3">
              {/* Accessibility settings merged into Settings page */}
              {/* Desktop Assistant button */}
              {!isMobile && (
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 h-9"
                  onClick={() => setAssistantOpen(true)}
                  onContextMenu={(e) => { e.preventDefault(); startBloomieTour(getStepsForRole(user?.role as Role)); }}
                  aria-label={t('assistant') || 'Bloomie'}
                  title={t('assistant') || 'Bloomie'}
                  data-tour-id="assistant-trigger"
                >
                  <BloomieIcon size={24} animated />
                  <span className="hidden sm:inline">{t('assistant') || 'Bloomie'}</span>
                </Button>
              )}
              {/* Take a tour icon (desktop) */}
              {!isMobile && (
                <IconButton
                  onClick={() => startBloomieTour(getStepsForRole(user?.role as Role))}
                  aria-label={t('takeATour') || 'Take a Tour'}
                  title={t('takeATour') || 'Take a Tour'}
                  data-tour-id="cta-tour"
                >
                  <BookOpen className="h-5 w-5" />
                </IconButton>
              )}
              {/* Take a tour icon (mobile header) */}
              {isMobile && (
                <IconButton
                  onClick={() => startBloomieTour(getStepsForRole(user?.role as Role))}
                  aria-label={t('takeATour') || 'Take a Tour'}
                  title={t('takeATour') || 'Take a Tour'}
                  data-tour-id="cta-tour-mobile"
                >
                  <BookOpen className="h-5 w-5" />
                </IconButton>
              )}
              <Button
                variant="ghost"
                className="flex items-center gap-2 h-9"
                onClick={() => handleNavigation(routes[user?.role as Role].settings, 'settings')}
                aria-label={t('settings')}
                title={t('settings')}
                data-tour-id="nav-settings"
              >
                <Avatar className="h-7 w-7">
                  <AvatarFallback className={getRoleColor(user?.role || '')}>
                    {getInitials(user?.name || '')}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block text-left">
                  <div className="text-sm font-medium">{user?.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{t(user?.role || '')}</div>
                </div>
              </Button>
              <IconButton
                onClick={handleLogout}
                aria-label={t('signOut')}
              >
                <LogOut />
              </IconButton>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Menu */}
        {isMobile && isMobileMenuOpen && (
          <div id="mobile-menu" className="lg:hidden bg-card border-b border-border">
            <nav className="p-4">
              <ul className="space-y-2">
                {mobileMenuItems.map((item) => {
                  const Icon = item.icon;
                  const p = location.pathname;
                const role = (user?.role || 'institute') as Role;
                let isActive = p === item.fullPath;
                if (item.label === 'notices') {
                  const noticesPath = (routes[role].notices) as string;
                  const eventsPath = (routes[role].events) as string;
                  isActive = p.startsWith(noticesPath) || p.startsWith(eventsPath);
                }
                if (item.label === 'settings') {
                  const settingsPath = (routes[role].settings) as string;
                  const profilePath = (routes[role].profile) as string;
                  isActive = p.startsWith(settingsPath) || (profilePath ? p.startsWith(profilePath) : false);
                }

                  return (
                    <li key={item.fullPath || item.routeKey}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={`w-full justify-start gap-3 ${
                          isActive
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        }`}
                        onClick={() => handleNavigation(item.fullPath as string, item.label)}
                        aria-label={t(item.label)}
                        aria-current={isActive ? 'page' : undefined}
                        title={t(item.label)}
                        data-tour-id={`nav-${item.label}`}
                      >
                        <Icon className="h-5 w-5" />
                        <div className="flex-1 text-left">
                          <div className="font-medium text-base">{t(item.label)}</div>
                          <div className="text-xs text-muted-foreground">
                            {t(item.description)}
                          </div>
                        </div>
                      </Button>
                    </li>
                  );
                })}
              </ul>
              
              {/* Mobile User Section */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={getRoleColor(user?.role || '')}>
                      {getInitials(user?.name || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-base">{user?.name}</p>
                    <p className="text-sm text-muted-foreground capitalize">{t(user?.role || '')}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  {t('signOut')}
                </Button>
              </div>
            </nav>
          </div>
        )}

        {/* Page Content */}
        <main role="main" className="flex-1 overflow-auto pb-20 lg:pb-0">
          <div className="container px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
            <Outlet />
          </div>
        </main>
        {/* Assistant panel */}
        {user && (
          <AssistantChat
            open={assistantOpen}
            onOpenChange={setAssistantOpen}
            renderTrigger={undefined}
          />
        )}
        {/* Mobile Bottom Nav with Assistant icon */}
        <MobileNavBar onAssistantClick={() => setAssistantOpen(true)} />
      </div>
    </div>
  );
};

function FirstTimeHint({ role }: { role: Role }) {
  const { user } = useAuth()
  const [show, setShow] = React.useState(false)
  React.useEffect(() => {
    try {
      const uid = user?.uid || ''
      const completed = localStorage.getItem(`edubloom_tour_completed_${uid}`) || localStorage.getItem('edubloom_tour_completed');
      const dismissed = localStorage.getItem(`edubloom_tour_dismissed_${uid}`) || localStorage.getItem('edubloom_tour_dismissed');
      if (!completed && !dismissed) setShow(true)
    } catch { setShow(false) }
  }, [user?.uid])
  if (!show) return null
  return (
    <div className="fixed bottom-20 right-4 z-40">
      <div className="flex items-center gap-2 bg-popover text-popover-foreground border border-border rounded-md shadow-lg px-3 py-2">
        <button
          onClick={() => { try { localStorage.setItem('edubloom_tour_dismissed', '1') } catch {}; setShow(false) }}
          className="text-xs text-muted-foreground hover:text-foreground"
          aria-label="Dismiss"
          title="Dismiss"
        >
          ×
        </button>
        <span className="text-sm">New here?</span>
        <button
          onClick={() => { try { localStorage.setItem('edubloom_tour_seen', '1') } catch {}; setShow(false); startBloomieTour(getStepsForRole(role)) }}
          className="text-xs px-2 py-1 rounded-md bg-primary text-primary-foreground hover:opacity-90"
        >
          Take a Tour
        </button>
      </div>
    </div>
  )
}
