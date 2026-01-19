import type { Notification, Homework, CalendarEvent, NewsArticle, Album } from '@/types';

// Mock schedule for today
export const mockTodaySchedule: CalendarEvent[] = [
  {
    id: '1',
    title: 'Английский язык',
    description: 'Занятие с носителем языка',
    startTime: new Date(new Date().setHours(10, 0, 0, 0)),
    endTime: new Date(new Date().setHours(10, 45, 0, 0)),
    type: 'lesson',
    color: 'yellow',
    teacherId: 'teacher1',
    location: 'Кабинет 5',
  },
  {
    id: '2',
    title: 'Подготовка к школе',
    description: 'Чтение и письмо',
    startTime: new Date(new Date().setHours(11, 0, 0, 0)),
    endTime: new Date(new Date().setHours(12, 0, 0, 0)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher2',
    location: 'Кабинет 3',
  },
  {
    id: '3',
    title: 'Творческая студия',
    description: 'Рисование акварелью',
    startTime: new Date(new Date().setHours(14, 0, 0, 0)),
    endTime: new Date(new Date().setHours(15, 0, 0, 0)),
    type: 'lesson',
    color: 'green',
    teacherId: 'teacher3',
    location: 'Кабинет 7',
  },
];

// Mock upcoming homework
export const mockHomeworkItems: Homework[] = [
  {
    id: '1',
    title: 'Прочитать главу 3',
    description: 'Прочитать главу 3 книги "Колобок" и ответить на вопросы',
    groupId: 'group-1',
    teacherId: 'teacher-1',
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // tomorrow
    attachments: [],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '2',
    title: 'Домашнее задание по математике',
    description: 'Решить примеры на сложение на странице 25',
    groupId: 'group-1',
    teacherId: 'teacher-2',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // in 3 days
    attachments: [],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: '3',
    title: 'Выучить стихотворение',
    description: 'Выучить наизусть стихотворение "Зимнее утро"',
    groupId: 'group-1',
    teacherId: 'teacher-1',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // in 5 days
    attachments: [],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
];

// Mock notifications
export const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: 'parent-1',
    title: 'Новое домашнее задание',
    body: 'Добавлено новое задание по чтению. Срок сдачи: завтра.',
    type: 'homework_new',
    data: { homeworkId: '1' },
    isRead: false,
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
  },
  {
    id: '2',
    userId: 'parent-1',
    title: 'Изменение в расписании',
    body: 'Занятие по английскому языку перенесено с 15:00 на 10:00.',
    type: 'schedule_change',
    data: { eventId: '1' },
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: '3',
    userId: 'parent-1',
    title: 'Новый фотоальбом',
    body: 'Добавлен новый альбом "Новогодний утренник 2025".',
    type: 'album_new',
    data: { albumId: '1' },
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // yesterday
  },
  {
    id: '4',
    userId: 'parent-1',
    title: 'Сообщение от учителя',
    body: 'Елена Петрова отправила вам сообщение.',
    type: 'message_new',
    data: { chatId: '1' },
    isRead: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  },
  {
    id: '5',
    userId: 'parent-1',
    title: 'Важное объявление',
    body: 'Открыта запись на зимний лагерь. Количество мест ограничено!',
    type: 'announcement',
    data: { newsId: '5' },
    isRead: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
  },
  {
    id: '6',
    userId: 'parent-1',
    title: 'Домашнее задание проверено',
    body: 'Задание "Прочитать главу 2" проверено. Оценка: Отлично!',
    type: 'homework_graded',
    data: { homeworkId: '0', grade: 5 },
    isRead: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
  },
];

// Mock announcements (urgent news for dashboard)
export const mockAnnouncements: NewsArticle[] = [
  {
    id: 'urgent-1',
    title: 'Открыта запись на зимний лагерь',
    slug: 'winter-camp-2026',
    excerpt: 'Приглашаем детей 6-14 лет в зимний городской лагерь! Количество мест ограничено.',
    content: '',
    coverImage: '/placeholder.svg',
    author: { id: '1', name: 'Администрация' },
    category: 'announcements',
    tags: ['лагерь', 'зима'],
    publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    isPublished: true,
    isPinned: true,
    isUrgent: true,
    viewCount: 234,
  },
  {
    id: 'urgent-2',
    title: 'Изменение графика работы на праздники',
    slug: 'holiday-schedule',
    excerpt: '31 декабря и 1 января академия не работает. С 2 января работаем в обычном режиме.',
    content: '',
    coverImage: '/placeholder.svg',
    author: { id: '1', name: 'Администрация' },
    category: 'announcements',
    tags: ['праздники', 'расписание'],
    publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    isPublished: true,
    isPinned: true,
    viewCount: 456,
  },
];

// Notification type labels
export const notificationTypeLabels: Record<string, { label: string; color: string }> = {
  homework_new: { label: 'Новое ДЗ', color: 'pink' },
  homework_graded: { label: 'ДЗ проверено', color: 'green' },
  schedule_change: { label: 'Расписание', color: 'yellow' },
  message_new: { label: 'Сообщение', color: 'cyan' },
  news_published: { label: 'Новость', color: 'purple' },
  album_new: { label: 'Фото', color: 'green' },
  announcement: { label: 'Объявление', color: 'pink' },
};

// Format relative time
export const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days === 1) return 'вчера';
  if (days < 7) return `${days} дн. назад`;
  return date.toLocaleDateString('ru-RU');
};

// Format due date
export const formatDueDate = (date: Date): { text: string; isUrgent: boolean; isOverdue: boolean } => {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const days = Math.ceil(diff / 86400000);

  if (days < 0) return { text: 'Просрочено', isUrgent: true, isOverdue: true };
  if (days === 0) return { text: 'Сегодня', isUrgent: true, isOverdue: false };
  if (days === 1) return { text: 'Завтра', isUrgent: true, isOverdue: false };
  if (days <= 3) return { text: `Через ${days} дн.`, isUrgent: false, isOverdue: false };
  return { text: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }), isUrgent: false, isOverdue: false };
};
