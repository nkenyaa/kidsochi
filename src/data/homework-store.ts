import type { Homework, HomeworkSubmission, Attachment } from '@/types';

// Extended homework status for better UX
export type HomeworkProgressStatus = 'not_started' | 'in_progress' | 'submitted' | 'graded';

export interface ExtendedHomework extends Homework {
  subject: string;
  teacherName: string;
  groupName: string;
  rubric?: string;
  maxGrade?: number;
  progressStatus?: HomeworkProgressStatus;
}

export interface ExtendedSubmission extends HomeworkSubmission {
  studentName: string;
  studentAvatar?: string;
  progressStatus: HomeworkProgressStatus;
}

// Status labels in Russian
export const homeworkStatusLabels: Record<HomeworkProgressStatus, { label: string; color: string }> = {
  not_started: { label: 'Не начато', color: 'muted' },
  in_progress: { label: 'В работе', color: 'yellow' },
  submitted: { label: 'Сдано', color: 'cyan' },
  graded: { label: 'Проверено', color: 'green' },
};

// Calculate days until deadline
export const getDaysUntilDeadline = (dueDate: Date): { days: number; isUrgent: boolean; isOverdue: boolean; label: string } => {
  const now = new Date();
  const diff = new Date(dueDate).getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  if (days < 0) return { days, isUrgent: true, isOverdue: true, label: 'Просрочено' };
  if (days === 0) return { days: 0, isUrgent: true, isOverdue: false, label: 'Сегодня' };
  if (days === 1) return { days: 1, isUrgent: true, isOverdue: false, label: 'Завтра' };
  if (days <= 3) return { days, isUrgent: true, isOverdue: false, label: `${days} дн.` };
  return { days, isUrgent: false, isOverdue: false, label: `${days} дн.` };
};

// Local storage keys
const HOMEWORK_STORAGE_KEY = 'kids_academy_homework';
const SUBMISSIONS_STORAGE_KEY = 'kids_academy_submissions';

// Mock homework data
const initialHomework: ExtendedHomework[] = [
  {
    id: 'hw-1',
    title: 'Прочитать главу 3 книги "Колобок"',
    description: 'Прочитать третью главу книги и подготовить краткий пересказ (5-7 предложений). Обратите внимание на новые слова и выражения.',
    groupId: 'group-3',
    teacherId: 'teacher-2',
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // Tomorrow
    attachments: [
      { id: 'att-1', name: 'Задание.pdf', url: '/placeholder.svg', type: 'document', size: 245000 }
    ],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    subject: 'Подготовка к школе',
    teacherName: 'Ирина Сидорова',
    groupName: 'Умники',
    rubric: '• Полнота пересказа (0-3 балла)\n• Правильность речи (0-2 балла)\n• Выразительность (0-2 балла)',
    maxGrade: 7,
  },
  {
    id: 'hw-2',
    title: 'Домашнее задание по математике',
    description: 'Решить примеры на сложение и вычитание на странице 25. Записать ответы в тетрадь аккуратным почерком.',
    groupId: 'group-3',
    teacherId: 'teacher-4',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    attachments: [],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    subject: 'Математика',
    teacherName: 'Мария Волкова',
    groupName: 'Умники',
    maxGrade: 5,
  },
  {
    id: 'hw-3',
    title: 'Выучить стихотворение "Зимнее утро"',
    description: 'Выучить наизусть стихотворение А.С. Пушкина "Зимнее утро". Подготовиться к выразительному прочтению на уроке.',
    groupId: 'group-3',
    teacherId: 'teacher-2',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    attachments: [
      { id: 'att-2', name: 'Стихотворение.pdf', url: '/placeholder.svg', type: 'document', size: 128000 }
    ],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    subject: 'Подготовка к школе',
    teacherName: 'Ирина Сидорова',
    groupName: 'Умники',
  },
  {
    id: 'hw-4',
    title: 'Нарисовать зимний пейзаж',
    description: 'Нарисовать зимний пейзаж акварельными красками. Формат А4. Не забудьте принести фартук!',
    groupId: 'group-3',
    teacherId: 'teacher-3',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    attachments: [
      { id: 'att-3', name: 'Примеры работ.jpg', url: '/placeholder.svg', type: 'image', size: 1500000 }
    ],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    subject: 'Творческая студия',
    teacherName: 'Анна Козлова',
    groupName: 'Умники',
  },
  {
    id: 'hw-5',
    title: 'Повторить английские слова',
    description: 'Повторить слова из Unit 3: colours, numbers 1-10, family members. Подготовиться к диктанту.',
    groupId: 'group-3',
    teacherId: 'teacher-1',
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Overdue
    attachments: [],
    status: 'published',
    submissions: [],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    subject: 'Английский язык',
    teacherName: 'Елена Петрова',
    groupName: 'Умники',
    maxGrade: 10,
  },
];

// Mock submissions
const initialSubmissions: ExtendedSubmission[] = [
  {
    id: 'sub-1',
    homeworkId: 'hw-5',
    studentId: 'student-1',
    studentName: 'Маша Иванова',
    content: 'Выучила все слова! Готова к диктанту.',
    attachments: [],
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    grade: 9,
    feedback: 'Отлично! Маша очень старалась. Небольшая ошибка в слове "purple".',
    gradedBy: 'teacher-1',
    gradedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    progressStatus: 'graded',
  },
];

