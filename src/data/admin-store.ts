// Admin Panel Data Store
import { UserRole, Branch, WorkingHours } from '@/types';

// ============ Types ============

export interface AdminUser {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  linkedChildren?: string[]; // For parents
  linkedParents?: string[]; // For students
  groupIds?: string[]; // For students/teachers
  branchId?: string;
  inviteCode?: string;
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface AdminGroup {
  id: string;
  name: string;
  branchId: string;
  ageRange: { min: number; max: number };
  teacherIds: string[];
  studentIds: string[];
  schedule?: string;
  maxCapacity: number;
  isActive: boolean;
  createdAt: Date;
}

export interface AdminBranch extends Omit<Branch, 'coordinates'> {
  headTeacherId?: string;
  groupCount: number;
  studentCount: number;
  createdAt: Date;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  coverImage?: string;
  targeting: NewsTargeting;
  targetIds: string[]; // branch/group IDs
  isPinned: boolean;
  isUrgent: boolean;
  isPublished: boolean;
  authorId: string;
  authorName: string;
  publishedAt?: Date;
  createdAt: Date;
  viewCount: number;
}

export type NewsTargeting = 'public' | 'internal' | 'branch' | 'group';

export interface NotificationDraft {
  id: string;
  title: string;
  body: string;
  targeting: NotificationTargeting;
  targetIds: string[];
  scheduledAt?: Date;
  status: 'draft' | 'scheduled' | 'sent';
  createdBy: string;
  createdAt: Date;
  sentAt?: Date;
  recipientCount?: number;
}

export type NotificationTargeting = 'all' | 'parents' | 'teachers' | 'branch' | 'group';

export interface ScheduleImport {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdBy: string;
  createdAt: Date;
  processedAt?: Date;
  errorMessage?: string;
  recordsImported?: number;
}

export interface ScheduleEntry {
  id: string;
  groupId: string;
  groupName: string;
  dayOfWeek: number; // 0-6
  startTime: string;
  endTime: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  room?: string;
  isRecurring: boolean;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: AuditAction;
  entityType: string;
  entityId: string;
  entityName?: string;
  details?: string;
  ipAddress?: string;
  createdAt: Date;
}

export type AuditAction = 
  | 'view_child_data'
  | 'role_change'
  | 'user_create'
  | 'user_delete'
  | 'user_update'
  | 'media_approve'
  | 'media_hide'
  | 'consent_update'
  | 'group_assign'
  | 'login'
  | 'news_publish'
  | 'notification_send';

export const auditActionLabels: Record<AuditAction, string> = {
  view_child_data: 'Просмотр данных ребёнка',
  role_change: 'Изменение роли',
  user_create: 'Создание пользователя',
  user_delete: 'Удаление пользователя',
  user_update: 'Обновление пользователя',
  media_approve: 'Одобрение медиа',
  media_hide: 'Скрытие медиа',
  consent_update: 'Изменение согласия',
  group_assign: 'Назначение в группу',
  login: 'Вход в систему',
  news_publish: 'Публикация новости',
  notification_send: 'Отправка уведомления',
};

export const roleLabels: Record<UserRole, string> = {
  guest: 'Гость',
  parent: 'Родитель',
  student: 'Ученик',
  teacher: 'Преподаватель',
  admin: 'Администратор',
  master: 'Мастер',
};

export const targetingLabels: Record<NewsTargeting, string> = {
  public: 'Публичная',
  internal: 'Внутренняя',
  branch: 'Филиал',
  group: 'Группа',
};

export const notificationTargetingLabels: Record<NotificationTargeting, string> = {
  all: 'Все пользователи',
  parents: 'Все родители',
  teachers: 'Все преподаватели',
  branch: 'Филиал',
  group: 'Группа',
};

// ============ Mock Data ============

const defaultWorkingHours: WorkingHours = {
  monday: { start: '09:00', end: '20:00' },
  tuesday: { start: '09:00', end: '20:00' },
  wednesday: { start: '09:00', end: '20:00' },
  thursday: { start: '09:00', end: '20:00' },
  friday: { start: '09:00', end: '20:00' },
  saturday: { start: '10:00', end: '18:00' },
  sunday: null,
};

const initialBranches: AdminBranch[] = [
  {
    id: 'branch-1',
    name: 'Kids Academy Центральный',
    address: 'ул. Ленина, 25',
    city: 'Сочи',
    phone: '+7 (862) 123-45-67',
    whatsapp: '+7 (862) 123-45-67',
    email: 'central@kidsacademy.ru',
    workingHours: defaultWorkingHours,
    isActive: true,
    features: ['Бассейн', 'Спортзал', 'Творческая студия'],
    description: 'Главный филиал с полным спектром программ',
    headTeacherId: 'user-teacher-1',
    groupCount: 8,
    studentCount: 96,
    createdAt: new Date('2023-01-15'),
  },
  {
    id: 'branch-2',
    name: 'Kids Academy Адлер',
    address: 'ул. Кирова, 42',
    city: 'Адлер',
    phone: '+7 (862) 234-56-78',
    email: 'adler@kidsacademy.ru',
    workingHours: defaultWorkingHours,
    isActive: true,
    features: ['Игровая площадка', 'Музыкальный класс'],
    headTeacherId: 'user-teacher-2',
    groupCount: 5,
    studentCount: 60,
    createdAt: new Date('2023-06-01'),
  },
  {
    id: 'branch-3',
    name: 'Kids Academy Хоста',
    address: 'ул. Платановая, 8',
    city: 'Хоста',
    phone: '+7 (862) 345-67-89',
    email: 'khosta@kidsacademy.ru',
    workingHours: { ...defaultWorkingHours, saturday: { start: '10:00', end: '16:00' } },
    isActive: false,
    features: ['Открытая площадка'],
    groupCount: 3,
    studentCount: 28,
    createdAt: new Date('2024-01-10'),
  },
];

const initialGroups: AdminGroup[] = [
  {
    id: 'group-1',
    name: 'Звёздочки',
    branchId: 'branch-1',
    ageRange: { min: 3, max: 4 },
    teacherIds: ['user-teacher-1'],
    studentIds: ['user-student-1', 'user-student-2', 'user-student-3'],
    maxCapacity: 12,
    isActive: true,
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'group-2',
    name: 'Солнышки',
    branchId: 'branch-1',
    ageRange: { min: 4, max: 5 },
    teacherIds: ['user-teacher-1', 'user-teacher-3'],
    studentIds: ['user-student-4', 'user-student-5'],
    maxCapacity: 12,
    isActive: true,
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'group-3',
    name: 'Радуга',
    branchId: 'branch-1',
    ageRange: { min: 5, max: 6 },
    teacherIds: ['user-teacher-2'],
    studentIds: ['user-student-6', 'user-student-7', 'user-student-8'],
    maxCapacity: 15,
    isActive: true,
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'group-4',
    name: 'Капельки',
    branchId: 'branch-2',
    ageRange: { min: 3, max: 4 },
    teacherIds: ['user-teacher-4'],
    studentIds: ['user-student-9', 'user-student-10'],
    maxCapacity: 10,
    isActive: true,
    createdAt: new Date('2023-09-15'),
  },
  {
    id: 'group-5',
    name: 'Непоседы',
    branchId: 'branch-2',
    ageRange: { min: 6, max: 7 },
    teacherIds: ['user-teacher-4', 'user-teacher-5'],
    studentIds: ['user-student-11', 'user-student-12'],
    maxCapacity: 12,
    isActive: true,
    createdAt: new Date('2024-01-10'),
  },
];

const initialUsers: AdminUser[] = [
  // Admins
  {
    id: 'user-admin-1',
    email: 'admin@kidsacademy.ru',
    phone: '+7 (862) 100-00-01',
    firstName: 'Анна',
    lastName: 'Директорова',
    role: 'admin',
    isActive: true,
    createdAt: new Date('2023-01-01'),
    lastLoginAt: new Date('2025-01-19'),
  },
  // Teachers
  {
    id: 'user-teacher-1',
    email: 'teacher1@kidsacademy.ru',
    phone: '+7 (862) 200-00-01',
    firstName: 'Мария',
    lastName: 'Воспитателева',
    role: 'teacher',
    isActive: true,
    branchId: 'branch-1',
    groupIds: ['group-1', 'group-2'],
    createdAt: new Date('2023-02-01'),
    lastLoginAt: new Date('2025-01-18'),
  },
  {
    id: 'user-teacher-2',
    email: 'teacher2@kidsacademy.ru',
    phone: '+7 (862) 200-00-02',
    firstName: 'Елена',
    lastName: 'Педагогова',
    role: 'teacher',
    isActive: true,
    branchId: 'branch-1',
    groupIds: ['group-3'],
    createdAt: new Date('2023-03-15'),
    lastLoginAt: new Date('2025-01-17'),
  },
  {
    id: 'user-teacher-3',
    email: 'teacher3@kidsacademy.ru',
    firstName: 'Ольга',
    lastName: 'Музыкальная',
    role: 'teacher',
    isActive: true,
    branchId: 'branch-1',
    groupIds: ['group-2'],
    createdAt: new Date('2023-05-01'),
  },
  {
    id: 'user-teacher-4',
    email: 'teacher4@kidsacademy.ru',
    firstName: 'Ирина',
    lastName: 'Добрая',
    role: 'teacher',
    isActive: true,
    branchId: 'branch-2',
    groupIds: ['group-4', 'group-5'],
    createdAt: new Date('2023-06-10'),
    lastLoginAt: new Date('2025-01-19'),
  },
  {
    id: 'user-teacher-5',
    email: 'teacher5@kidsacademy.ru',
    firstName: 'Наталья',
    lastName: 'Спортивная',
    role: 'teacher',
    isActive: false,
    branchId: 'branch-2',
    groupIds: ['group-5'],
    createdAt: new Date('2024-01-15'),
  },
  // Parents
  {
    id: 'user-parent-1',
    email: 'parent1@mail.ru',
    phone: '+7 (918) 111-11-11',
    firstName: 'Иван',
    lastName: 'Петров',
    role: 'parent',
    isActive: true,
    linkedChildren: ['user-student-1', 'user-student-2'],
    inviteCode: 'PETR2024',
    createdAt: new Date('2023-09-01'),
    lastLoginAt: new Date('2025-01-19'),
  },
  {
    id: 'user-parent-2',
    email: 'parent2@mail.ru',
    phone: '+7 (918) 222-22-22',
    firstName: 'Светлана',
    lastName: 'Сидорова',
    role: 'parent',
    isActive: true,
    linkedChildren: ['user-student-3'],
    inviteCode: 'SIDO2024',
    createdAt: new Date('2023-09-05'),
    lastLoginAt: new Date('2025-01-18'),
  },
  {
    id: 'user-parent-3',
    email: 'parent3@mail.ru',
    firstName: 'Дмитрий',
    lastName: 'Козлов',
    role: 'parent',
    isActive: true,
    linkedChildren: ['user-student-4'],
    createdAt: new Date('2023-10-01'),
  },
  // Students
  {
    id: 'user-student-1',
    email: '',
    firstName: 'Алексей',
    lastName: 'Петров',
    role: 'student',
    isActive: true,
    linkedParents: ['user-parent-1'],
    groupIds: ['group-1'],
    branchId: 'branch-1',
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'user-student-2',
    email: '',
    firstName: 'Анна',
    lastName: 'Петрова',
    role: 'student',
    isActive: true,
    linkedParents: ['user-parent-1'],
    groupIds: ['group-1'],
    branchId: 'branch-1',
    createdAt: new Date('2023-09-01'),
  },
  {
    id: 'user-student-3',
    email: '',
    firstName: 'Максим',
    lastName: 'Сидоров',
    role: 'student',
    isActive: true,
    linkedParents: ['user-parent-2'],
    groupIds: ['group-1'],
    branchId: 'branch-1',
    createdAt: new Date('2023-09-05'),
  },
  {
    id: 'user-student-4',
    email: '',
    firstName: 'София',
    lastName: 'Козлова',
    role: 'student',
    isActive: true,
    linkedParents: ['user-parent-3'],
    groupIds: ['group-2'],
    branchId: 'branch-1',
    createdAt: new Date('2023-10-01'),
  },
];

const initialNews: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Открытие нового сезона 2025',
    content: 'Дорогие родители! Мы рады сообщить об открытии нового учебного сезона. Подготовили много интересных программ и мероприятий для ваших детей.',
    excerpt: 'Новый сезон начинается с новыми программами',
    targeting: 'public',
    targetIds: [],
    isPinned: true,
    isUrgent: false,
    isPublished: true,
    authorId: 'user-admin-1',
    authorName: 'Анна Директорова',
    publishedAt: new Date('2025-01-15'),
    createdAt: new Date('2025-01-14'),
    viewCount: 245,
  },
  {
    id: 'news-2',
    title: 'Родительское собрание',
    content: 'Приглашаем всех родителей на собрание, которое состоится 25 января в 18:00. Будем обсуждать план мероприятий на февраль.',
    excerpt: 'Собрание 25 января в 18:00',
    targeting: 'internal',
    targetIds: [],
    isPinned: false,
    isUrgent: true,
    isPublished: true,
    authorId: 'user-admin-1',
    authorName: 'Анна Директорова',
    publishedAt: new Date('2025-01-18'),
    createdAt: new Date('2025-01-18'),
    viewCount: 89,
  },
  {
    id: 'news-3',
    title: 'Утренник в группе "Звёздочки"',
    content: 'Напоминаем о предстоящем утреннике. Просим подготовить костюмы для детей.',
    excerpt: 'Подготовка к утреннику',
    targeting: 'group',
    targetIds: ['group-1'],
    isPinned: false,
    isUrgent: false,
    isPublished: true,
    authorId: 'user-teacher-1',
    authorName: 'Мария Воспитателева',
    publishedAt: new Date('2025-01-17'),
    createdAt: new Date('2025-01-16'),
    viewCount: 12,
  },
];

