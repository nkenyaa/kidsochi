import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { UserRole, User, Student, Branch } from '@/types';

// Extended permission types
export type Permission =
  | 'view_dashboard'
  | 'view_schedule'
  | 'view_homework'
  | 'submit_homework'
  | 'grade_homework'
  | 'manage_homework'
  | 'view_chat'
  | 'send_messages'
  | 'view_gallery'
  | 'upload_photos'
  | 'moderate_photos'
  | 'view_news'
  | 'manage_news'
  | 'manage_users'
  | 'manage_branches'
  | 'manage_groups'
  | 'manage_schedule'
  | 'manage_faq'
  | 'send_notifications'
  | 'view_audit_logs'
  | 'manage_consents';

// Role permissions map
const rolePermissions: Record<UserRole, Permission[]> = {
  guest: ['view_news', 'view_gallery'],
  parent: [
    'view_dashboard',
    'view_schedule',
    'view_homework',
    'view_chat',
    'send_messages',
    'view_gallery',
    'view_news',
  ],
  student: [
    'view_dashboard',
    'view_schedule',
    'view_homework',
    'submit_homework',
    'view_chat',
    'send_messages',
    'view_gallery',
    'view_news',
  ],
  teacher: [
    'view_dashboard',
    'view_schedule',
    'view_homework',
    'grade_homework',
    'manage_homework',
    'view_chat',
    'send_messages',
    'view_gallery',
    'upload_photos',
    'view_news',
    'manage_news',
  ],
  admin: [
    'view_dashboard',
    'view_schedule',
    'view_homework',
    'grade_homework',
    'manage_homework',
    'view_chat',
    'send_messages',
    'view_gallery',
    'upload_photos',
    'moderate_photos',
    'view_news',
    'manage_news',
    'manage_users',
    'manage_branches',
    'manage_groups',
    'manage_schedule',
    'manage_faq',
    'send_notifications',
    'view_audit_logs',
    'manage_consents',
  ],
};

// Mock users for development
export const mockUsers: Record<UserRole, User> = {
  guest: {
    id: 'guest',
    email: '',
    firstName: 'Гость',
    lastName: '',
    role: 'guest',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  parent: {
    id: 'parent-1',
    email: 'parent@example.com',
    phone: '+7 (999) 123-45-67',
    firstName: 'Анна',
    lastName: 'Иванова',
    avatar: '/placeholder.svg',
    role: 'parent',
    createdAt: new Date('2024-09-01'),
    updatedAt: new Date(),
  },
  student: {
    id: 'student-1',
    email: 'student@example.com',
    firstName: 'Максим',
    lastName: 'Иванов',
    avatar: '/placeholder.svg',
    role: 'student',
    createdAt: new Date('2024-09-01'),
    updatedAt: new Date(),
  },
  teacher: {
    id: 'teacher-1',
    email: 'teacher@example.com',
    phone: '+7 (999) 234-56-78',
    firstName: 'Елена',
    lastName: 'Петрова',
    avatar: '/placeholder.svg',
    role: 'teacher',
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date(),
  },
  admin: {
    id: 'admin-1',
    email: 'admin@kidsacademy.ru',
    phone: '+7 (495) 123-45-67',
    firstName: 'Сергей',
    lastName: 'Администратор',
    avatar: '/placeholder.svg',
    role: 'admin',
    createdAt: new Date('2022-01-01'),
    updatedAt: new Date(),
  },
};

// Mock children for parent
export const mockChildren: Student[] = [
  {
    id: 'child-1',
    email: '',
    firstName: 'Максим',
    lastName: 'Иванов',
    role: 'student',
    birthDate: new Date('2019-05-15'),
    groupId: 'group-1',
    parentIds: ['parent-1'],
    createdAt: new Date('2024-09-01'),
    updatedAt: new Date(),
  },
  {
    id: 'child-2',
    email: '',
    firstName: 'София',
    lastName: 'Иванова',
    role: 'student',
    birthDate: new Date('2021-03-20'),
    groupId: 'group-2',
    parentIds: ['parent-1'],
    createdAt: new Date('2024-09-01'),
    updatedAt: new Date(),
  },
];

// Mock branches
export const mockBranchesData: Branch[] = [
  {
    id: 'branch-1',
    name: 'Центральный филиал',
    address: 'ул. Пушкина, д. 10',
    phone: '+7 (495) 123-45-67',
    email: 'central@kidsacademy.ru',
    coordinates: { lat: 55.7558, lng: 37.6173 },
    workingHours: {
      monday: { start: '09:00', end: '20:00' },
      tuesday: { start: '09:00', end: '20:00' },
      wednesday: { start: '09:00', end: '20:00' },
      thursday: { start: '09:00', end: '20:00' },
      friday: { start: '09:00', end: '20:00' },
      saturday: { start: '10:00', end: '18:00' },
      sunday: null,
    },
    isActive: true,
  },
  {
    id: 'branch-2',
    name: 'Филиал на Северной',
    address: 'пр. Мира, д. 25',
    phone: '+7 (495) 234-56-78',
    email: 'north@kidsacademy.ru',
    coordinates: { lat: 55.7820, lng: 37.6340 },
    workingHours: {
      monday: { start: '09:00', end: '20:00' },
      tuesday: { start: '09:00', end: '20:00' },
      wednesday: { start: '09:00', end: '20:00' },
      thursday: { start: '09:00', end: '20:00' },
      friday: { start: '09:00', end: '20:00' },
      saturday: { start: '10:00', end: '18:00' },
      sunday: null,
    },
    isActive: true,
  },
];

// Notification preferences
export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  homework: boolean;
  schedule: boolean;
  news: boolean;
  chat: boolean;
}

