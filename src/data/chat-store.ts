import type { ChatRoom, ChatMessage, Attachment, UserRole } from '@/types';

// Extended thread types
export type ThreadType = 'direct' | 'admin_support' | 'class_announcement';

export interface ExtendedChatRoom extends Omit<ChatRoom, 'type'> {
  type: ThreadType;
  name: string;
  description?: string;
  avatar?: string;
  isOnline?: boolean;
  lastSeen?: Date;
  // For class announcements
  groupId?: string;
  canWrite?: boolean;
  // For moderation
  isMuted?: boolean;
  isBlocked?: boolean;
  // Quiet hours
  quietHoursEnabled?: boolean;
  quietHoursStart?: string; // "22:00"
  quietHoursEnd?: string; // "08:00"
}

export interface ExtendedChatMessage extends ChatMessage {
  senderName: string;
  senderAvatar?: string;
  senderRole: UserRole;
  replyTo?: string;
  isSystemMessage?: boolean;
  quickActionType?: QuickActionType;
  status?: 'sent' | 'delivered' | 'read';
}

export type QuickActionType = 
  | 'meeting_request'
  | 'homework_question'
  | 'absence_report'
  | 'schedule_question';

// Quick action labels
export const quickActionLabels: Record<QuickActionType, { label: string; icon: string; template: string }> = {
  meeting_request: {
    label: 'Запросить встречу',
    icon: 'Calendar',
    template: 'Здравствуйте! Хотел(а) бы договориться о встрече для обсуждения успехов ребёнка.',
  },
  homework_question: {
    label: 'Вопрос по ДЗ',
    icon: 'BookOpen',
    template: 'Здравствуйте! У нас возник вопрос по домашнему заданию:',
  },
  absence_report: {
    label: 'Сообщить об отсутствии',
    icon: 'UserMinus',
    template: 'Здравствуйте! Хочу сообщить, что ребёнок не сможет присутствовать на занятиях',
  },
  schedule_question: {
    label: 'Вопрос по расписанию',
    icon: 'Clock',
    template: 'Здравствуйте! У меня вопрос по расписанию занятий:',
  },
};

// Thread type labels
export const threadTypeLabels: Record<ThreadType, { label: string; color: string }> = {
  direct: { label: 'Личный чат', color: 'cyan' },
  admin_support: { label: 'Администрация', color: 'purple' },
  class_announcement: { label: 'Объявления группы', color: 'pink' },
};

// Storage keys
const CHAT_ROOMS_KEY = 'kids_academy_chat_rooms';
const CHAT_MESSAGES_KEY = 'kids_academy_chat_messages';

