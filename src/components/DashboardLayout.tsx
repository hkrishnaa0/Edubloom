import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home,
  Users,
  BookOpen,
  Settings,
  GraduationCap,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Calendar,
  Image,
  Megaphone,
  Globe,
  Volume2,
  VolumeX,
  Building2,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { routes, RouteMap, Role } from '@/routes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useMediaQuery } from '@/hooks/use-mobile';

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
    roles: ['abs-admin', 'teacher', 'parent', 'institute'],
    description: 'overview'
  },
  {
    label: 'institute-dashboard',
    icon: Building2,
    routeKey: 'dashboard',
    roles: ['institute'],
    description: 'manageInstitutions'
  },
  {
    label: 'students',
    icon: Users,
    routeKey: 'students',
    roles: ['teacher', 'institute'],
    description: 'manageStudents'
  },
  // Removed student flows; parent can still view My Attendance via page
  {
    label: 'lessonPlans',
    icon: BookOpen,
    routeKey: 'lessonPlans',
    roles: ['teacher', 'institute'],
    description: 'createLessons'
  },
  {
    label: 'gallery',
    icon: Image,
    routeKey: 'gallery',
    roles: ['abs-admin', 'teacher', 'parent', 'institute'],
    description: 'photoGallery'
  },
  {
    label: 'notices',
    icon: Megaphone,
    routeKey: 'notices',
    roles: ['teacher', 'parent', 'institute'],
    description: 'announcements'
  },
  {
    label: 'events',
    icon: Calendar,
    routeKey: 'events',
    roles: ['teacher', 'parent', 'institute'],
    description: 'eventsSchedule'
  },
  {
    label: 'settings',
    icon: Settings,
    routeKey: 'settings',
    roles: ['abs-admin', 'teacher', 'parent', 'institute'],
    description: 'systemPreferences'
  },
  {
    label: 'institutions',
    icon: Building2,
    routeKey: 'institutions',
    roles: ['abs-admin'],
    description: 'manageInstitutions'
  },
  {
    label: 'requests',
    icon: UserCheck,
    routeKey: 'requests',
    roles: ['institute'],
    description: 'approveTeacherRequests'
  },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t, isTTSEnabled, setIsTTSEnabled, speakText } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery('(max-width: 1024px)');
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Auto-collapse sidebar on mobile
  useEffect(() => {
    if (isMobile) {
      setIsSidebarCollapsed(true);
    }
  }, [isMobile]);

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

  const handleLogout = () => {
    logout();
    speakText(t('logoutSuccess'));
    toast({
      title: t('loggedOut'),
      description: t('logoutSuccess'),
    });
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    speakText(newLanguage === 'en' ? t('languageChangedToEnglish') : t('languageChangedToTamil'));
    toast({
      title: t('languageChanged'),
      description: newLanguage === 'en' ? t('languageChangedToEnglish') : t('languageChangedToTamil'),
    });
  };

  const handleSidebarToggle = () => {
    const newCollapsed = !isSidebarCollapsed;
    setIsSidebarCollapsed(newCollapsed);
    speakText(t(newCollapsed ? 'sidebarCollapsing' : 'sidebarExpanding'));
  };

  const handleNavigation = (path: string, label: string) => {
    navigate(path);
    speakText(`${t('navigatingTo')} ${t(label)}`);
    if (isMobile) {
      setIsMobileMenuOpen(false);
    }
  };

  const handleTTSToggle = () => {
    const newTTSState = !isTTSEnabled;
    setIsTTSEnabled(newTTSState);
    speakText(t(newTTSState ? 'ttsEnabled' : 'ttsDisabled'));
  };

  const filteredNavItems = navItems
    .filter(item => item.roles.includes(user?.role || ''))
    .map(item => {
      const routeValue = routes[user?.role as Role][item.routeKey];
      const fullPath = typeof routeValue === 'function' ? '' : (routeValue || '');
      return { ...item, fullPath };
    })
    .filter(item => !!item.fullPath);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'abs-admin': return 'bg-destructive';
      case 'teacher': return 'bg-primary';
      case 'parent': return 'bg-warning';
      case 'institute': return 'bg-secondary';
      default: return 'bg-muted';
    }
  };

  const currentItem = filteredNavItems.find(item => item.fullPath === location.pathname);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className={`hidden lg:flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 ${
          isSidebarCollapsed ? 'w-16' : 'w-64'
        }`}>
          {/* Header */}
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="bg-sidebar-primary p-2 rounded-lg flex-shrink-0">
                  <GraduationCap className={`${isSidebarCollapsed ? 'h-4 w-4' : 'h-6 w-6'} text-sidebar-primary-foreground`} />
                </div>
                {!isSidebarCollapsed && (
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-bold">Edubloom</h1>
                    <p className="text-sm text-sidebar-foreground/70">by GRD College</p>
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="flex-shrink-0 ml-2 h-9 w-9"
                onClick={handleSidebarToggle}
                aria-label={t('toggleSidebar')}
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${
                  isSidebarCollapsed ? 'rotate-180' : ''
                }`} />
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <ul className="space-y-2">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.fullPath;

                return (
                  <li key={item.fullPath || item.routeKey}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={`w-full justify-start gap-3 ${
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                      } ${isSidebarCollapsed ? 'px-2 py-2 h-10' : 'px-4 py-3'}`}
                      onClick={() => handleNavigation(item.fullPath as string, item.label)}
                      title={isSidebarCollapsed ? t(item.label) : undefined}
                      aria-label={t(item.label)}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      {!isSidebarCollapsed && (
                        <div className="flex-1 text-left">
                          <div className="font-medium text-base">{t(item.label)}</div>
                          <div className="text-xs text-sidebar-foreground/70 truncate">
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
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="bg-card border-b border-border px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button */}
              {isMobile && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => {
                    setIsMobileMenuOpen(!isMobileMenuOpen);
                    speakText(t('mobileMenuToggled'));
                  }}
                  aria-label={t('toggleMobileMenu')}
                >
                  {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              )}

              {/* Breadcrumb */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Edubloom</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-sm font-medium">
                  {currentItem ? t(currentItem.label) : t('dashboard')}
                </span>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {/* TTS Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleTTSToggle}
                className={`h-9 w-9 ${isTTSEnabled ? 'text-primary' : 'text-muted-foreground'}`}
                aria-label={t('toggleTextToSpeech')}
              >
                {isTTSEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              </Button>

              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-20 h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">EN</SelectItem>
                    <SelectItem value="ta">தமிழ்</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 h-9">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className={getRoleColor(user?.role || '')}>
                        {getInitials(user?.name || '')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left">
                      <div className="text-sm font-medium">{user?.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{t(user?.role || '')}</div>
                    </div>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>{t('myAccount')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {user?.role !== 'abs-admin' && (
                    <DropdownMenuItem onClick={() => handleNavigation(routes[user?.role as Role].profile, 'profile')}>
                      <User className="mr-2 h-4 w-4" />
                      {t('profile')}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => handleNavigation(routes[user?.role as Role].settings, 'settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    {t('settings')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs text-muted-foreground">
                    {user?.institutionId || 'GRD College'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {t('signOut')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Menu */}
        {isMobile && isMobileMenuOpen && (
          <div className="lg:hidden bg-card border-b border-border">
            <nav className="p-4">
              <ul className="space-y-2">
                {filteredNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.fullPath;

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
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
