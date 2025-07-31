import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  Users, 
  BookOpen,
  BarChart3, 
  Settings, 
  GraduationCap,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  UserCheck,
  FileText,
  Calendar,
  Image,
  Megaphone,
  Globe,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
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

interface NavItem {
  label: string;
  labelTamil: string;
  icon: React.ElementType;
  path: string;
  roles: string[];
  description?: string;
  descriptionTamil?: string;
}

const navItems: NavItem[] = [
  { 
    label: 'Dashboard', 
    labelTamil: 'டாஷ்போர்டு',
    icon: Home, 
    path: '/dashboard', 
    roles: ['admin', 'teacher', 'student', 'parent'],
    description: 'Overview and statistics',
    descriptionTamil: 'கண்ணோட்டம் மற்றும் புள்ளிவிவரங்கள்'
  },
  { 
    label: 'Students', 
    labelTamil: 'மாணவர்கள்',
    icon: Users, 
    path: '/students', 
    roles: ['admin', 'teacher'],
    description: 'Manage student records',
    descriptionTamil: 'மாணவர் பதிவுகளை நிர்வகிக்கவும்'
  },
  { 
    label: 'Attendance', 
    labelTamil: 'வருகை',
    icon: UserCheck, 
    path: '/attendance', 
    roles: ['admin', 'teacher'],
    description: 'Track attendance',
    descriptionTamil: 'வருகையை கண்காணிக்கவும்'
  },
  { 
    label: 'Lesson Plans', 
    labelTamil: 'பாட திட்டங்கள்',
    icon: BookOpen, 
    path: '/lesson-plans', 
    roles: ['admin', 'teacher'],
    description: 'Create and manage lessons',
    descriptionTamil: 'பாடங்களை உருவாக்கி நிர்வகிக்கவும்'
  },
  { 
    label: 'Reports', 
    labelTamil: 'அறிக்கைகள்',
    icon: BarChart3, 
    path: '/reports', 
    roles: ['admin', 'teacher'],
    description: 'Analytics and reports',
    descriptionTamil: 'பகுப்பாய்வு மற்றும் அறிக்கைகள்'
  },
  { 
    label: 'Gallery', 
    labelTamil: 'படக்காட்சி',
    icon: Image, 
    path: '/gallery', 
    roles: ['admin', 'teacher', 'student', 'parent'],
    description: 'Photo gallery',
    descriptionTamil: 'புகைப்பட காட்சி'
  },
  { 
    label: 'Notices', 
    labelTamil: 'அறிவிப்புகள்',
    icon: Megaphone, 
    path: '/notices', 
    roles: ['admin', 'teacher', 'student', 'parent'],
    description: 'Announcements and notices',
    descriptionTamil: 'அறிவிப்புகள் மற்றும் அறிக்கைகள்'
  },
  { 
    label: 'Calendar', 
    labelTamil: 'நாட்காட்டி',
    icon: Calendar, 
    path: '/calendar', 
    roles: ['admin', 'teacher', 'student', 'parent'],
    description: 'Events and schedules',
    descriptionTamil: 'நிகழ்வுகள் மற்றும் அட்டவணைகள்'
  },
  { 
    label: 'Settings', 
    labelTamil: 'அமைப்புகள்',
    icon: Settings, 
    path: '/settings', 
    roles: ['admin', 'teacher', 'student', 'parent'],
    description: 'System preferences',
    descriptionTamil: 'சிஸ்டம் விருப்பங்கள்'
  },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);

  const handleLogout = () => {
    logout();
    toast({
      title: language === 'en' ? "Logged Out" : "வெளியேறியது",
      description: language === 'en' ? "You have been successfully logged out." : "நீங்கள் வெற்றிகரமாக வெளியேறியுள்ளீர்கள்.",
    });
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    toast({
      title: language === 'en' ? "Language Changed" : "மொழி மாற்றப்பட்டது",
      description: newLanguage === 'en' ? "Language changed to English" : "மொழி தமிழுக்கு மாற்றப்பட்டது",
    });
  };

  const speakText = (text: string) => {
    if (isTTSEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : 'ta-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
    const action = isSidebarCollapsed ? 'expanding' : 'collapsing';
    speakText(language === 'en' ? `Sidebar ${action}` : `பக்கப்பட்டை ${action}`);
  };

  const handleNavigation = (path: string, label: string) => {
    navigate(path);
    speakText(language === 'en' ? `Navigating to ${label}` : `${label}க்கு செல்கிறது`);
  };

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(user?.role || '')
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-destructive';
      case 'teacher': return 'bg-primary';
      case 'student': return 'bg-success';
      case 'parent': return 'bg-warning';
      default: return 'bg-muted';
    }
  };

  const getLabel = (item: NavItem) => {
    return language === 'en' ? item.label : item.labelTamil;
  };

  const getDescription = (item: NavItem) => {
    return language === 'en' ? item.description : item.descriptionTamil;
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <div className={`hidden lg:flex flex-col bg-sidebar text-sidebar-foreground transition-all duration-300 ${
        isSidebarCollapsed ? 'w-16' : 'w-64'
      }`}>
        {/* Header */}
        <div className="p-3 md:p-4 border-b border-sidebar-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3 flex-1">
              <div className="bg-sidebar-primary p-1.5 md:p-2 rounded-lg flex-shrink-0">
                <GraduationCap className={`${isSidebarCollapsed ? 'h-4 w-4' : 'h-5 w-5 md:h-6 md:w-6'} text-sidebar-primary-foreground`} />
              </div>
              {!isSidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <h1 className="text-lg md:text-xl font-bold">Edubloom</h1>
                  <p className="text-xs md:text-sm text-sidebar-foreground/70">by GRD College</p>
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0 ml-2 z-10 h-8 w-8 md:h-9 md:w-9"
              onClick={handleSidebarToggle}
              aria-label={language === 'en' ? 'Toggle sidebar' : 'பக்கப்பட்டையை மாற்று'}
            >
              <ChevronDown className={`h-3 w-3 md:h-4 md:w-4 transition-transform ${
                isSidebarCollapsed ? 'rotate-180' : ''
              }`} />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 md:p-4">
          <ul className="space-y-1 md:space-y-2">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={item.path}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full justify-start gap-2 md:gap-3 ${
                      isActive 
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    } ${isSidebarCollapsed ? 'px-2 py-2 h-10' : 'px-3 md:px-4 py-2 md:py-3'}`}
                    onClick={() => handleNavigation(item.path, getLabel(item))}
                    title={isSidebarCollapsed ? getLabel(item) : undefined}
                    aria-label={getLabel(item)}
                  >
                    <Icon className={`${isSidebarCollapsed ? 'h-4 w-4' : 'h-4 w-4 md:h-5 md:w-5'} flex-shrink-0`} />
                    {!isSidebarCollapsed && (
                      <div className="flex-1 text-left">
                        <div className="font-medium text-sm md:text-base">{getLabel(item)}</div>
                        {getDescription(item) && (
                          <div className="text-xs text-sidebar-foreground/70 truncate">
                            {getDescription(item)}
                          </div>
                        )}
                      </div>
                    )}
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="bg-card border-b border-border px-3 md:px-6 py-2 md:py-3">
          <div className="flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-8 w-8 md:h-9 md:w-9"
                onClick={() => {
                  setIsMobileMenuOpen(!isMobileMenuOpen);
                  speakText(language === 'en' ? 'Mobile menu toggled' : 'மொபைல் மெனு மாற்றப்பட்டது');
                }}
                aria-label={language === 'en' ? 'Toggle mobile menu' : 'மொபைல் மெனுவை மாற்று'}
              >
                {isMobileMenuOpen ? <X className="h-4 w-4 md:h-5 md:w-5" /> : <Menu className="h-4 w-4 md:h-5 md:w-5" />}
              </Button>

              {/* Breadcrumb */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs md:text-sm text-muted-foreground">Edubloom</span>
                <span className="text-muted-foreground">/</span>
                <span className="text-xs md:text-sm font-medium">
                  {(() => {
                    const currentItem = navItems.find(item => item.path === location.pathname);
                    return currentItem ? getLabel(currentItem) : (language === 'en' ? 'Dashboard' : 'டாஷ்போர்டு');
                  })()}
                </span>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2 md:gap-3">
              {/* TTS Toggle */}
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

              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <Globe className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-16 md:w-20 h-8 md:h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">EN</SelectItem>
                    <SelectItem value="ta">தமிழ்</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* User Menu - Single profile icon */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 h-8 md:h-9">
                    <Avatar className="h-6 w-6 md:h-7 md:w-7">
                      <AvatarFallback className={getRoleColor(user?.role || '')}>
                        {getInitials(user?.name || '')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left">
                      <div className="text-xs md:text-sm font-medium">{user?.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{user?.role}</div>
                    </div>
                    <ChevronDown className="h-3 w-3 md:h-4 md:w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 md:w-56">
                  <DropdownMenuLabel>{language === 'en' ? 'My Account' : 'என் கணக்கு'}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleNavigation('/profile', language === 'en' ? 'Profile' : 'சுயவிவரம்')}>
                    <User className="mr-2 h-4 w-4" />
                    {language === 'en' ? 'Profile' : 'சுயவிவரம்'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleNavigation('/settings', language === 'en' ? 'Settings' : 'அமைப்புகள்')}>
                    <Settings className="mr-2 h-4 w-4" />
                    {language === 'en' ? 'Settings' : 'அமைப்புகள்'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs text-muted-foreground">
                    {user?.institution || 'GRD College'}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    {language === 'en' ? 'Sign Out' : 'வெளியேறு'}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-card border-b border-border">
            <nav className="p-3 md:p-4">
              <ul className="space-y-1 md:space-y-2">
                {filteredNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  
                  return (
                    <li key={item.path}>
                      <Button
                        variant={isActive ? "secondary" : "ghost"}
                        className={`w-full justify-start gap-3 ${
                          isActive 
                            ? 'bg-sidebar-accent text-sidebar-accent-foreground' 
                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        }`}
                        onClick={() => {
                          handleNavigation(item.path, getLabel(item));
                          setIsMobileMenuOpen(false);
                        }}
                      >
                        <Icon className="h-4 w-4 md:h-5 md:w-5" />
                        <div className="flex-1 text-left">
                          <div className="font-medium text-sm md:text-base">{getLabel(item)}</div>
                          {getDescription(item) && (
                            <div className="text-xs text-muted-foreground">
                              {getDescription(item)}
                            </div>
                          )}
                        </div>
                      </Button>
                    </li>
                  );
                })}
              </ul>
              
              {/* Mobile User Section */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-8 w-8 md:h-10 md:w-10">
                    <AvatarFallback className={getRoleColor(user?.role || '')}>
                      {getInitials(user?.name || '')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm md:text-base">{user?.name}</p>
                    <p className="text-xs md:text-sm text-muted-foreground capitalize">{user?.role}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4 md:h-5 md:w-5" />
                  {language === 'en' ? 'Sign Out' : 'வெளியேறு'}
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