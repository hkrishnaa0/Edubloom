import { institutions as sampleInstitutions } from '@/data/institutions';
import type { Institution, User } from './types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  institutionId: string | null;
}

interface JoinRequest {
  teacherId: string;
  institutionId: string;
}

// Sample users for demonstration
export const sampleUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@grd.edu',
    name: 'Dr. Sarah Wilson',
    role: 'admin',
    institutionId: 'grd',
    status: 'active',
    settings: { theme: 'system', notifications: true, language: 'en' },
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'teacher-1',
    email: 'teacher@grd.edu',
    name: 'Mr. David Chen',
    role: 'teacher',
    institutionId: 'grd',
    status: 'active',
    settings: { theme: 'system', notifications: true, language: 'en' },
    createdAt: '2024-01-15T00:00:00Z'
  },
  {
    id: 'student-1',
    email: 'student@grd.edu',
    name: 'Emma Rodriguez',
    role: 'student',
    institutionId: 'grd',
    status: 'active',
    settings: { theme: 'system', notifications: true, language: 'en' },
    createdAt: '2024-02-01T00:00:00Z'
  },
  {
    id: 'parent-1',
    email: 'parent@grd.edu',
    name: 'Maria Rodriguez',
    role: 'parent',
    institutionId: 'grd',
    status: 'active',
    settings: { theme: 'system', notifications: true, language: 'en' },
    createdAt: '2024-02-01T00:00:00Z'
  }
];

class AuthService {
  private storageKey = 'grd-erp-auth';
  private usersKey = 'grd-erp-users';
  private institutionsKey = 'grd-erp-institutions';
  private joinRequestsKey = 'grd-erp-join-requests';

  constructor() {
    const users = this.getUsers();
    if (users.length === 0) {
      localStorage.setItem(this.usersKey, JSON.stringify(sampleUsers));
    }
    const insts = this.getInstitutions();
    if (insts.length === 0) {
      localStorage.setItem(this.institutionsKey, JSON.stringify(sampleInstitutions));
    }
    if (!localStorage.getItem(this.joinRequestsKey)) {
      localStorage.setItem(this.joinRequestsKey, JSON.stringify([]));
    }
  }

