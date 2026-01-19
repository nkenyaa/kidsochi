// AI Concierge Store - FAQ, Response Logic, Context Helpers
import type { FAQEntry } from '@/types';

// Message types
export interface ConciergeMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  actions?: ConciergeAction[];
  isLoading?: boolean;
}

export interface ConciergeAction {
  label: string;
  type: 'link' | 'callback' | 'contact';
  href?: string;
  phone?: string;
}

// Quick action buttons
export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  query: string;
  category: string;
}

// User context for authenticated responses
export interface UserContext {
  isAuthenticated: boolean;
  role?: 'parent' | 'student' | 'teacher' | 'admin';
  childName?: string;
  groupName?: string;
  tomorrowSchedule?: Array<{ time: string; subject: string; teacher: string }>;
  homeworkDeadlines?: Array<{ title: string; subject: string; dueDate: Date; urgent: boolean }>;
  unreadMessages?: number;
}

// Guest quick actions
export const guestQuickActions: QuickAction[] = [
  { id: 'price', label: 'Стоимость', icon: '💰', query: 'Сколько стоит обучение?', category: 'pricing' },
  { id: 'programs', label: 'Программы', icon: '📚', query: 'Какие программы есть?', category: 'programs' },
  { id: 'enroll', label: 'Как поступить', icon: '✏️', query: 'Как записать ребёнка?', category: 'enrollment' },
  { id: 'addresses', label: 'Адреса', icon: '📍', query: 'Где находятся филиалы?', category: 'locations' },
  { id: 'tour', label: 'Экскурсия', icon: '🏫', query: 'Хочу записаться на экскурсию', category: 'tour' },
];

// Authenticated quick actions
export const authQuickActions: QuickAction[] = [
  { id: 'schedule', label: 'Расписание', icon: '📅', query: 'Какое расписание на завтра?', category: 'schedule' },
  { id: 'homework', label: 'Домашка', icon: '📝', query: 'Какие задания нужно сделать?', category: 'homework' },
  { id: 'messages', label: 'Сообщения', icon: '💬', query: 'Есть непрочитанные сообщения?', category: 'messages' },
  { id: 'teacher', label: 'Связь с учителем', icon: '👩‍🏫', query: 'Как связаться с учителем?', category: 'contact' },
  { id: 'payment', label: 'Оплата', icon: '💳', query: 'Как оплатить обучение?', category: 'payment' },
];