const initialNotificationDrafts: NotificationDraft[] = [
  {
    id: 'notif-1',
    title: 'Напоминание о занятиях',
    body: 'Уважаемые родители, напоминаем что завтра занятия начинаются на час раньше.',
    targeting: 'all',
    targetIds: [],
    status: 'draft',
    createdBy: 'user-admin-1',
    createdAt: new Date('2025-01-19'),
  },
  {
    id: 'notif-2',
    title: 'Каникулы',
    body: 'Информируем о предстоящих каникулах с 1 по 8 февраля.',
    targeting: 'parents',
    targetIds: [],
    scheduledAt: new Date('2025-01-25'),
    status: 'scheduled',
    createdBy: 'user-admin-1',
    createdAt: new Date('2025-01-18'),
  },
];

const initialScheduleEntries: ScheduleEntry[] = [
  {
    id: 'sched-1',
    groupId: 'group-1',
    groupName: 'Звёздочки',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '09:45',
    subject: 'Развивающие игры',
    teacherId: 'user-teacher-1',
    teacherName: 'Мария Воспитателева',
    room: 'Комната 1',
    isRecurring: true,
  },
  {
    id: 'sched-2',
    groupId: 'group-1',
    groupName: 'Звёздочки',
    dayOfWeek: 1,
    startTime: '10:00',
    endTime: '10:45',
    subject: 'Музыка',
    teacherId: 'user-teacher-3',
    teacherName: 'Ольга Музыкальная',
    room: 'Музыкальный зал',
    isRecurring: true,
  },
  {
    id: 'sched-3',
    groupId: 'group-2',
    groupName: 'Солнышки',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '09:45',
    subject: 'Творчество',
    teacherId: 'user-teacher-1',
    teacherName: 'Мария Воспитателева',
    room: 'Творческая студия',
    isRecurring: true,
  },
  {
    id: 'sched-4',
    groupId: 'group-3',
    groupName: 'Радуга',
    dayOfWeek: 2,
    startTime: '09:00',
    endTime: '10:00',
    subject: 'Подготовка к школе',
    teacherId: 'user-teacher-2',
    teacherName: 'Елена Педагогова',
    room: 'Комната 3',
    isRecurring: true,
  },
];

