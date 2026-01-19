import type { CalendarEvent, AccentColor } from '@/types';

// Extended schedule event with change tracking
export interface ScheduleEvent extends CalendarEvent {
  subject: string;
  teacherName: string;
  room: string;
  notes?: string;
  bringItems?: string[];
  groupId: string;
  branchId: string;
  // Change tracking
  isChanged?: boolean;
  isCancelled?: boolean;
  isSubstitution?: boolean;
  originalData?: {
    teacherName?: string;
    room?: string;
    startTime?: Date;
    endTime?: Date;
  };
  changeReason?: string;
}

// Mock teachers
export const mockTeachers = [
  { id: 'teacher-1', name: 'Елена Петрова', subject: 'Английский язык' },
  { id: 'teacher-2', name: 'Ирина Сидорова', subject: 'Подготовка к школе' },
  { id: 'teacher-3', name: 'Анна Козлова', subject: 'Творческая студия' },
  { id: 'teacher-4', name: 'Мария Волкова', subject: 'Математика' },
  { id: 'teacher-5', name: 'Ольга Новикова', subject: 'Робототехника' },
  { id: 'teacher-6', name: 'Дмитрий Соколов', subject: 'Шахматы' },
];

// Mock groups
export const mockGroups = [
  { id: 'group-1', name: 'Солнышко', ageRange: '3-4 года', branchId: 'branch-1' },
  { id: 'group-2', name: 'Звёздочки', ageRange: '4-5 лет', branchId: 'branch-1' },
  { id: 'group-3', name: 'Умники', ageRange: '5-6 лет', branchId: 'branch-1' },
  { id: 'group-4', name: 'Почемучки', ageRange: '6-7 лет', branchId: 'branch-2' },
  { id: 'group-5', name: 'Первоклашки', ageRange: '7-8 лет', branchId: 'branch-2' },
];

// Helper to create dates relative to today
const today = new Date();
const getDate = (dayOffset: number, hours: number, minutes: number = 0): Date => {
  const date = new Date(today);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hours, minutes, 0, 0);
  return date;
};

// Get start of current week (Monday)
const getWeekStart = (): Date => {
  const date = new Date(today);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
};

const weekStart = getWeekStart();

