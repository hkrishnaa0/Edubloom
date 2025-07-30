export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'student' | 'parent';
  institution: string;
  avatar?: string;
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
    email: 'admin@example.com',
    name: 'Dr. Sarah Wilson',
    role: 'admin',
    institution: 'Educational Institution',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'teacher-1',
    email: 'teacher@example.com',
    name: 'Mr. David Chen',
    role: 'teacher',
    institution: 'Educational Institution',
    isActive: true,
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 'student-1',
    email: 'student@example.com',
    name: 'Emma Rodriguez',
    role: 'student',
    institution: 'Educational Institution',
    isActive: true,
    createdAt: '2024-02-01T00:00:00Z'
  },
  {
    id: 'parent-1',
    email: 'parent@example.com',
    name: 'Maria Rodriguez',
    role: 'parent',
    institution: 'Educational Institution',
    isActive: true,
    createdAt: '2024-02-01T00:00:00Z'
  }
];

class AuthService {
  private storageKey = 'scib-erp-auth';

  login(email: string, password: string): User | null {
    // Simple demo authentication - in real app, this would validate against backend
    const user = sampleUsers.find(u => u.email === email);
    if (user && password === 'demo123') {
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
}

export const authService = new AuthService();