const initialAuditLog: AuditLogEntry[] = [
  {
    id: 'audit-1',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'login',
    entityType: 'session',
    entityId: 'session-123',
    createdAt: new Date('2025-01-19T09:00:00'),
  },
  {
    id: 'audit-2',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'role_change',
    entityType: 'user',
    entityId: 'user-teacher-5',
    entityName: 'Наталья Спортивная',
    details: 'Роль изменена: guest → teacher',
    createdAt: new Date('2025-01-18T14:30:00'),
  },
  {
    id: 'audit-3',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'media_approve',
    entityType: 'album',
    entityId: 'album-1',
    entityName: 'Новогодний утренник',
    createdAt: new Date('2025-01-17T16:45:00'),
  },
  {
    id: 'audit-4',
    userId: 'user-teacher-1',
    userName: 'Мария Воспитателева',
    userRole: 'teacher',
    action: 'view_child_data',
    entityType: 'student',
    entityId: 'user-student-1',
    entityName: 'Алексей Петров',
    details: 'Просмотр профиля и оценок',
    createdAt: new Date('2025-01-17T10:15:00'),
  },
  {
    id: 'audit-5',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'consent_update',
    entityType: 'consent',
    entityId: 'consent-456',
    entityName: 'Алексей Петров',
    details: 'Согласие на фото: отключено',
    createdAt: new Date('2025-01-16T11:00:00'),
  },
  {
    id: 'audit-6',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'user_create',
    entityType: 'user',
    entityId: 'user-parent-3',
    entityName: 'Дмитрий Козлов',
    details: 'Создан аккаунт родителя',
    createdAt: new Date('2025-01-15T09:30:00'),
  },
  {
    id: 'audit-7',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'news_publish',
    entityType: 'news',
    entityId: 'news-1',
    entityName: 'Открытие нового сезона 2025',
    createdAt: new Date('2025-01-15T08:00:00'),
  },
  {
    id: 'audit-8',
    userId: 'user-admin-1',
    userName: 'Анна Директорова',
    userRole: 'admin',
    action: 'group_assign',
    entityType: 'group',
    entityId: 'group-1',
    entityName: 'Звёздочки',
    details: 'Добавлен преподаватель: Мария Воспитателева',
    createdAt: new Date('2025-01-14T15:20:00'),
  },
];

