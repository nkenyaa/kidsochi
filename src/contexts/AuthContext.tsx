import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { UserRole, Student, Branch } from '@/types';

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
  | 'manage_consents'
  | 'manage_admins'      // Master only: can assign/remove admin role
  | 'assign_roles'       // Master/Admin: can assign teacher/parent roles
  | 'assign_teachers'    // Admin: can assign teachers to groups
  | 'assign_children';   // Admin: can assign children to groups

// Role permissions map
// Admin permissions (base for master too)
const adminPermissions: Permission[] = [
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
  'assign_roles',
  'assign_teachers',
  'assign_children',
];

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
  admin: adminPermissions,
  master: [
    ...adminPermissions,
    'manage_admins', // Only master can assign/remove admin role
  ],
};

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

// Profile from database
export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
}

// Auth State
interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole;
  roles: UserRole[];
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboarded: boolean;
  selectedChild: Student | null;
  selectedBranch: Branch | null;
  permissions: Permission[];
  notificationPreferences: NotificationPreferences;
}

// Auth Context
interface AuthContextType extends AuthState {
  signUp: (email: string, password: string, fullName: string, invitationToken?: string) => Promise<{ error: Error | null; userId?: string }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  completeOnboarding: () => void;
  selectChild: (child: Student | null) => void;
  selectBranch: (branch: Branch | null) => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasRole: (role: UserRole) => boolean;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => void;
  refreshProfile: () => Promise<void>;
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
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    role: 'guest',
    roles: [],
    isAuthenticated: false,
    isLoading: true,
    isOnboarded: false,
    selectedChild: null,
    selectedBranch: null,
    permissions: rolePermissions.guest,
    notificationPreferences: defaultNotificationPreferences,
  });

  // Fetch user profile from database
  const fetchProfile = async (userId: string) => {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    
    return profile;
  };

  // Fetch user roles from database
  const fetchRoles = async (userId: string): Promise<UserRole[]> => {
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);
    
    if (!roles || roles.length === 0) return ['parent'];
    return roles.map(r => r.role as UserRole);
  };

  // Calculate permissions from roles
  const calculatePermissions = (roles: UserRole[]): Permission[] => {
    const allPermissions = new Set<Permission>();
    roles.forEach(role => {
      rolePermissions[role]?.forEach(p => allPermissions.add(p));
    });
    return Array.from(allPermissions);
  };

  // Get primary role (highest privilege)
  const getPrimaryRole = (roles: UserRole[]): UserRole => {
    const priority: UserRole[] = ['master', 'admin', 'teacher', 'parent', 'student', 'guest'];
    for (const role of priority) {
      if (roles.includes(role)) return role;
    }
    return 'guest';
  };

  // Refresh profile data
  const refreshProfile = async () => {
    if (!state.user) return;
    
    const [profile, roles] = await Promise.all([
      fetchProfile(state.user.id),
      fetchRoles(state.user.id),
    ]);
    
    const primaryRole = getPrimaryRole(roles);
    const permissions = calculatePermissions(roles);
    
    setState(prev => ({
      ...prev,
      profile,
      roles,
      role: primaryRole,
      permissions,
    }));
  };

  // Initialize auth state
  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          // Keep loading until we have roles
          setState(prev => ({
            ...prev,
            user: session.user,
            session,
            isAuthenticated: true,
          }));
          
          // Fetch profile and roles
          const [profile, roles] = await Promise.all([
            fetchProfile(session.user.id),
            fetchRoles(session.user.id),
          ]);
          
          const primaryRole = getPrimaryRole(roles);
          const permissions = calculatePermissions(roles);
          
          // Check if onboarded from localStorage
          const onboardedKey = `kids-academy-onboarded-${session.user.id}`;
          const storedOnboarded = localStorage.getItem(onboardedKey) === 'true';
          
          // Master and admin roles are auto-onboarded (their onboarding is optional)
          const isAutoOnboarded = primaryRole === 'master' || primaryRole === 'admin';
          const isOnboarded = storedOnboarded || isAutoOnboarded;
          
          setState(prev => ({
            ...prev,
            profile,
            roles,
            role: primaryRole,
            permissions,
            isOnboarded,
            isLoading: false,
          }));
        } else {
          setState(prev => ({
            ...prev,
            user: null,
            session: null,
            profile: null,
            roles: [],
            role: 'guest',
            isAuthenticated: false,
            permissions: rolePermissions.guest,
            isOnboarded: false,
            isLoading: false,
          }));
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        setState(prev => ({
          ...prev,
          user: session.user,
          session,
          isAuthenticated: true,
        }));
        
        const [profile, roles] = await Promise.all([
          fetchProfile(session.user.id),
          fetchRoles(session.user.id),
        ]);
        
        const primaryRole = getPrimaryRole(roles);
        const permissions = calculatePermissions(roles);
        
        const onboardedKey = `kids-academy-onboarded-${session.user.id}`;
        const storedOnboarded = localStorage.getItem(onboardedKey) === 'true';
        
        // Master and admin roles are auto-onboarded (their onboarding is optional)
        const isAutoOnboarded = primaryRole === 'master' || primaryRole === 'admin';
        const isOnboarded = storedOnboarded || isAutoOnboarded;
        
        setState(prev => ({
          ...prev,
          profile,
          roles,
          role: primaryRole,
          permissions,
          isOnboarded,
          isLoading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
        }));
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, invitationToken?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectUrl,
        data: {
          full_name: fullName,
        },
      },
    });
    
    // After successful signup, call auto-assign-role edge function
    // Pass invitation token if present for automatic child linking
    if (!error && data.user) {
      try {
        await supabase.functions.invoke('auto-assign-role', {
          body: { 
            user_id: data.user.id, 
            email, 
            skip_child_linking: !invitationToken, // Only skip if no invitation
            invitation_token: invitationToken,
          },
        });
      } catch (roleError) {
        console.error('Error auto-assigning role:', roleError);
        // Don't fail signup if role assignment fails
      }
    }
    
    return { error, userId: data.user?.id };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setState(prev => ({
      ...prev,
      user: null,
      session: null,
      profile: null,
      role: 'guest',
      roles: [],
      isAuthenticated: false,
      isOnboarded: false,
      selectedChild: null,
      permissions: rolePermissions.guest,
    }));
  };

  const completeOnboarding = useCallback(() => {
    if (state.user) {
      const onboardedKey = `kids-academy-onboarded-${state.user.id}`;
      localStorage.setItem(onboardedKey, 'true');
    }
    setState(prev => ({ ...prev, isOnboarded: true }));
  }, [state.user]);

  const selectChild = useCallback((child: Student | null) => {
    setState(prev => ({ ...prev, selectedChild: child }));
  }, []);

  const selectBranch = useCallback((branch: Branch | null) => {
    setState(prev => ({ ...prev, selectedBranch: branch }));
  }, []);

  const hasPermission = useCallback((permission: Permission) => {
    return state.permissions.includes(permission);
  }, [state.permissions]);

  const hasAnyPermission = useCallback((permissions: Permission[]) => {
    return permissions.some(p => state.permissions.includes(p));
  }, [state.permissions]);

  const hasRole = useCallback((role: UserRole) => {
    return state.roles.includes(role);
  }, [state.roles]);

  const updateNotificationPreferences = useCallback((prefs: Partial<NotificationPreferences>) => {
    setState(prev => ({
      ...prev,
      notificationPreferences: { ...prev.notificationPreferences, ...prefs },
    }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        signUp,
        signIn,
        signOut,
        completeOnboarding,
        selectChild,
        selectBranch,
        hasPermission,
        hasAnyPermission,
        hasRole,
        updateNotificationPreferences,
        refreshProfile,
        children: [], // Will be fetched from DB when needed
        branches: [], // Will be fetched from DB when needed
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