// Auth State
interface AuthState {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isOnboarded: boolean;
  selectedChild: Student | null;
  selectedBranch: Branch | null;
  permissions: Permission[];
  notificationPreferences: NotificationPreferences;
}

// Auth Context
interface AuthContextType extends AuthState {
  login: (role: UserRole) => void;
  logout: () => void;
  completeOnboarding: () => void;
  selectChild: (child: Student | null) => void;
  selectBranch: (branch: Branch | null) => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => void;
  children: Student[];
  branches: Branch[];
}

const defaultNotificationPreferences: NotificationPreferences = {
  email: true,
  push: true,
  sms: false,
  homework: true,
  schedule: true,
  news: true,
  chat: true,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>(() => {
    // Try to restore from localStorage
    const saved = localStorage.getItem('kids-academy-auth');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          user: parsed.user ? { ...parsed.user, createdAt: new Date(parsed.user.createdAt), updatedAt: new Date(parsed.user.updatedAt) } : null,
          permissions: rolePermissions[parsed.role as UserRole] || [],
        };
      } catch {
        // Invalid stored state
      }
    }
    return {
      user: null,
      role: 'guest',
      isAuthenticated: false,
      isOnboarded: false,
      selectedChild: null,
      selectedBranch: null,
      permissions: rolePermissions.guest,
      notificationPreferences: defaultNotificationPreferences,
    };
  });

  // Persist state to localStorage
  const persistState = useCallback((newState: AuthState) => {
    localStorage.setItem('kids-academy-auth', JSON.stringify(newState));
  }, []);

  const login = useCallback((role: UserRole) => {
    const user = mockUsers[role];
    const newState: AuthState = {
      user,
      role,
      isAuthenticated: true,
      isOnboarded: false, // Will go through onboarding
      selectedChild: role === 'parent' ? mockChildren[0] : null,
      selectedBranch: mockBranchesData[0],
      permissions: rolePermissions[role],
      notificationPreferences: defaultNotificationPreferences,
    };
    setState(newState);
    persistState(newState);
  }, [persistState]);

  const logout = useCallback(() => {
    const newState: AuthState = {
      user: null,
      role: 'guest',
      isAuthenticated: false,
      isOnboarded: false,
      selectedChild: null,
      selectedBranch: null,
      permissions: rolePermissions.guest,
      notificationPreferences: defaultNotificationPreferences,
    };
    setState(newState);
    localStorage.removeItem('kids-academy-auth');
  }, []);

  const completeOnboarding = useCallback(() => {
    setState(prev => {
      const newState = { ...prev, isOnboarded: true };
      persistState(newState);
      return newState;
    });
  }, [persistState]);

  const selectChild = useCallback((child: Student | null) => {
    setState(prev => {
      const newState = { ...prev, selectedChild: child };
      persistState(newState);
      return newState;
    });
  }, [persistState]);

  const selectBranch = useCallback((branch: Branch | null) => {
    setState(prev => {
      const newState = { ...prev, selectedBranch: branch };
      persistState(newState);
      return newState;
    });
  }, [persistState]);

  const hasPermission = useCallback((permission: Permission) => {
    return state.permissions.includes(permission);
  }, [state.permissions]);

  const hasAnyPermission = useCallback((permissions: Permission[]) => {
    return permissions.some(p => state.permissions.includes(p));
  }, [state.permissions]);

  const updateNotificationPreferences = useCallback((prefs: Partial<NotificationPreferences>) => {
    setState(prev => {
      const newState = {
        ...prev,
        notificationPreferences: { ...prev.notificationPreferences, ...prefs },
      };
      persistState(newState);
      return newState;
    });
  }, [persistState]);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        completeOnboarding,
        selectChild,
        selectBranch,
        hasPermission,
        hasAnyPermission,
        updateNotificationPreferences,
        children: mockChildren,
        branches: mockBranchesData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { rolePermissions };