// ============ Storage ============

const STORAGE_KEYS = {
  users: 'admin_users',
  branches: 'admin_branches',
  groups: 'admin_groups',
  news: 'admin_news',
  notifications: 'admin_notifications',
  schedule: 'admin_schedule',
  auditLog: 'admin_audit_log',
};

function loadFromStorage<T>(key: string, initial: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((item: Record<string, unknown>) => ({
        ...item,
        createdAt: item.createdAt ? new Date(item.createdAt as string) : undefined,
        lastLoginAt: item.lastLoginAt ? new Date(item.lastLoginAt as string) : undefined,
        publishedAt: item.publishedAt ? new Date(item.publishedAt as string) : undefined,
        scheduledAt: item.scheduledAt ? new Date(item.scheduledAt as string) : undefined,
        sentAt: item.sentAt ? new Date(item.sentAt as string) : undefined,
        processedAt: item.processedAt ? new Date(item.processedAt as string) : undefined,
      }));
    }
  } catch (e) {
    console.error('Failed to load from storage:', e);
  }
  return initial;
}

function saveToStorage<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to storage:', e);
  }
}

// ============ State ============

let users = loadFromStorage<AdminUser>(STORAGE_KEYS.users, initialUsers);
let branches = loadFromStorage<AdminBranch>(STORAGE_KEYS.branches, initialBranches);
let groups = loadFromStorage<AdminGroup>(STORAGE_KEYS.groups, initialGroups);
let news = loadFromStorage<NewsItem>(STORAGE_KEYS.news, initialNews);
let notifications = loadFromStorage<NotificationDraft>(STORAGE_KEYS.notifications, initialNotificationDrafts);
let scheduleEntries = loadFromStorage<ScheduleEntry>(STORAGE_KEYS.schedule, initialScheduleEntries);
let auditLog = loadFromStorage<AuditLogEntry>(STORAGE_KEYS.auditLog, initialAuditLog);