// Initial FAQ data
const initialFAQ: FAQEntry[] = [
  {
    id: 'faq-1',
    question: 'Сколько стоит обучение в Kids Academy?',
    answer: 'Стоимость обучения зависит от выбранной программы и филиала. Базовые программы начинаются от 15 000 ₽ в месяц. Для точного расчёта оставьте заявку или позвоните нам.',
    category: 'pricing',
    keywords: ['цена', 'стоимость', 'сколько стоит', 'оплата', 'прайс'],
    isActive: true,
    order: 1,
  },
  {
    id: 'faq-2',
    question: 'Какие программы обучения есть?',
    answer: 'Мы предлагаем:\n• Раннее развитие (1.5-3 года)\n• Подготовка к школе (4-6 лет)\n• Начальная школа (7-10 лет)\n• Иностранные языки\n• Творческие студии\n• Спортивные секции\n\nПодробнее о каждой программе можно узнать в разделе "Программы".',
    category: 'programs',
    keywords: ['программы', 'курсы', 'направления', 'обучение', 'занятия'],
    isActive: true,
    order: 2,
  },
  {
    id: 'faq-3',
    question: 'Как записать ребёнка на обучение?',
    answer: 'Записаться просто:\n1. Оставьте заявку на сайте или позвоните\n2. Мы подберём удобное время для пробного занятия\n3. Приходите на пробный урок (бесплатно!)\n4. После пробного занятия оформим документы\n\nОставить заявку можно прямо сейчас!',
    category: 'enrollment',
    keywords: ['записать', 'поступить', 'заявка', 'оформление', 'документы'],
    isActive: true,
    order: 3,
  },
  {
    id: 'faq-4',
    question: 'Где находятся филиалы?',
    answer: 'Наши филиалы:\n\n📍 Центральный: ул. Ленина, 15 (м. Центральная)\n📍 Приморский: ул. Морская, 42 (м. Приморская)\n\nВсе адреса и схемы проезда в разделе "Контакты".',
    category: 'locations',
    keywords: ['адрес', 'филиал', 'где', 'расположение', 'карта'],
    isActive: true,
    order: 4,
  },
  {
    id: 'faq-5',
    question: 'Как записаться на экскурсию?',
    answer: 'Мы проводим экскурсии по филиалам каждую неделю! Вы сможете:\n• Познакомиться с педагогами\n• Увидеть учебные классы\n• Задать любые вопросы\n\nЗапишитесь через форму или позвоните нам.',
    category: 'tour',
    keywords: ['экскурсия', 'посетить', 'посмотреть', 'познакомиться'],
    isActive: true,
    order: 5,
  },
  {
    id: 'faq-6',
    question: 'Как связаться с учителем?',
    answer: 'Связаться с учителем можно через раздел "Чат" в личном кабинете. Все сообщения попадают напрямую преподавателю вашего ребёнка.',
    category: 'contact',
    keywords: ['учитель', 'преподаватель', 'связаться', 'написать'],
    isActive: true,
    order: 6,
  },
  {
    id: 'faq-7',
    question: 'Какие способы оплаты доступны?',
    answer: 'Доступные способы оплаты:\n• Банковская карта онлайн\n• Безналичный перевод\n• Материнский капитал\n• Рассрочка (для длительных программ)\n\nПодробности уточняйте у администратора.',
    category: 'payment',
    keywords: ['оплата', 'способы оплаты', 'карта', 'рассрочка', 'маткапитал'],
    isActive: true,
    order: 7,
  },
];

// FAQ categories
export const faqCategories = [
  { id: 'pricing', label: 'Стоимость', color: 'bg-green-500' },
  { id: 'programs', label: 'Программы', color: 'bg-blue-500' },
  { id: 'enrollment', label: 'Поступление', color: 'bg-purple-500' },
  { id: 'locations', label: 'Филиалы', color: 'bg-amber-500' },
  { id: 'tour', label: 'Экскурсии', color: 'bg-cyan-500' },
  { id: 'contact', label: 'Связь', color: 'bg-pink-500' },
  { id: 'payment', label: 'Оплата', color: 'bg-orange-500' },
  { id: 'schedule', label: 'Расписание', color: 'bg-indigo-500' },
  { id: 'homework', label: 'Задания', color: 'bg-red-500' },
  { id: 'messages', label: 'Сообщения', color: 'bg-teal-500' },
];

// Storage key
const FAQ_KEY = 'kids_academy_faq';

