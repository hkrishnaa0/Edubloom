import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, authService } from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  signup: (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institution: string;
  }) => { success: boolean; error?: string };
  logout: () => void;
  loading: boolean;
  updateSettings: (settings: User['settings']) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing authentication on app load
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = (email: string, password: string): boolean => {
    const user = authService.login(email, password);
    if (user) {
      setUser(user);
      return true;
    }
    return false;
  };

  const signup = (userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institution: string;
  }) => {
    const result = authService.signup(userData);
    if (result.success && result.user) {
      setUser(result.user);
      return { success: true };
    }
    return { success: false, error: result.error };
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateSettings = (settings: User['settings']) => {
    if (!user) return;
    const updated = authService.updateSettings(user.id, settings);
    if (updated) {
      setUser(updated);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    loading,
    updateSettings
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};