// ============ Helpers ============

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// ============ User Store ============

export const userStore = {
  getAll: () => users,
  
  getByRole: (role: UserRole) => users.filter(u => u.role === role),
  
  getById: (id: string) => users.find(u => u.id === id),
  
  create: (user: Omit<AdminUser, 'id' | 'createdAt' | 'inviteCode'>): AdminUser => {
    const newUser: AdminUser = {
      ...user,
      id: `user-${generateId()}`,
      inviteCode: user.role === 'parent' ? generateInviteCode() : undefined,
      createdAt: new Date(),
    };
    users = [...users, newUser];
    saveToStorage(STORAGE_KEYS.users, users);
    addAuditEntry('user_create', 'user', newUser.id, `${newUser.firstName} ${newUser.lastName}`);
    return newUser;
  },
  
  update: (id: string, updates: Partial<AdminUser>): AdminUser | null => {
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    const oldUser = users[index];
    const updated = { ...oldUser, ...updates };
    users = [...users.slice(0, index), updated, ...users.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.users, users);
    
    if (updates.role && updates.role !== oldUser.role) {
      addAuditEntry('role_change', 'user', id, `${updated.firstName} ${updated.lastName}`, 
        `Роль изменена: ${roleLabels[oldUser.role]} → ${roleLabels[updates.role]}`);
    } else {
      addAuditEntry('user_update', 'user', id, `${updated.firstName} ${updated.lastName}`);
    }
    
    return updated;
  },
  
  delete: (id: string): boolean => {
    const user = users.find(u => u.id === id);
    if (!user) return false;
    
    users = users.filter(u => u.id !== id);
    saveToStorage(STORAGE_KEYS.users, users);
    addAuditEntry('user_delete', 'user', id, `${user.firstName} ${user.lastName}`);
    return true;
  },
  
  linkParentChild: (parentId: string, childId: string): boolean => {
    const parentIndex = users.findIndex(u => u.id === parentId);
    const childIndex = users.findIndex(u => u.id === childId);
    if (parentIndex === -1 || childIndex === -1) return false;
    
    const parent = users[parentIndex];
    const child = users[childIndex];
    
    const updatedParent = {
      ...parent,
      linkedChildren: [...(parent.linkedChildren || []), childId],
    };
    const updatedChild = {
      ...child,
      linkedParents: [...(child.linkedParents || []), parentId],
    };
    
    users = [
      ...users.slice(0, parentIndex),
      updatedParent,
      ...users.slice(parentIndex + 1),
    ];
    const newChildIndex = users.findIndex(u => u.id === childId);
    users = [
      ...users.slice(0, newChildIndex),
      updatedChild,
      ...users.slice(newChildIndex + 1),
    ];
    
    saveToStorage(STORAGE_KEYS.users, users);
    return true;
  },
  
  getTeachers: () => users.filter(u => u.role === 'teacher'),
  getParents: () => users.filter(u => u.role === 'parent'),
  getStudents: () => users.filter(u => u.role === 'student'),
};

