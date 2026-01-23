// Kids Academy Type Definitions

// User Roles
export type UserRole = 'guest' | 'parent' | 'student' | 'teacher' | 'admin' | 'master';

// Base User Interface
export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// Parent extends User
export interface Parent extends User {
  role: 'parent';
  children: Student[];
}

// Student extends User
export interface Student extends User {
  role: 'student';
  birthDate: Date;
  groupId: string;
  parentIds: string[];
}

// Teacher extends User
export interface Teacher extends User {
  role: 'teacher';
  specialization: string[];
  groupIds: string[];
  permissions: TeacherPermission[];
}

export type TeacherPermission = 
  | 'manage_homework'
  | 'manage_schedule'
  | 'manage_albums'
  | 'manage_news'
  | 'chat_parents';

// Branch / Location
export interface Branch {
  id: string;
  name: string;
  address: string;
  city?: string;
  phone: string;
  whatsapp?: string;
  email: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  workingHours: WorkingHours;
  isActive: boolean;
  features?: string[];
  description?: string;
}

export interface WorkingHours {
  monday: TimeRange | null;
  tuesday: TimeRange | null;
  wednesday: TimeRange | null;
  thursday: TimeRange | null;
  friday: TimeRange | null;
  saturday: TimeRange | null;
  sunday: TimeRange | null;
}

export interface TimeRange {
  start: string;
  end: string;
}

// Group
export interface Group {
  id: string;
  name: string;
  branchId: string;
  ageRange: {
    min: number;
    max: number;
  };
  teacherIds: string[];
  studentIds: string[];
  schedule: GroupSchedule[];
}

export interface GroupSchedule {
  dayOfWeek: number; // 0-6
  timeSlots: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  subject: string;
  teacherId: string;
  room?: string;
}

// Program
export interface Program {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription: string;
  ageRange: {
    min: number;
    max: number;
  };
  duration: string;
  price?: number;
  currency?: string;
  features: string[];
  image: string;
  color: AccentColor;
  isActive: boolean;
}

export type AccentColor = 'cyan' | 'yellow' | 'green' | 'pink' | 'purple';

// News / Article
export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  category: NewsCategory;
  tags: string[];
  publishedAt: Date;
  isPublished: boolean;
  isPinned: boolean;
  isUrgent?: boolean;
  viewCount: number;
}

export type NewsCategory = 'events' | 'achievements' | 'announcements' | 'tips';

// Album / Gallery
export interface Album {
  id: string;
  title: string;
  description?: string;
  coverImage: string;
  photos: Photo[];
  groupId?: string;
  eventDate: Date;
  createdBy: string;
  isPublic: boolean;
  isApproved: boolean;
  createdAt: Date;
}

export interface Photo {
  id: string;
  url: string;
  thumbnailUrl: string;
  caption?: string;
  order: number;
}

// Homework
export interface Homework {
  id: string;
  title: string;
  description: string;
  groupId: string;
  teacherId: string;
  dueDate: Date;
  attachments: Attachment[];
  status: HomeworkStatus;
  submissions: HomeworkSubmission[];
  createdAt: Date;
}

export type HomeworkStatus = 'draft' | 'published' | 'closed';

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  content?: string;
  attachments: Attachment[];
  submittedAt: Date;
  grade?: number;
  feedback?: string;
  gradedBy?: string;
  gradedAt?: Date;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'document' | 'video' | 'audio';
  size: number;
}

// Chat / Messaging
export interface ChatRoom {
  id: string;
  type: 'direct' | 'group';
  participants: ChatParticipant[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatParticipant {
  userId: string;
  name: string;
  avatar?: string;
  role: UserRole;
  isOnline: boolean;
  lastSeen?: Date;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  attachments?: Attachment[];
  isRead: boolean;
  createdAt: Date;
}

// Application / Enrollment
export interface Application {
  id: string;
  type: 'enrollment' | 'tour' | 'question';
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  childName: string;
  childAge?: number;
  childBirthDate?: Date;
  preferredBranchId?: string;
  preferredProgramId?: string;
  preferredDate?: Date;
  preferredTime?: string;
  message?: string;
  status: ApplicationStatus;
  createdAt: Date;
  processedBy?: string;
  processedAt?: Date;
  notes?: string;
}

export type ApplicationStatus = 'new' | 'contacted' | 'scheduled' | 'enrolled' | 'rejected';

// FAQ for AI Concierge
export interface FAQEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  isActive: boolean;
  order: number;
}

// Notification
export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
}

export type NotificationType = 
  | 'homework_new'
  | 'homework_graded'
  | 'message_new'
  | 'news_published'
  | 'album_new'
  | 'schedule_change'
  | 'announcement';

// Consent
export interface Consent {
  id: string;
  parentId: string;
  studentId: string;
  type: ConsentType;
  isGranted: boolean;
  grantedAt?: Date;
  revokedAt?: Date;
}

export type ConsentType = 
  | 'photo_public'
  | 'photo_social'
  | 'data_processing'
  | 'marketing';

// Audit Log
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

// Navigation
export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: string;
  badge?: number;
  children?: NavItem[];
}

// Calendar Event
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  type: 'lesson' | 'event' | 'holiday' | 'homework';
  color: AccentColor;
  groupId?: string;
  teacherId?: string;
  location?: string;
}

// Key Direction
export interface KeyDirection {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: AccentColor;
  ageRange: string;
  features: string[];
}