// Load FAQ from localStorage
const loadFAQ = (): FAQEntry[] => {
  try {
    const stored = localStorage.getItem(FAQ_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load FAQ', e);
  }
  return initialFAQ;
};

// Store state
let faqEntries = loadFAQ();

// Persist helper
const persistFAQ = () => {
  localStorage.setItem(FAQ_KEY, JSON.stringify(faqEntries));
};

// Find matching FAQ entries
const findMatchingFAQ = (query: string, category?: string): FAQEntry | null => {
  const lowerQuery = query.toLowerCase();
  
  // First try exact category match
  if (category) {
    const categoryMatch = faqEntries.find(
      (entry) => entry.isActive && entry.category === category
    );
    if (categoryMatch) return categoryMatch;
  }
  
  // Then try keyword matching
  const keywordMatch = faqEntries.find((entry) => {
    if (!entry.isActive) return false;
    return entry.keywords.some((kw) => lowerQuery.includes(kw.toLowerCase()));
  });
  if (keywordMatch) return keywordMatch;
  
  // Finally try question matching
  const questionMatch = faqEntries.find((entry) => {
    if (!entry.isActive) return false;
    const lowerQuestion = entry.question.toLowerCase();
    return lowerQuery.split(' ').some((word) => 
      word.length > 3 && lowerQuestion.includes(word)
    );
  });
  
  return questionMatch || null;
};

// Generate safe response (no hallucination)
const generateSafeResponse = (
  query: string,
  context?: UserContext
): { content: string; suggestions?: string[]; actions?: ConciergeAction[] } => {
  // Check for authenticated context queries
  if (context?.isAuthenticated) {
    // Schedule query
    if (query.toLowerCase().includes('расписание') || query.toLowerCase().includes('завтра')) {
      if (context.tomorrowSchedule && context.tomorrowSchedule.length > 0) {
        const scheduleText = context.tomorrowSchedule
          .map((s) => `• ${s.time} — ${s.subject} (${s.teacher})`)
          .join('\n');
        return {
          content: `📅 Расписание на завтра для ${context.childName || 'вашего ребёнка'}:\n\n${scheduleText}`,
          actions: [
            { label: 'Открыть расписание', type: 'link', href: '/schedule' },
          ],
        };
      } else {
        return {
          content: `На завтра занятий не запланировано. Хорошего отдыха! 😊`,
          actions: [
            { label: 'Посмотреть расписание', type: 'link', href: '/schedule' },
          ],
        };
      }
    }

    // Homework query
    if (query.toLowerCase().includes('домаш') || query.toLowerCase().includes('задани')) {
      if (context.homeworkDeadlines && context.homeworkDeadlines.length > 0) {
        const urgentCount = context.homeworkDeadlines.filter((h) => h.urgent).length;
        const hwText = context.homeworkDeadlines
          .slice(0, 3)
          .map((h) => `• ${h.title} (${h.subject})${h.urgent ? ' ⚠️' : ''}`)
          .join('\n');
        return {
          content: `📝 Текущие задания${urgentCount > 0 ? ` (${urgentCount} срочных)` : ''}:\n\n${hwText}`,
          actions: [
            { label: 'Все задания', type: 'link', href: '/homework' },
          ],
        };
      } else {
        return {
          content: `Отлично! Все задания выполнены. Так держать! 🎉`,
        };
      }
    }

    // Messages query
    if (query.toLowerCase().includes('сообщени') || query.toLowerCase().includes('непрочитан')) {
      if (context.unreadMessages && context.unreadMessages > 0) {
        return {
          content: `💬 У вас ${context.unreadMessages} непрочитанных сообщений.`,
          actions: [
            { label: 'Открыть чат', type: 'link', href: '/chat' },
          ],
        };
      } else {
        return {
          content: `Новых сообщений нет. Все прочитано! ✅`,
          actions: [
            { label: 'Перейти в чат', type: 'link', href: '/chat' },
          ],
        };
      }
    }
  }

  // Try to find matching FAQ
  const faqMatch = findMatchingFAQ(query);
  
  if (faqMatch) {
    const actions: ConciergeAction[] = [];
    
    // Add contextual actions based on category
    if (faqMatch.category === 'enrollment' || faqMatch.category === 'tour') {
      actions.push({ label: 'Оставить заявку', type: 'link', href: '/apply' });
    }
    if (faqMatch.category === 'locations') {
      actions.push({ label: 'Контакты', type: 'link', href: '/contacts' });
    }
    if (faqMatch.category === 'programs') {
      actions.push({ label: 'Все программы', type: 'link', href: '/programs' });
    }
    if (faqMatch.category === 'pricing' || faqMatch.category === 'payment') {
      actions.push({ label: 'Связаться с нами', type: 'contact', phone: '+7 (800) 123-45-67' });
    }
    
    return {
      content: faqMatch.answer,
      actions: actions.length > 0 ? actions : undefined,
    };
  }

  // SAFE FALLBACK: Never hallucinate, always offer choices
  return {
    content: 'К сожалению, у меня нет точной информации по вашему вопросу. Пожалуйста, уточните, что именно вас интересует, или свяжитесь с администрацией.',
    suggestions: [
      'Стоимость обучения',
      'Программы и направления',
      'Как записать ребёнка',
      'Адреса филиалов',
    ],
    actions: [
      { label: 'Позвонить', type: 'contact', phone: '+7 (800) 123-45-67' },
      { label: 'Написать', type: 'link', href: '/contacts' },
    ],
  };
};

// Concierge store
export const conciergeStore = {
  // Get greeting message
  getGreeting: (isAuthenticated: boolean, userName?: string): ConciergeMessage => ({
    id: 'greeting',
    role: 'assistant',
    content: isAuthenticated
      ? `Здравствуйте${userName ? `, ${userName}` : ''}! 👋\n\nЯ ваш персональный помощник Kids Academy. Могу рассказать о расписании, заданиях или помочь связаться с учителем.`
      : `Добро пожаловать в Kids Academy! 👋\n\nЯ виртуальный помощник. Расскажу о наших программах, стоимости и помогу записаться на пробное занятие.`,
    timestamp: new Date(),
    suggestions: isAuthenticated
      ? ['Расписание на завтра', 'Домашние задания', 'Непрочитанные сообщения']
      : ['Стоимость обучения', 'Какие программы есть?', 'Где находятся филиалы?'],
  }),

  // Process user message
  processMessage: (
    query: string,
    context?: UserContext
  ): ConciergeMessage => {
    const response = generateSafeResponse(query, context);
    
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: response.content,
      timestamp: new Date(),
      suggestions: response.suggestions,
      actions: response.actions,
    };
  },

  // Get mock user context
  getMockUserContext: (): UserContext => ({
    isAuthenticated: true,
    role: 'parent',
    childName: 'Артём',
    groupName: 'Солнышки',
    tomorrowSchedule: [
      { time: '09:00', subject: 'Развитие речи', teacher: 'Анна Петровна' },
      { time: '10:00', subject: 'Математика', teacher: 'Мария Ивановна' },
      { time: '11:30', subject: 'Английский язык', teacher: 'John Smith' },
    ],
    homeworkDeadlines: [
      { title: 'Прочитать сказку', subject: 'Чтение', dueDate: new Date(Date.now() + 86400000), urgent: true },
      { title: 'Выучить стихотворение', subject: 'Развитие речи', dueDate: new Date(Date.now() + 172800000), urgent: false },
    ],
    unreadMessages: 2,
  }),

  // FAQ CRUD operations
  getAllFAQ: (): FAQEntry[] => faqEntries.sort((a, b) => a.order - b.order),

  getFAQByCategory: (category: string): FAQEntry[] =>
    faqEntries.filter((e) => e.category === category && e.isActive),

  createFAQ: (entry: Omit<FAQEntry, 'id'>): FAQEntry => {
    const newEntry: FAQEntry = {
      ...entry,
      id: `faq-${Date.now()}`,
    };
    faqEntries = [...faqEntries, newEntry];
    persistFAQ();
    return newEntry;
  },

  updateFAQ: (id: string, updates: Partial<FAQEntry>): FAQEntry | null => {
    const index = faqEntries.findIndex((e) => e.id === id);
    if (index === -1) return null;
    faqEntries[index] = { ...faqEntries[index], ...updates };
    persistFAQ();
    return faqEntries[index];
  },

  deleteFAQ: (id: string): boolean => {
    const index = faqEntries.findIndex((e) => e.id === id);
    if (index === -1) return false;
    faqEntries.splice(index, 1);
    persistFAQ();
    return true;
  },

  reorderFAQ: (orderedIds: string[]): void => {
    orderedIds.forEach((id, index) => {
      const entry = faqEntries.find((e) => e.id === id);
      if (entry) entry.order = index + 1;
    });
    persistFAQ();
  },
};