// Mock initial data
const initialChatRooms: ExtendedChatRoom[] = [
  {
    id: 'room-1',
    type: 'direct',
    name: 'Елена Петрова',
    description: 'Английский язык',
    participants: [
      { userId: 'parent-1', name: 'Анна Иванова', role: 'parent', isOnline: true },
      { userId: 'teacher-1', name: 'Елена Петрова', avatar: undefined, role: 'teacher', isOnline: true },
    ],
    isOnline: true,
    unreadCount: 2,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    id: 'room-2',
    type: 'direct',
    name: 'Ирина Сидорова',
    description: 'Подготовка к школе',
    participants: [
      { userId: 'parent-1', name: 'Анна Иванова', role: 'parent', isOnline: true },
      { userId: 'teacher-2', name: 'Ирина Сидорова', role: 'teacher', isOnline: false, lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    ],
    isOnline: false,
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000),
    unreadCount: 0,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    id: 'room-admin',
    type: 'admin_support',
    name: 'Администрация',
    description: 'Поддержка и вопросы',
    participants: [
      { userId: 'parent-1', name: 'Анна Иванова', role: 'parent', isOnline: true },
      { userId: 'admin-1', name: 'Администрация Kids Academy', role: 'admin', isOnline: true },
    ],
    isOnline: true,
    unreadCount: 1,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 'room-announce-1',
    type: 'class_announcement',
    name: 'Объявления: Умники',
    description: 'Группа "Умники" (5-6 лет)',
    groupId: 'group-3',
    canWrite: false, // Parents can't write
    participants: [
      { userId: 'parent-1', name: 'Анна Иванова', role: 'parent', isOnline: true },
    ],
    unreadCount: 0,
    createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
];

const initialMessages: ExtendedChatMessage[] = [
  // Room 1 messages
  {
    id: 'msg-1-1',
    roomId: 'room-1',
    senderId: 'teacher-1',
    senderName: 'Елена Петрова',
    senderRole: 'teacher',
    content: 'Здравствуйте, Анна! Хотела поделиться успехами Маши на уроке английского. Она отлично справилась с заданием по временам!',
    isRead: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    status: 'read',
  },
  {
    id: 'msg-1-2',
    roomId: 'room-1',
    senderId: 'parent-1',
    senderName: 'Анна Иванова',
    senderRole: 'parent',
    content: 'Спасибо большое за обратную связь! Мы очень рады. Дома тоже стараемся практиковать английский.',
    isRead: true,
    createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
    status: 'read',
  },
  {
    id: 'msg-1-3',
    roomId: 'room-1',
    senderId: 'teacher-1',
    senderName: 'Елена Петрова',
    senderRole: 'teacher',
    content: 'Это замечательно! Кстати, напоминаю, что на следующей неделе будет небольшой тест по Unit 3.',
    isRead: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    status: 'delivered',
  },
  {
    id: 'msg-1-4',
    roomId: 'room-1',
    senderId: 'teacher-1',
    senderName: 'Елена Петрова',
    senderRole: 'teacher',
    content: 'Прикрепляю материалы для подготовки 📎',
    attachments: [
      { id: 'att-1', name: 'Unit3_Review.pdf', url: '/placeholder.svg', type: 'document', size: 245000 },
    ],
    isRead: false,
    createdAt: new Date(Date.now() - 28 * 60 * 1000),
    status: 'delivered',
  },
  // Room 2 messages
  {
    id: 'msg-2-1',
    roomId: 'room-2',
    senderId: 'parent-1',
    senderName: 'Анна Иванова',
    senderRole: 'parent',
    content: 'Добрый день! Подскажите, пожалуйста, какие прописи нужно принести на следующее занятие?',
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    status: 'read',
    quickActionType: 'homework_question',
  },
  {
    id: 'msg-2-2',
    roomId: 'room-2',
    senderId: 'teacher-2',
    senderName: 'Ирина Сидорова',
    senderRole: 'teacher',
    content: 'Здравствуйте! Нужна тетрадь "Прописи для дошкольников" часть 2. Если не найдёте в магазине, я могу дать копию.',
    isRead: true,
    createdAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
    status: 'read',
  },
  // Admin room messages
  {
    id: 'msg-admin-1',
    roomId: 'room-admin',
    senderId: 'admin-1',
    senderName: 'Администрация',
    senderRole: 'admin',
    content: 'Добро пожаловать в чат поддержки Kids Academy! 👋\n\nЗдесь вы можете задать любые вопросы по работе академии, оплате, документам и организационным моментам.',
    isRead: true,
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    isSystemMessage: true,
    status: 'read',
  },
  {
    id: 'msg-admin-2',
    roomId: 'room-admin',
    senderId: 'admin-1',
    senderName: 'Администрация',
    senderRole: 'admin',
    content: 'Напоминаем: оплата за январь принимается до 25 числа. Реквизиты в разделе "Оплата" личного кабинета.',
    isRead: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    status: 'delivered',
  },
  // Announcements
  {
    id: 'msg-announce-1',
    roomId: 'room-announce-1',
    senderId: 'teacher-2',
    senderName: 'Ирина Сидорова',
    senderRole: 'teacher',
    content: '📢 Уважаемые родители!\n\nНапоминаем, что 25 января в 16:00 состоится открытый урок для родителей. Приглашаем всех желающих!',
    isRead: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    isSystemMessage: true,
    status: 'read',
  },
];

// Chat store class
class ChatStore {
  private rooms: ExtendedChatRoom[] = [];
  private messages: ExtendedChatMessage[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const storedRooms = localStorage.getItem(CHAT_ROOMS_KEY);
      const storedMessages = localStorage.getItem(CHAT_MESSAGES_KEY);
      
      if (storedRooms) {
        this.rooms = JSON.parse(storedRooms, this.dateReviver);
      } else {
        this.rooms = initialChatRooms;
        this.saveRooms();
      }
      
      if (storedMessages) {
        this.messages = JSON.parse(storedMessages, this.dateReviver);
      } else {
        this.messages = initialMessages;
        this.saveMessages();
      }
    } catch (e) {
      console.error('Error loading chat store:', e);
      this.rooms = initialChatRooms;
      this.messages = initialMessages;
    }
  }

  private dateReviver(key: string, value: unknown) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      return new Date(value);
    }
    return value;
  }

  private saveRooms() {
    localStorage.setItem(CHAT_ROOMS_KEY, JSON.stringify(this.rooms));
  }

  private saveMessages() {
    localStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(this.messages));
  }

  // Rooms
  getRooms(userId: string): ExtendedChatRoom[] {
    return this.rooms
      .filter(room => room.participants.some(p => p.userId === userId))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  getRoomById(roomId: string): ExtendedChatRoom | undefined {
    return this.rooms.find(r => r.id === roomId);
  }

  getRoomsByType(userId: string, type: ThreadType): ExtendedChatRoom[] {
    return this.getRooms(userId).filter(r => r.type === type);
  }

  updateRoom(roomId: string, updates: Partial<ExtendedChatRoom>): ExtendedChatRoom | undefined {
    const index = this.rooms.findIndex(r => r.id === roomId);
    if (index === -1) return undefined;
    
    this.rooms[index] = { ...this.rooms[index], ...updates, updatedAt: new Date() };
    this.saveRooms();
    return this.rooms[index];
  }

  markRoomAsRead(roomId: string): void {
    this.updateRoom(roomId, { unreadCount: 0 });
    this.messages
      .filter(m => m.roomId === roomId)
      .forEach(m => { m.isRead = true; m.status = 'read'; });
    this.saveMessages();
  }

  // Messages
  getMessages(roomId: string): ExtendedChatMessage[] {
    return this.messages
      .filter(m => m.roomId === roomId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  sendMessage(
    roomId: string,
    senderId: string,
    senderName: string,
    senderRole: UserRole,
    content: string,
    attachments?: Attachment[],
    quickActionType?: QuickActionType
  ): ExtendedChatMessage {
    const message: ExtendedChatMessage = {
      id: `msg-${Date.now()}`,
      roomId,
      senderId,
      senderName,
      senderRole,
      content,
      attachments,
      quickActionType,
      isRead: false,
      createdAt: new Date(),
      status: 'sent',
    };
    
    this.messages.push(message);
    this.saveMessages();
    
    // Update room
    const room = this.getRoomById(roomId);
    if (room) {
      // Increment unread for other participants
      this.updateRoom(roomId, {
        lastMessage: message,
        unreadCount: (room.unreadCount || 0) + 1,
      });
    }
    
    // Simulate delivery after 500ms
    setTimeout(() => {
      const idx = this.messages.findIndex(m => m.id === message.id);
      if (idx !== -1) {
        this.messages[idx].status = 'delivered';
        this.saveMessages();
      }
    }, 500);
    
    return message;
  }

  // Moderation
  reportMessage(messageId: string, reason: string): void {
    console.log('Message reported:', messageId, reason);
    // Placeholder - would send to backend
  }

  blockUser(userId: string): void {
    console.log('User blocked:', userId);
    // Placeholder - would update backend
  }

  // Quiet hours
  setQuietHours(roomId: string, enabled: boolean, start?: string, end?: string): void {
    this.updateRoom(roomId, {
      quietHoursEnabled: enabled,
      quietHoursStart: start,
      quietHoursEnd: end,
    });
  }

  isQuietHours(roomId: string): boolean {
    const room = this.getRoomById(roomId);
    if (!room?.quietHoursEnabled || !room.quietHoursStart || !room.quietHoursEnd) {
      return false;
    }
    
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Simple check - doesn't handle overnight quiet hours perfectly
    return currentTime >= room.quietHoursStart || currentTime <= room.quietHoursEnd;
  }

  // Auto-reply placeholder
  getAutoReply(roomId: string): string | null {
    const room = this.getRoomById(roomId);
    if (this.isQuietHours(roomId)) {
      return 'Сейчас тихие часы. Сообщение будет доставлено утром.';
    }
    if (!room?.isOnline && room?.type === 'direct') {
      return 'Педагог сейчас не в сети. Обычно отвечает в течение нескольких часов.';
    }
    return null;
  }

  getTotalUnreadCount(userId: string): number {
    return this.getRooms(userId).reduce((sum, room) => sum + (room.unreadCount || 0), 0);
  }

  // Reset
  reset() {
    this.rooms = initialChatRooms;
    this.messages = initialMessages;
    this.saveRooms();
    this.saveMessages();
  }
}

export const chatStore = new ChatStore();
