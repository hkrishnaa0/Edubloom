import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  BarChart3, 
  Settings, 
  GraduationCap,
  LogOut,
  User,
  Home,
  FileText,
  Clock,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface SidebarItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles: string[];
}

const sidebarItems: SidebarItem[] = [
  { label: 'Dashboard', icon: Home, path: '/dashboard', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Students', icon: Users, path: '/students', roles: ['admin', 'teacher'] },
  { label: 'Attendance', icon: UserCheck, path: '/attendance', roles: ['admin', 'teacher'] },
  { label: 'Lesson Plans', icon: BookOpen, path: '/lesson-plans', roles: ['admin', 'teacher'] },
  { label: 'Calendar', icon: Calendar, path: '/calendar', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['admin', 'teacher'] },
  { label: 'My Profile', icon: User, path: '/profile', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Settings', icon: Settings, path: '/settings', roles: ['admin'] },
];

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };

  const filteredSidebarItems = sidebarItems.filter(item => 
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div className="w-64 bg-sidebar text-sidebar-foreground flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="bg-sidebar-primary p-2 rounded-lg">
              <GraduationCap className="h-6 w-6 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">SCIB ERP</h1>
              <p className="text-sm text-sidebar-foreground/70">{user?.institution}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {filteredSidebarItems.map((item) => {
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
                    onClick={() => navigate(item.path)}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-4">
            <Avatar>
              <AvatarFallback className={getRoleColor(user?.role || '')}>
                {getInitials(user?.name || '')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.name}</p>
              <p className="text-sm text-sidebar-foreground/70 capitalize">{user?.role}</p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">
                {sidebarItems.find(item => item.path === location.pathname)?.label || 'Dashboard'}
              </h2>
              <p className="text-muted-foreground">
                Welcome back, {user?.name}
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">{new Date().toLocaleDateString()}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};