  private getUsers(): User[] {
    const stored = localStorage.getItem(this.usersKey);
    return stored ? (JSON.parse(stored) as User[]) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.usersKey, JSON.stringify(users));
  }

  private getInstitutions(): Institution[] {
    const stored = localStorage.getItem(this.institutionsKey);
    return stored ? (JSON.parse(stored) as Institution[]) : [];
  }

  private saveInstitutions(insts: Institution[]): void {
    localStorage.setItem(this.institutionsKey, JSON.stringify(insts));
  }

  // Public helper methods for accessing institution data
  listInstitutions(): Institution[] {
    return this.getInstitutions();
  }

  getInstitution(id: string): Institution | undefined {
    return this.getInstitutions().find(i => i.id === id);
  }

  updateInstitution(id: string, data: Partial<Institution>): void {
    const insts = this.getInstitutions();
    const idx = insts.findIndex(i => i.id === id);
    if (idx !== -1) {
      insts[idx] = { ...insts[idx], ...data };
      this.saveInstitutions(insts);
    }
  }

  private getJoinRequests(): JoinRequest[] {
    const stored = localStorage.getItem(this.joinRequestsKey);
    return stored ? (JSON.parse(stored) as JoinRequest[]) : [];
  }

  private saveJoinRequests(reqs: JoinRequest[]): void {
    localStorage.setItem(this.joinRequestsKey, JSON.stringify(reqs));
  }

  getJoinRequestsForInstitution(institutionId: string): JoinRequest[] {
    return this.getJoinRequests().filter(r => r.institutionId === institutionId);
  }

  denyJoinRequest(teacherId: string, institutionId: string): boolean {
    const requests = this.getJoinRequests();
    const index = requests.findIndex(
      r => r.teacherId === teacherId && r.institutionId === institutionId
    );
    if (index === -1) return false;
    requests.splice(index, 1);
    this.saveJoinRequests(requests);
    return true;
  }

  createInstitution(name: string, status: 'active' | 'pending' = 'active'): Institution {
    const insts = this.getInstitutions();
    const newInst: Institution = {
      id: `inst-${Date.now()}`,
      name,
      admins: [],
      teachers: [],
      status,
    };
    insts.push(newInst);
    this.saveInstitutions(insts);
    return newInst;
  }

  requestJoinInstitution(teacherId: string, institutionId: string): void {
    const requests = this.getJoinRequests();
    requests.push({ teacherId, institutionId });
    this.saveJoinRequests(requests);
  }

  approveJoinRequest(teacherId: string, institutionId: string): boolean {
    const requests = this.getJoinRequests();
    const index = requests.findIndex(
      r => r.teacherId === teacherId && r.institutionId === institutionId
    );
    if (index === -1) return false;
    requests.splice(index, 1);
    this.saveJoinRequests(requests);

    const users = this.getUsers();
    const user = users.find(u => u.id === teacherId);
    if (!user) return false;
    user.status = 'active';
    user.institutionId = institutionId;
    this.saveUsers(users);

    const insts = this.getInstitutions();
    const inst = insts.find(i => i.id === institutionId);
    if (inst && !inst.teachers.includes(teacherId)) {
      inst.teachers.push(teacherId);
      this.saveInstitutions(insts);
    }
    return true;
  }

  assignInstituteAdmin(userId: string, institutionId: string): boolean {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) return false;
    user.role = 'institute-admin';
    user.status = 'active';
    user.institutionId = institutionId;
    this.saveUsers(users);

    const insts = this.getInstitutions();
    const inst = insts.find(i => i.id === institutionId);
    if (inst && !inst.admins.includes(userId)) {
      inst.admins.push(userId);
      this.saveInstitutions(insts);
    }
    return true;
  }

  approveInstituteAdmin(userId: string, institutionId: string): boolean {
    const users = this.getUsers();
    const user = users.find(u => u.id === userId && u.role === 'institute-admin');
    if (!user) return false;
    user.status = 'active';
    user.institutionId = institutionId;
    this.saveUsers(users);

    const insts = this.getInstitutions();
    const inst = insts.find(i => i.id === institutionId);
    if (inst) {
      inst.status = 'active';
      if (!inst.admins.includes(userId)) {
        inst.admins.push(userId);
      }
      this.saveInstitutions(insts);
    }
    return true;
  }

  signup(userData: {
    email: string;
    password: string;
    name: string;
    role: User['role'];
    institutionId?: string;
    institutionName?: string;
  }): { success: boolean; user?: User; error?: string } {
    const users = this.getUsers();

    if (
      userData.institutionId &&
      !this.getInstitutions().some(i => i.id === userData.institutionId)
    ) {
      return { success: false, error: 'Invalid institution' };
    }

    if (users.find(u => u.email === userData.email)) {
      return { success: false, error: 'User with this email already exists' };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      institutionId: userData.institutionId,
      status: 'active',
      settings: { theme: 'system', notifications: true, language: 'en' },
      createdAt: new Date().toISOString()
    };

    if (userData.role === 'teacher' && userData.institutionId) {
      newUser.status = 'pending';
      this.requestJoinInstitution(newUser.id, userData.institutionId);
    } else if (userData.role === 'institute-admin' && userData.institutionName) {
      const inst = this.createInstitution(userData.institutionName, 'pending');
      newUser.status = 'pending';
      newUser.institutionId = inst.id;
      inst.admins.push(newUser.id);
      const insts = this.getInstitutions();
      const idx = insts.findIndex(i => i.id === inst.id);
      if (idx !== -1) {
        insts[idx] = inst;
        this.saveInstitutions(insts);
      }
    }

    users.push(newUser);
    this.saveUsers(users);

    const passwords = JSON.parse(localStorage.getItem('grd-erp-passwords') || '{}');
    passwords[userData.email] = userData.password;
    localStorage.setItem('grd-erp-passwords', JSON.stringify(passwords));

    if (newUser.status === 'active') {
      this.setAuthState({
        user: newUser,
        isAuthenticated: true,
        institutionId: newUser.institutionId || null
      });
    }
    return { success: true, user: newUser };
  }

  login(email: string, password: string): User | null {
    const users = this.getUsers();
    const user = users.find(u => u.email === email);
    if (!user) return null;
    const passwords = JSON.parse(localStorage.getItem('grd-erp-passwords') || '{}');
    const storedPassword = passwords[email];
    if (storedPassword && storedPassword === password && user.status === 'active') {
      this.setAuthState({
        user,
        isAuthenticated: true,
        institutionId: user.institutionId || null
      });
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
    return stored ? (JSON.parse(stored) as AuthState) : null;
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