// ============ Branch Store ============

export const branchStore = {
  getAll: () => branches,
  
  getById: (id: string) => branches.find(b => b.id === id),
  
  create: (branch: Omit<AdminBranch, 'id' | 'createdAt' | 'groupCount' | 'studentCount'>): AdminBranch => {
    const newBranch: AdminBranch = {
      ...branch,
      id: `branch-${generateId()}`,
      groupCount: 0,
      studentCount: 0,
      createdAt: new Date(),
    };
    branches = [...branches, newBranch];
    saveToStorage(STORAGE_KEYS.branches, branches);
    return newBranch;
  },
  
  update: (id: string, updates: Partial<AdminBranch>): AdminBranch | null => {
    const index = branches.findIndex(b => b.id === id);
    if (index === -1) return null;
    
    const updated = { ...branches[index], ...updates };
    branches = [...branches.slice(0, index), updated, ...branches.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.branches, branches);
    return updated;
  },
  
  delete: (id: string): boolean => {
    branches = branches.filter(b => b.id !== id);
    saveToStorage(STORAGE_KEYS.branches, branches);
    return true;
  },
};

// ============ Group Store ============

export const groupStore = {
  getAll: () => groups,
  
  getById: (id: string) => groups.find(g => g.id === id),
  
  getByBranch: (branchId: string) => groups.filter(g => g.branchId === branchId),
  
  create: (group: Omit<AdminGroup, 'id' | 'createdAt'>): AdminGroup => {
    const newGroup: AdminGroup = {
      ...group,
      id: `group-${generateId()}`,
      createdAt: new Date(),
    };
    groups = [...groups, newGroup];
    saveToStorage(STORAGE_KEYS.groups, groups);
    return newGroup;
  },
  
  update: (id: string, updates: Partial<AdminGroup>): AdminGroup | null => {
    const index = groups.findIndex(g => g.id === id);
    if (index === -1) return null;
    
    const updated = { ...groups[index], ...updates };
    groups = [...groups.slice(0, index), updated, ...groups.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.groups, groups);
    return updated;
  },
  
  delete: (id: string): boolean => {
    groups = groups.filter(g => g.id !== id);
    saveToStorage(STORAGE_KEYS.groups, groups);
    return true;
  },
  
  assignTeacher: (groupId: string, teacherId: string): boolean => {
    const index = groups.findIndex(g => g.id === groupId);
    if (index === -1) return false;
    
    const group = groups[index];
    if (group.teacherIds.includes(teacherId)) return true;
    
    const updated = { ...group, teacherIds: [...group.teacherIds, teacherId] };
    groups = [...groups.slice(0, index), updated, ...groups.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.groups, groups);
    
    const teacher = users.find(u => u.id === teacherId);
    addAuditEntry('group_assign', 'group', groupId, group.name, 
      `Добавлен преподаватель: ${teacher?.firstName} ${teacher?.lastName}`);
    return true;
  },
  
  removeTeacher: (groupId: string, teacherId: string): boolean => {
    const index = groups.findIndex(g => g.id === groupId);
    if (index === -1) return false;
    
    const group = groups[index];
    const updated = { ...group, teacherIds: group.teacherIds.filter(id => id !== teacherId) };
    groups = [...groups.slice(0, index), updated, ...groups.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.groups, groups);
    return true;
  },
};