// Storage simulation class
class HomeworkStore {
  private homework: ExtendedHomework[] = [];
  private submissions: ExtendedSubmission[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const storedHomework = localStorage.getItem(HOMEWORK_STORAGE_KEY);
      const storedSubmissions = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
      
      if (storedHomework) {
        this.homework = JSON.parse(storedHomework, this.dateReviver);
      } else {
        this.homework = initialHomework;
        this.saveHomework();
      }
      
      if (storedSubmissions) {
        this.submissions = JSON.parse(storedSubmissions, this.dateReviver);
      } else {
        this.submissions = initialSubmissions;
        this.saveSubmissions();
      }
    } catch (e) {
      console.error('Error loading homework store:', e);
      this.homework = initialHomework;
      this.submissions = initialSubmissions;
    }
  }

  private dateReviver(key: string, value: unknown) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      return new Date(value);
    }
    return value;
  }

  private saveHomework() {
    localStorage.setItem(HOMEWORK_STORAGE_KEY, JSON.stringify(this.homework));
  }

  private saveSubmissions() {
    localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(this.submissions));
  }

  // Homework CRUD
  getHomework(groupId?: string): ExtendedHomework[] {
    let result = this.homework.filter(h => h.status === 'published');
    if (groupId) {
      result = result.filter(h => h.groupId === groupId);
    }
    return result.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }

  getHomeworkById(id: string): ExtendedHomework | undefined {
    return this.homework.find(h => h.id === id);
  }

  getHomeworkForTeacher(teacherId: string): ExtendedHomework[] {
    return this.homework
      .filter(h => h.teacherId === teacherId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  createHomework(homework: Omit<ExtendedHomework, 'id' | 'createdAt' | 'submissions'>): ExtendedHomework {
    const newHomework: ExtendedHomework = {
      ...homework,
      id: `hw-${Date.now()}`,
      createdAt: new Date(),
      submissions: [],
    };
    this.homework.push(newHomework);
    this.saveHomework();
    return newHomework;
  }

  updateHomework(id: string, updates: Partial<ExtendedHomework>): ExtendedHomework | undefined {
    const index = this.homework.findIndex(h => h.id === id);
    if (index === -1) return undefined;
    
    this.homework[index] = { ...this.homework[index], ...updates };
    this.saveHomework();
    return this.homework[index];
  }

  deleteHomework(id: string): boolean {
    const index = this.homework.findIndex(h => h.id === id);
    if (index === -1) return false;
    
    this.homework.splice(index, 1);
    this.submissions = this.submissions.filter(s => s.homeworkId !== id);
    this.saveHomework();
    this.saveSubmissions();
    return true;
  }

  // Submissions
  getSubmission(homeworkId: string, studentId: string): ExtendedSubmission | undefined {
    return this.submissions.find(s => s.homeworkId === homeworkId && s.studentId === studentId);
  }

  getSubmissionsForHomework(homeworkId: string): ExtendedSubmission[] {
    return this.submissions.filter(s => s.homeworkId === homeworkId);
  }

  getSubmissionsForStudent(studentId: string): ExtendedSubmission[] {
    return this.submissions.filter(s => s.studentId === studentId);
  }

  createSubmission(submission: Omit<ExtendedSubmission, 'id' | 'submittedAt'>): ExtendedSubmission {
    const newSubmission: ExtendedSubmission = {
      ...submission,
      id: `sub-${Date.now()}`,
      submittedAt: new Date(),
    };
    this.submissions.push(newSubmission);
    this.saveSubmissions();
    return newSubmission;
  }

  updateSubmission(id: string, updates: Partial<ExtendedSubmission>): ExtendedSubmission | undefined {
    const index = this.submissions.findIndex(s => s.id === id);
    if (index === -1) return undefined;
    
    this.submissions[index] = { ...this.submissions[index], ...updates };
    this.saveSubmissions();
    return this.submissions[index];
  }

  gradeSubmission(id: string, grade: number, feedback: string, gradedBy: string): ExtendedSubmission | undefined {
    return this.updateSubmission(id, {
      grade,
      feedback,
      gradedBy,
      gradedAt: new Date(),
      progressStatus: 'graded',
    });
  }

  // Get progress status for a homework for a specific student
  getProgressStatus(homeworkId: string, studentId: string): HomeworkProgressStatus {
    const submission = this.getSubmission(homeworkId, studentId);
    if (!submission) return 'not_started';
    return submission.progressStatus;
  }

  // Reset to initial state (for testing)
  reset() {
    this.homework = initialHomework;
    this.submissions = initialSubmissions;
    this.saveHomework();
    this.saveSubmissions();
  }
}

// Export singleton instance
export const homeworkStore = new HomeworkStore();

// Mock students for teacher view
export const mockStudentsInGroup = [
  { id: 'student-1', name: 'Маша Иванова', avatar: undefined },
  { id: 'student-2', name: 'Петя Сидоров', avatar: undefined },
  { id: 'student-3', name: 'Аня Козлова', avatar: undefined },
  { id: 'student-4', name: 'Дима Волков', avatar: undefined },
  { id: 'student-5', name: 'Соня Новикова', avatar: undefined },
];

// Mock groups for teacher
export const mockTeacherGroups = [
  { id: 'group-2', name: 'Звёздочки', ageRange: '4-5 лет' },
  { id: 'group-3', name: 'Умники', ageRange: '5-6 лет' },
  { id: 'group-5', name: 'Первоклашки', ageRange: '7-8 лет' },
];

// Mock subjects
export const mockSubjects = [
  'Английский язык',
  'Подготовка к школе',
  'Математика',
  'Творческая студия',
  'Робототехника',
  'Шахматы',
];