// Generate schedule for a week with realistic edge cases
export const generateWeekSchedule = (childGroupId: string = 'group-3'): ScheduleEvent[] => {
  const events: ScheduleEvent[] = [];
  
  // Monday
  events.push({
    id: 'evt-mon-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Present Simple, Colours',
    startTime: new Date(new Date(weekStart).setHours(9, 0)),
    endTime: new Date(new Date(weekStart).setHours(9, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId: 'teacher-1',
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: childGroupId,
    branchId: 'branch-1',
    notes: 'Принести рабочую тетрадь',
    bringItems: ['Рабочая тетрадь', 'Цветные карандаши'],
  });
  
  events.push({
    id: 'evt-mon-2',
    title: 'Подготовка к школе',
    subject: 'Подготовка к школе',
    description: 'Чтение и письмо',
    startTime: new Date(new Date(weekStart).setHours(10, 0)),
    endTime: new Date(new Date(weekStart).setHours(11, 0)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher-2',
    teacherName: 'Ирина Сидорова',
    room: 'Кабинет 3',
    location: 'Кабинет 3',
    groupId: childGroupId,
    branchId: 'branch-1',
    bringItems: ['Прописи', 'Простой карандаш'],
  });
  
  events.push({
    id: 'evt-mon-3',
    title: 'Творческая студия',
    subject: 'Творческая студия',
    description: 'Рисование акварелью',
    startTime: new Date(new Date(weekStart).setHours(11, 30)),
    endTime: new Date(new Date(weekStart).setHours(12, 15)),
    type: 'lesson',
    color: 'green',
    teacherId: 'teacher-3',
    teacherName: 'Анна Козлова',
    room: 'Арт-студия',
    location: 'Арт-студия',
    groupId: childGroupId,
    branchId: 'branch-1',
    notes: 'Тема: Зимний пейзаж',
    bringItems: ['Фартук', 'Акварельные краски'],
  });
  
  // Tuesday
  const tue = new Date(weekStart);
  tue.setDate(tue.getDate() + 1);
  
  events.push({
    id: 'evt-tue-1',
    title: 'Математика',
    subject: 'Математика',
    description: 'Счёт до 20, геометрические фигуры',
    startTime: new Date(new Date(tue).setHours(9, 0)),
    endTime: new Date(new Date(tue).setHours(9, 45)),
    type: 'lesson',
    color: 'purple',
    teacherId: 'teacher-4',
    teacherName: 'Мария Волкова',
    room: 'Кабинет 2',
    location: 'Кабинет 2',
    groupId: childGroupId,
    branchId: 'branch-1',
  });
  
  // Changed lesson example
  events.push({
    id: 'evt-tue-2',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Family members',
    startTime: new Date(new Date(tue).setHours(10, 30)),
    endTime: new Date(new Date(tue).setHours(11, 15)),
    type: 'lesson',
    color: 'yellow',
    teacherId: 'teacher-1',
    teacherName: 'Елена Петрова',
    room: 'Кабинет 7', // Changed room
    location: 'Кабинет 7',
    groupId: childGroupId,
    branchId: 'branch-1',
    isChanged: true,
    originalData: {
      room: 'Кабинет 5',
    },
    changeReason: 'Смена кабинета',
  });
  
  events.push({
    id: 'evt-tue-3',
    title: 'Робототехника',
    subject: 'Робототехника',
    description: 'Основы конструирования',
    startTime: new Date(new Date(tue).setHours(12, 0)),
    endTime: new Date(new Date(tue).setHours(13, 0)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher-5',
    teacherName: 'Ольга Новикова',
    room: 'STEM-лаборатория',
    location: 'STEM-лаборатория',
    groupId: childGroupId,
    branchId: 'branch-1',
    notes: 'Продолжаем проект "Робот-помощник"',
  });
  
  // Wednesday
  const wed = new Date(weekStart);
  wed.setDate(wed.getDate() + 2);
  
  events.push({
    id: 'evt-wed-1',
    title: 'Подготовка к школе',
    subject: 'Подготовка к школе',
    description: 'Математика для дошкольников',
    startTime: new Date(new Date(wed).setHours(9, 0)),
    endTime: new Date(new Date(wed).setHours(10, 0)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher-2',
    teacherName: 'Ирина Сидорова',
    room: 'Кабинет 3',
    location: 'Кабинет 3',
    groupId: childGroupId,
    branchId: 'branch-1',
  });
  
  // Substitution example
  events.push({
    id: 'evt-wed-2',
    title: 'Творческая студия',
    subject: 'Творческая студия',
    description: 'Лепка из пластилина',
    startTime: new Date(new Date(wed).setHours(10, 30)),
    endTime: new Date(new Date(wed).setHours(11, 15)),
    type: 'lesson',
    color: 'green',
    teacherId: 'teacher-6',
    teacherName: 'Дмитрий Соколов', // Substitute
    room: 'Арт-студия',
    location: 'Арт-студия',
    groupId: childGroupId,
    branchId: 'branch-1',
    isSubstitution: true,
    originalData: {
      teacherName: 'Анна Козлова',
    },
    changeReason: 'Замена преподавателя',
    bringItems: ['Фартук', 'Доска для лепки'],
  });
  
  events.push({
    id: 'evt-wed-3',
    title: 'Шахматы',
    subject: 'Шахматы',
    description: 'Тактические приёмы',
    startTime: new Date(new Date(wed).setHours(12, 0)),
    endTime: new Date(new Date(wed).setHours(12, 45)),
    type: 'lesson',
    color: 'purple',
    teacherId: 'teacher-6',
    teacherName: 'Дмитрий Соколов',
    room: 'Игровая комната',
    location: 'Игровая комната',
    groupId: childGroupId,
    branchId: 'branch-1',
  });
  
  // Thursday
  const thu = new Date(weekStart);
  thu.setDate(thu.getDate() + 3);
  
  events.push({
    id: 'evt-thu-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Numbers 1-20',
    startTime: new Date(new Date(thu).setHours(9, 0)),
    endTime: new Date(new Date(thu).setHours(9, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId: 'teacher-1',
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: childGroupId,
    branchId: 'branch-1',
    bringItems: ['Рабочая тетрадь'],
  });
  
  // Cancelled lesson example
  events.push({
    id: 'evt-thu-2',
    title: 'Математика',
    subject: 'Математика',
    description: 'Занятие отменено',
    startTime: new Date(new Date(thu).setHours(10, 0)),
    endTime: new Date(new Date(thu).setHours(10, 45)),
    type: 'lesson',
    color: 'purple',
    teacherId: 'teacher-4',
    teacherName: 'Мария Волкова',
    room: 'Кабинет 2',
    location: 'Кабинет 2',
    groupId: childGroupId,
    branchId: 'branch-1',
    isCancelled: true,
    changeReason: 'Больничный преподавателя',
  });
  
  // Time change example
  events.push({
    id: 'evt-thu-3',
    title: 'Робототехника',
    subject: 'Робототехника',
    description: 'Программирование робота',
    startTime: new Date(new Date(thu).setHours(11, 30)), // Changed from 12:00
    endTime: new Date(new Date(thu).setHours(12, 30)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher-5',
    teacherName: 'Ольга Новикова',
    room: 'STEM-лаборатория',
    location: 'STEM-лаборатория',
    groupId: childGroupId,
    branchId: 'branch-1',
    isChanged: true,
    originalData: {
      startTime: new Date(new Date(thu).setHours(12, 0)),
      endTime: new Date(new Date(thu).setHours(13, 0)),
    },
    changeReason: 'Перенос на 30 мин раньше',
  });
  
  // Friday
  const fri = new Date(weekStart);
  fri.setDate(fri.getDate() + 4);
  
  events.push({
    id: 'evt-fri-1',
    title: 'Подготовка к школе',
    subject: 'Подготовка к школе',
    description: 'Развитие речи',
    startTime: new Date(new Date(fri).setHours(9, 0)),
    endTime: new Date(new Date(fri).setHours(10, 0)),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher-2',
    teacherName: 'Ирина Сидорова',
    room: 'Кабинет 3',
    location: 'Кабинет 3',
    groupId: childGroupId,
    branchId: 'branch-1',
  });
  
  events.push({
    id: 'evt-fri-2',
    title: 'Творческая студия',
    subject: 'Творческая студия',
    description: 'Аппликация',
    startTime: new Date(new Date(fri).setHours(10, 30)),
    endTime: new Date(new Date(fri).setHours(11, 15)),
    type: 'lesson',
    color: 'green',
    teacherId: 'teacher-3',
    teacherName: 'Анна Козлова',
    room: 'Арт-студия',
    location: 'Арт-студия',
    groupId: childGroupId,
    branchId: 'branch-1',
    bringItems: ['Ножницы', 'Клей-карандаш'],
  });
  
  events.push({
    id: 'evt-fri-3',
    title: 'Шахматы',
    subject: 'Шахматы',
    description: 'Турнир между группами',
    startTime: new Date(new Date(fri).setHours(12, 0)),
    endTime: new Date(new Date(fri).setHours(13, 0)),
    type: 'lesson',
    color: 'purple',
    teacherId: 'teacher-6',
    teacherName: 'Дмитрий Соколов',
    room: 'Актовый зал',
    location: 'Актовый зал',
    groupId: childGroupId,
    branchId: 'branch-1',
    notes: 'Турнир! Награждение в 12:45',
  });
  
  // Saturday - Event
  const sat = new Date(weekStart);
  sat.setDate(sat.getDate() + 5);
  
  events.push({
    id: 'evt-sat-1',
    title: 'День открытых дверей',
    subject: 'Мероприятие',
    description: 'Экскурсия для новых семей',
    startTime: new Date(new Date(sat).setHours(10, 0)),
    endTime: new Date(new Date(sat).setHours(13, 0)),
    type: 'event',
    color: 'pink',
    teacherId: '',
    teacherName: '',
    room: 'Все помещения',
    location: 'Все помещения',
    groupId: childGroupId,
    branchId: 'branch-1',
    notes: 'Приглашаем родителей с детьми! Мастер-классы, угощения.',
  });
  
  return events;
};

// Generate teacher's schedule (multiple groups)
export const generateTeacherSchedule = (teacherId: string = 'teacher-1'): ScheduleEvent[] => {
  const events: ScheduleEvent[] = [];
  
  // Monday
  events.push({
    id: 'tch-mon-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Умники" - Present Simple',
    startTime: new Date(new Date(weekStart).setHours(9, 0)),
    endTime: new Date(new Date(weekStart).setHours(9, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: 'group-3',
    branchId: 'branch-1',
  });
  
  events.push({
    id: 'tch-mon-2',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Звёздочки" - Colours',
    startTime: new Date(new Date(weekStart).setHours(10, 0)),
    endTime: new Date(new Date(weekStart).setHours(10, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: 'group-2',
    branchId: 'branch-1',
  });
  
  events.push({
    id: 'tch-mon-3',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Первоклашки" - Reading',
    startTime: new Date(new Date(weekStart).setHours(14, 0)),
    endTime: new Date(new Date(weekStart).setHours(15, 0)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 2',
    location: 'Кабинет 2',
    groupId: 'group-5',
    branchId: 'branch-2',
  });
  
  // Tuesday
  const tue = new Date(weekStart);
  tue.setDate(tue.getDate() + 1);
  
  events.push({
    id: 'tch-tue-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Почемучки" - Animals',
    startTime: new Date(new Date(tue).setHours(9, 0)),
    endTime: new Date(new Date(tue).setHours(9, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 1',
    location: 'Кабинет 1',
    groupId: 'group-4',
    branchId: 'branch-2',
  });
  
  events.push({
    id: 'tch-tue-2',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Умники" - Family',
    startTime: new Date(new Date(tue).setHours(10, 30)),
    endTime: new Date(new Date(tue).setHours(11, 15)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 7',
    location: 'Кабинет 7',
    groupId: 'group-3',
    branchId: 'branch-1',
    isChanged: true,
    originalData: { room: 'Кабинет 5' },
    changeReason: 'Смена кабинета',
  });
  
  // Wednesday
  const wed = new Date(weekStart);
  wed.setDate(wed.getDate() + 2);
  
  events.push({
    id: 'tch-wed-1',
    title: 'Методическое совещание',
    subject: 'Совещание',
    description: 'Планирование следующего месяца',
    startTime: new Date(new Date(wed).setHours(9, 0)),
    endTime: new Date(new Date(wed).setHours(10, 0)),
    type: 'event',
    color: 'purple',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Конференц-зал',
    location: 'Конференц-зал',
    groupId: '',
    branchId: 'branch-1',
  });
  
  events.push({
    id: 'tch-wed-2',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Звёздочки" - Numbers',
    startTime: new Date(new Date(wed).setHours(11, 0)),
    endTime: new Date(new Date(wed).setHours(11, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: 'group-2',
    branchId: 'branch-1',
  });
  
  // Thursday
  const thu = new Date(weekStart);
  thu.setDate(thu.getDate() + 3);
  
  events.push({
    id: 'tch-thu-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Умники" - Numbers',
    startTime: new Date(new Date(thu).setHours(9, 0)),
    endTime: new Date(new Date(thu).setHours(9, 45)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: 'group-3',
    branchId: 'branch-1',
  });
  
  events.push({
    id: 'tch-thu-2',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Солнышко" - Hello songs',
    startTime: new Date(new Date(thu).setHours(10, 0)),
    endTime: new Date(new Date(thu).setHours(10, 30)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Музыкальный зал',
    location: 'Музыкальный зал',
    groupId: 'group-1',
    branchId: 'branch-1',
    notes: 'Урок с песнями и играми',
  });
  
  // Friday
  const fri = new Date(weekStart);
  fri.setDate(fri.getDate() + 4);
  
  events.push({
    id: 'tch-fri-1',
    title: 'Английский язык',
    subject: 'Английский язык',
    description: 'Группа "Первоклашки" - Grammar',
    startTime: new Date(new Date(fri).setHours(9, 0)),
    endTime: new Date(new Date(fri).setHours(10, 0)),
    type: 'lesson',
    color: 'yellow',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 2',
    location: 'Кабинет 2',
    groupId: 'group-5',
    branchId: 'branch-2',
  });
  
  events.push({
    id: 'tch-fri-2',
    title: 'Консультация для родителей',
    subject: 'Консультация',
    description: 'Индивидуальные встречи',
    startTime: new Date(new Date(fri).setHours(15, 0)),
    endTime: new Date(new Date(fri).setHours(17, 0)),
    type: 'event',
    color: 'pink',
    teacherId,
    teacherName: 'Елена Петрова',
    room: 'Кабинет 5',
    location: 'Кабинет 5',
    groupId: '',
    branchId: 'branch-1',
    notes: 'По предварительной записи',
  });
  
  return events;
};

// Get color classes for event
export const getEventColorClasses = (color: AccentColor, isCancelled?: boolean) => {
  if (isCancelled) {
    return {
      bg: 'bg-muted/50',
      border: 'border-muted-foreground/30',
      text: 'text-muted-foreground line-through',
      dot: 'bg-muted-foreground/50',
    };
  }
  
  const colors = {
    cyan: {
      bg: 'bg-accent-cyan/10',
      border: 'border-accent-cyan/30',
      text: 'text-foreground',
      dot: 'bg-accent-cyan',
    },
    yellow: {
      bg: 'bg-accent-yellow/10',
      border: 'border-accent-yellow/30',
      text: 'text-foreground',
      dot: 'bg-accent-yellow',
    },
    green: {
      bg: 'bg-accent-green/10',
      border: 'border-accent-green/30',
      text: 'text-foreground',
      dot: 'bg-accent-green',
    },
    pink: {
      bg: 'bg-accent-pink/10',
      border: 'border-accent-pink/30',
      text: 'text-foreground',
      dot: 'bg-accent-pink',
    },
    purple: {
      bg: 'bg-accent-purple/10',
      border: 'border-accent-purple/30',
      text: 'text-foreground',
      dot: 'bg-accent-purple',
    },
  };
  
  return colors[color] || colors.cyan;
};

// Format time range
export const formatTimeRange = (start: Date, end: Date): string => {
  const formatTime = (date: Date) => 
    date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return `${formatTime(start)} – ${formatTime(end)}`;
};

// Get events for a specific day
export const getEventsForDay = (events: ScheduleEvent[], date: Date): ScheduleEvent[] => {
  return events.filter(event => {
    const eventDate = new Date(event.startTime);
    return (
      eventDate.getFullYear() === date.getFullYear() &&
      eventDate.getMonth() === date.getMonth() &&
      eventDate.getDate() === date.getDate()
    );
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
};

// Get events for a week
export const getEventsForWeek = (events: ScheduleEvent[], weekStart: Date): ScheduleEvent[] => {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  
  return events.filter(event => {
    const eventDate = new Date(event.startTime);
    return eventDate >= weekStart && eventDate < weekEnd;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
};

// Get events for a month
export const getEventsForMonth = (events: ScheduleEvent[], year: number, month: number): ScheduleEvent[] => {
  return events.filter(event => {
    const eventDate = new Date(event.startTime);
    return eventDate.getFullYear() === year && eventDate.getMonth() === month;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
};