// ============ News Store ============

export const newsStore = {
  getAll: () => news,
  
  getById: (id: string) => news.find(n => n.id === id),
  
  getPublished: () => news.filter(n => n.isPublished),
  
  create: (item: Omit<NewsItem, 'id' | 'createdAt' | 'viewCount'>): NewsItem => {
    const newItem: NewsItem = {
      ...item,
      id: `news-${generateId()}`,
      createdAt: new Date(),
      viewCount: 0,
    };
    news = [...news, newItem];
    saveToStorage(STORAGE_KEYS.news, news);
    return newItem;
  },
  
  update: (id: string, updates: Partial<NewsItem>): NewsItem | null => {
    const index = news.findIndex(n => n.id === id);
    if (index === -1) return null;
    
    const updated = { ...news[index], ...updates };
    news = [...news.slice(0, index), updated, ...news.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.news, news);
    
    if (updates.isPublished && !news[index].isPublished) {
      addAuditEntry('news_publish', 'news', id, updated.title);
    }
    
    return updated;
  },
  
  delete: (id: string): boolean => {
    news = news.filter(n => n.id !== id);
    saveToStorage(STORAGE_KEYS.news, news);
    return true;
  },
};

// ============ Notification Store ============

export const notificationStore = {
  getAll: () => notifications,
  
  getById: (id: string) => notifications.find(n => n.id === id),
  
  create: (draft: Omit<NotificationDraft, 'id' | 'createdAt'>): NotificationDraft => {
    const newDraft: NotificationDraft = {
      ...draft,
      id: `notif-${generateId()}`,
      createdAt: new Date(),
    };
    notifications = [...notifications, newDraft];
    saveToStorage(STORAGE_KEYS.notifications, notifications);
    return newDraft;
  },
  
  update: (id: string, updates: Partial<NotificationDraft>): NotificationDraft | null => {
    const index = notifications.findIndex(n => n.id === id);
    if (index === -1) return null;
    
    const updated = { ...notifications[index], ...updates };
    notifications = [...notifications.slice(0, index), updated, ...notifications.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.notifications, notifications);
    return updated;
  },
  
  delete: (id: string): boolean => {
    notifications = notifications.filter(n => n.id !== id);
    saveToStorage(STORAGE_KEYS.notifications, notifications);
    return true;
  },
  
  send: (id: string): NotificationDraft | null => {
    const draft = notifications.find(n => n.id === id);
    if (!draft) return null;
    
    const updated = notificationStore.update(id, {
      status: 'sent',
      sentAt: new Date(),
      recipientCount: Math.floor(Math.random() * 100) + 20, // Mock count
    });
    
    if (updated) {
      addAuditEntry('notification_send', 'notification', id, updated.title);
    }
    
    return updated;
  },
};

