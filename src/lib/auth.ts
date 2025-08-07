import { institutions } from '@/data/institutions';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  institution: string;
  avatar?: string;
  settings?: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    language: string;
  };
  isActive: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  institution: string | null;
}

// Sample users for demonstration
export const sampleUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@grd.edu',
    name: 'Dr. Sarah Wilson',
    role: 'admin',
    institution: 'GRD Institute',
    settings: { theme: 'system', notifications: true, language: 'en' },
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'teacher-1',
    email: 'teacher@grd.edu',
    name: 'Mr. David Chen',
    role: 'teacher',
    institution: 'GRD Institute',
    settings: { theme: 'system', notifications: true, language: 'en' },
    isActive: true,
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 'student-1',
    email: 'student@grd.edu',
    name: 'Emma Rodriguez',
    role: 'student',
    institution: 'GRD Institute',
    settings: { theme: 'system', notifications: true, language: 'en' },
    isActive: true,
    createdAt: '2024-02-01T00:00:00Z'
  },
  {
    id: 'parent-1',
    email: 'parent@grd.edu',
    name: 'Maria Rodriguez',
    role: 'parent',
    institution: 'GRD Institute',
    settings: { theme: 'system', notifications: true, language: 'en' },
    isActive: true,
    createdAt: '2024-02-01T00:00:00Z'
  }
];

class AuthService {
  private storageKey = 'grd-erp-auth';
  private usersKey = 'grd-erp-users';

  constructor() {
    // Initialize with sample users if no users exist
    const users = this.getUsers();
    if (users.length === 0) {
      localStorage.setItem(this.usersKey, JSON.stringify(sampleUsers));
    }
  }

  private getUsers(): User[] {
    const stored = localStorage.getItem(this.usersKey);
    return stored ? JSON.parse(stored) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  signup(userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institution: string;
  }): { success: boolean; user?: User; error?: string } {
    const users = this.getUsers();

    // Validate institution
    if (!institutions.some(i => i.name === userData.institution)) {
      return { success: false, error: 'Invalid institution' };
    }
    
    // Check if user already exists
    if (users.find(u => u.email === userData.email)) {
      return { success: false, error: 'User with this email already exists' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      institution: userData.institution,
      settings: { theme: 'system', notifications: true, language: 'en' },
      isActive: true,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);

    // Also store password (in real app, this would be hashed)
    const passwords = JSON.parse(localStorage.getItem('grd-erp-passwords') || '{}');
    passwords[userData.email] = userData.password;
    localStorage.setItem('grd-erp-passwords', JSON.stringify(passwords));

    this.setAuthState({ user: newUser, isAuthenticated: true, institution: newUser.institution });
    return { success: true, user: newUser };
  }

  login(email: string, password: string): User | null {
    const users = this.getUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) return null;

    // Check password
    const passwords = JSON.parse(localStorage.getItem('grd-erp-passwords') || '{}');
    const storedPassword = passwords[email];
    
    if (storedPassword && storedPassword === password) {
      this.setAuthState({ user, isAuthenticated: true, institution: user.institution });
      return user;
    }
    
    return null;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }

  getCurrentUser(): User | null {
    const authState = this.getAuthState();
    return authState?.user || null;
  }

  isAuthenticated(): boolean {
    const authState = this.getAuthState();
    return authState?.isAuthenticated || false;
  }

  private setAuthState(state: AuthState): void {
    localStorage.setItem(this.storageKey, JSON.stringify(state));
  }

  private getAuthState(): AuthState | null {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : null;
  }
  updateSettings(userId: string, settings: User['settings']): User | null {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index].settings = settings;
      this.saveUsers(users);
      const authState = this.getAuthState();
      if (authState?.user?.id === userId) {
        authState.user.settings = settings;
        this.setAuthState(authState);
      }
      return users[index];
    }
    return null;
  }
}

export const authService = new AuthService();