// ============ Schedule Store ============

export const scheduleStore = {
  getAll: () => scheduleEntries,
  
  getByGroup: (groupId: string) => scheduleEntries.filter(s => s.groupId === groupId),
  
  getByDay: (dayOfWeek: number) => scheduleEntries.filter(s => s.dayOfWeek === dayOfWeek),
  
  create: (entry: Omit<ScheduleEntry, 'id'>): ScheduleEntry => {
    const newEntry: ScheduleEntry = {
      ...entry,
      id: `sched-${generateId()}`,
    };
    scheduleEntries = [...scheduleEntries, newEntry];
    saveToStorage(STORAGE_KEYS.schedule, scheduleEntries);
    return newEntry;
  },
  
  update: (id: string, updates: Partial<ScheduleEntry>): ScheduleEntry | null => {
    const index = scheduleEntries.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    const updated = { ...scheduleEntries[index], ...updates };
    scheduleEntries = [...scheduleEntries.slice(0, index), updated, ...scheduleEntries.slice(index + 1)];
    saveToStorage(STORAGE_KEYS.schedule, scheduleEntries);
    return updated;
  },
  
  delete: (id: string): boolean => {
    scheduleEntries = scheduleEntries.filter(s => s.id !== id);
    saveToStorage(STORAGE_KEYS.schedule, scheduleEntries);
    return true;
  },
};

// ============ Audit Log Store ============

function addAuditEntry(
  action: AuditAction,
  entityType: string,
  entityId: string,
  entityName?: string,
  details?: string
): void {
  const entry: AuditLogEntry = {
    id: `audit-${generateId()}`,
    userId: 'user-admin-1', // In real app, get from auth context
    userName: 'Анна Директорова',
    userRole: 'admin',
    action,
    entityType,
    entityId,
    entityName,
    details,
    createdAt: new Date(),
  };
  auditLog = [entry, ...auditLog];
  saveToStorage(STORAGE_KEYS.auditLog, auditLog);
}

export const auditStore = {
  getAll: () => auditLog,
  
  getByUser: (userId: string) => auditLog.filter(a => a.userId === userId),
  
  getByAction: (action: AuditAction) => auditLog.filter(a => a.action === action),
  
  getByEntity: (entityType: string, entityId: string) => 
    auditLog.filter(a => a.entityType === entityType && a.entityId === entityId),
  
  getRecent: (limit: number = 50) => auditLog.slice(0, limit),
  
  add: addAuditEntry,
};

// ============ Stats ============

export const adminStats = {
  getTotalUsers: () => users.length,
  getActiveUsers: () => users.filter(u => u.isActive).length,
  getTotalStudents: () => users.filter(u => u.role === 'student').length,
  getTotalTeachers: () => users.filter(u => u.role === 'teacher').length,
  getTotalParents: () => users.filter(u => u.role === 'parent').length,
  getTotalBranches: () => branches.length,
  getActiveBranches: () => branches.filter(b => b.isActive).length,
  getTotalGroups: () => groups.length,
  getActiveGroups: () => groups.filter(g => g.isActive).length,
  getPublishedNews: () => news.filter(n => n.isPublished).length,
  getPendingNotifications: () => notifications.filter(n => n.status === 'draft').length,
};
