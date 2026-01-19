import type {
  Program,
  NewsArticle,
  Branch,
  Album,
  FAQEntry,
  CalendarEvent,
  User,
  Photo,
  Application,
  Student,
} from '@/types';

// Key Directions for Kids Academy
export const keyDirections = [
  {
    id: 'school',
    title: 'Школа 1–11',
    description: 'Полноценное школьное образование с индивидуальным подходом',
    icon: 'GraduationCap',
    color: 'cyan' as const,
    ageRange: '6-17 лет',
    features: ['ФГОС программа', 'Мини-классы до 12 человек', 'Подготовка к ОГЭ/ЕГЭ'],
  },
  {
    id: 'kindergarten',
    title: 'Умный сад',
    description: 'Развивающий детский сад для самых маленьких',
    icon: 'Baby',
    color: 'pink' as const,
    ageRange: '1.5-6 лет',
    features: ['Раннее развитие', 'Подготовка к школе', 'Творческие студии'],
  },
  {
    id: 'languages',
    title: 'Языковой центр',
    description: 'Английский, китайский и другие языки',
    icon: 'Languages',
    color: 'yellow' as const,
    ageRange: 'От 3 лет',
    features: ['Носители языка', 'Международные сертификаты', 'Языковые лагеря'],
  },
  {
    id: 'extra',
    title: 'Доп. занятия',
    description: 'Кружки и секции для всестороннего развития',
    icon: 'Palette',
    color: 'green' as const,
    ageRange: 'От 3 лет',
    features: ['Робототехника', 'Шахматы', 'Творческие студии'],
  },
  {
    id: 'camps',
    title: 'Каникулы',
    description: 'Городские и выездные лагеря на каникулы',
    icon: 'Sun',
    color: 'purple' as const,
    ageRange: '6-14 лет',
    features: ['Тематические смены', 'Экскурсии', 'Спортивные программы'],
  },
];

// Mock Programs (expanded)
export const mockPrograms: Program[] = [
  {
    id: '1',
    title: 'Раннее развитие',
    slug: 'early-development',
    description: 'Комплексная программа для самых маленьких, направленная на всестороннее развитие ребёнка через игру и творчество. Занятия проходят в мини-группах до 6 человек, что позволяет уделить максимум внимания каждому малышу. Мы используем методики Монтессори, развиваем мелкую моторику, сенсорное восприятие, речь и социальные навыки.',
    shortDescription: 'Первые шаги в мир знаний для малышей от 1 до 3 лет',
    ageRange: { min: 1, max: 3 },
    duration: '45 мин',
    price: 5000,
    currency: 'RUB',
    features: [
      'Развитие мелкой моторики',
      'Музыкальные занятия',
      'Творческие мастерские',
      'Сенсорное развитие',
      'Развитие речи',
      'Занятия с логопедом',
    ],
    image: '/placeholder.svg',
    color: 'pink',
    isActive: true,
  },
  {
    id: '2',
    title: 'Подготовка к школе',
    slug: 'preschool',
    description: 'Качественная подготовка к школе: чтение, письмо, математика и развитие логического мышления. Программа разработана в соответствии с ФГОС и готовит детей к успешному обучению в школе. Особое внимание уделяется психологической готовности и социальной адаптации.',
    shortDescription: 'Комплексная подготовка к школе для детей 5-7 лет',
    ageRange: { min: 5, max: 7 },
    duration: '60 мин',
    price: 6000,
    currency: 'RUB',
    features: [
      'Обучение чтению и письму',
      'Математика и логика',
      'Развитие речи',
      'Подготовка руки к письму',
      'Окружающий мир',
      'Психологическая готовность',
    ],
    image: '/placeholder.svg',
    color: 'cyan',
    isActive: true,
  },
  {
    id: '3',
    title: 'Английский язык',
    slug: 'english',
    description: 'Погружение в языковую среду с носителями языка. Игровая методика для естественного усвоения. Программа разработана на основе Cambridge English и готовит детей к международным экзаменам. Занятия проходят полностью на английском языке.',
    shortDescription: 'Английский через игру для детей от 3 лет',
    ageRange: { min: 3, max: 12 },
    duration: '45-60 мин',
    price: 7000,
    currency: 'RUB',
    features: [
      'Носители языка',
      'Игровая методика',
      'Мини-группы до 6 человек',
      'Подготовка к международным экзаменам',
      'Разговорные клубы',
      'Летние языковые лагеря',
    ],
    image: '/placeholder.svg',
    color: 'yellow',
    isActive: true,
  },
  {
    id: '4',
    title: 'Творческая студия',
    slug: 'art-studio',
    description: 'Рисование, лепка, аппликация и другие виды творчества для развития воображения и креативности. Дети изучают различные техники и материалы, создают собственные произведения искусства и участвуют в выставках.',
    shortDescription: 'Раскрой творческий потенциал ребёнка',
    ageRange: { min: 3, max: 10 },
    duration: '60 мин',
    price: 4500,
    currency: 'RUB',
    features: [
      'Различные техники рисования',
      'Лепка и скульптура',
      'Работа с разными материалами',
      'Персональные выставки работ',
      'Занятия с профессиональными художниками',
    ],
    image: '/placeholder.svg',
    color: 'green',
    isActive: true,
  },
  {
    id: '5',
    title: 'Робототехника',
    slug: 'robotics',
    description: 'Основы программирования и конструирования для юных инженеров и изобретателей. Дети работают с LEGO Education, Arduino и другими платформами. Участвуем в городских и всероссийских соревнованиях.',
    shortDescription: 'STEM-образование для детей от 6 лет',
    ageRange: { min: 6, max: 14 },
    duration: '90 мин',
    price: 8000,
    currency: 'RUB',
    features: [
      'Конструирование роботов',
      'Основы программирования',
      'Участие в соревнованиях',
      'Проектная работа',
      'LEGO Education и Arduino',
    ],
    image: '/placeholder.svg',
    color: 'purple',
    isActive: true,
  },
  {
    id: '6',
    title: 'Китайский язык',
    slug: 'chinese',
    description: 'Изучение китайского языка с носителями. Погружение в культуру Китая, изучение иероглифики, подготовка к международным экзаменам HSK.',
    shortDescription: 'Китайский язык для детей от 5 лет',
    ageRange: { min: 5, max: 14 },
    duration: '60 мин',
    price: 8500,
    currency: 'RUB',
    features: [
      'Носители языка',
      'Изучение иероглифики',
      'Культура Китая',
      'Подготовка к HSK',
    ],
    image: '/placeholder.svg',
    color: 'pink',
    isActive: true,
  },
  {
    id: '7',
    title: 'Шахматы',
    slug: 'chess',
    description: 'Обучение шахматам для развития логического мышления, памяти и концентрации внимания. Занятия ведут мастера спорта, участие в турнирах.',
    shortDescription: 'Шахматы для интеллектуального развития',
    ageRange: { min: 4, max: 14 },
    duration: '60 мин',
    price: 5000,
    currency: 'RUB',
    features: [
      'Занятия с мастерами спорта',
      'Развитие логики',
      'Участие в турнирах',
      'Онлайн-платформа для практики',
    ],
    image: '/placeholder.svg',
    color: 'cyan',
    isActive: true,
  },
  {
    id: '8',
    title: 'Музыкальная студия',
    slug: 'music',
    description: 'Обучение игре на музыкальных инструментах, вокал, музыкальная грамота. Индивидуальные и групповые занятия.',
    shortDescription: 'Фортепиано, гитара, вокал для детей',
    ageRange: { min: 4, max: 16 },
    duration: '45-60 мин',
    price: 6500,
    currency: 'RUB',
    features: [
      'Фортепиано и гитара',
      'Вокал и хор',
      'Музыкальная грамота',
      'Концерты и выступления',
    ],
    image: '/placeholder.svg',
    color: 'yellow',
    isActive: true,
  },
];

// Mock News (expanded)
export const mockNews: NewsArticle[] = [
  {
    id: '1',
    title: 'Срочно: открытие нового филиала в Центральном районе',
    slug: 'new-branch-opening',
    excerpt: 'Рады сообщить об открытии нового современного филиала Kids Academy в самом сердце города. Приглашаем всех на день открытых дверей!',
    content: `
# Открытие нового филиала

Мы рады сообщить об открытии нового современного филиала Kids Academy в Центральном районе города!

## Что вас ждёт:

- **Современное оборудование** — интерактивные доски, мультимедийные классы
- **Просторные помещения** — более 500 м² учебного пространства
- **Удобное расположение** — в шаговой доступности от метро

## День открытых дверей

Приглашаем всех желающих на день открытых дверей **25 января 2026 года** с 10:00 до 18:00.

В программе:
- Экскурсия по филиалу
- Бесплатные мастер-классы
- Консультации с педагогами
- Подарки для всех гостей

Ждём вас по адресу: ул. Пушкина, д. 10
    `,
    coverImage: '/placeholder.svg',
    author: { id: '1', name: 'Администрация' },
    category: 'announcements',
    tags: ['открытие', 'филиал', 'срочно'],
    publishedAt: new Date('2026-01-15'),
    isPublished: true,
    isPinned: true,
    isUrgent: true,
    viewCount: 1234,
  },
  {
    id: '2',
    title: 'Наши ученики победили на городской олимпиаде по робототехнике',
    slug: 'olympiad-winners',
    excerpt: 'Поздравляем наших учеников с блестящей победой на городской олимпиаде по робототехнике! Команда Kids Academy заняла первое место.',
    content: `
# Победа на олимпиаде!

С гордостью сообщаем, что команда Kids Academy заняла **первое место** на городской олимпиаде по робототехнике!

## Наши чемпионы:

- Иван Петров (12 лет) — капитан команды
- Мария Сидорова (11 лет) — программист
- Алексей Козлов (13 лет) — конструктор

Ребята представили проект "Умный город", который поразил жюри своей оригинальностью и техническим исполнением.

Поздравляем наших чемпионов и их преподавателя Андрея Викторовича!
    `,
    coverImage: '/placeholder.svg',
    author: { id: '2', name: 'Отдел робототехники' },
    category: 'achievements',
    tags: ['робототехника', 'достижения', 'олимпиада'],
    publishedAt: new Date('2026-01-10'),
    isPublished: true,
    isPinned: false,
    viewCount: 456,
  },
  {
    id: '3',
    title: 'Бесплатный мастер-класс по живописи в эти выходные',
    slug: 'painting-masterclass',
    excerpt: 'Приглашаем на бесплатный мастер-класс по акварельной живописи для детей и родителей. Регистрация обязательна!',
    content: `
# Мастер-класс по живописи

Приглашаем на бесплатный мастер-класс по акварельной живописи!

**Дата:** 20 января 2026 года
**Время:** 14:00 - 16:00
**Место:** Центральный филиал, каб. 5

Мастер-класс проведёт известный художник Елена Морозова.

## Что будем делать:
- Изучим основы работы с акварелью
- Напишем зимний пейзаж
- Все материалы предоставляются

**Количество мест ограничено!** Записывайтесь по телефону или через форму на сайте.
    `,
    coverImage: '/placeholder.svg',
    author: { id: '3', name: 'Творческая студия' },
    category: 'events',
    tags: ['мастер-класс', 'творчество', 'живопись', 'бесплатно'],
    publishedAt: new Date('2026-01-08'),
    isPublished: true,
    isPinned: false,
    viewCount: 189,
  },
  {
    id: '4',
    title: '5 советов для успешной подготовки к школе',
    slug: 'school-preparation-tips',
    excerpt: 'Делимся проверенными советами от наших педагогов по подготовке ребёнка к первому классу.',
    content: `
# 5 советов для успешной подготовки к школе

Подготовка к школе — важный этап в жизни каждого ребёнка. Делимся проверенными советами от наших педагогов.

## 1. Начните заранее
Оптимально начинать подготовку за 1-2 года до школы.

## 2. Развивайте самостоятельность
Научите ребёнка одеваться, собирать вещи, следить за временем.

## 3. Читайте вместе
Ежедневное чтение развивает словарный запас и любовь к книгам.

## 4. Играйте в настольные игры
Это развивает усидчивость, внимание и умение следовать правилам.

## 5. Социализируйте
Посещение кружков и секций поможет ребёнку научиться общаться со сверстниками.
    `,
    coverImage: '/placeholder.svg',
    author: { id: '4', name: 'Методический отдел' },
    category: 'tips',
    tags: ['подготовка к школе', 'советы', 'родителям'],
    publishedAt: new Date('2026-01-05'),
    isPublished: true,
    isPinned: false,
    viewCount: 892,
  },
  {
    id: '5',
    title: 'Зимний лагерь 2026: открыта запись',
    slug: 'winter-camp-2026',
    excerpt: 'Приглашаем детей 6-14 лет в зимний городской лагерь! Увлекательная программа на каникулах.',
    content: `
# Зимний лагерь 2026

Приглашаем детей 6-14 лет в зимний городской лагерь Kids Academy!

**Даты:** 3-14 февраля 2026 года
**Время:** 9:00 - 18:00
**Стоимость:** 25 000 ₽ за смену

## В программе:
- Творческие мастер-классы
- Спортивные игры
- Экскурсии по городу
- Квесты и приключения
- Английский язык каждый день

**Питание и полдник включены!**

Количество мест ограничено. Записывайтесь уже сейчас!
    `,
    coverImage: '/placeholder.svg',
    author: { id: '1', name: 'Администрация' },
    category: 'events',
    tags: ['лагерь', 'каникулы', 'зима'],
    publishedAt: new Date('2026-01-03'),
    isPublished: true,
    isPinned: true,
    viewCount: 567,
  },
  {
    id: '6',
    title: 'Результаты международного экзамена Cambridge',
    slug: 'cambridge-results',
    excerpt: '95% наших учеников успешно сдали международный экзамен Cambridge English! Поздравляем!',
    content: `
# Результаты Cambridge English

Мы гордимся нашими учениками! 95% успешно сдали международный экзамен Cambridge English.

## Статистика:
- **Young Learners Starters:** 100% сдали
- **Young Learners Movers:** 98% сдали  
- **Young Learners Flyers:** 94% сдали
- **KET for Schools:** 92% сдали

Поздравляем всех ребят и благодарим их преподавателей за отличную подготовку!
    `,
    coverImage: '/placeholder.svg',
    author: { id: '5', name: 'Языковой центр' },
    category: 'achievements',
    tags: ['английский', 'экзамены', 'cambridge'],
    publishedAt: new Date('2026-01-01'),
    isPublished: true,
    isPinned: false,
    viewCount: 345,
  },
];

// Mock Branches (expanded)
export const mockBranches: Branch[] = [
  {
    id: '1',
    name: 'Центральный филиал',
    address: 'ул. Пушкина, д. 10',
    city: 'Москва',
    phone: '+7 (495) 123-45-67',
    whatsapp: '+74951234567',
    email: 'central@kidsacademy.ru',
    coordinates: { lat: 55.7558, lng: 37.6173 },
    workingHours: {
      monday: { start: '08:00', end: '20:00' },
      tuesday: { start: '08:00', end: '20:00' },
      wednesday: { start: '08:00', end: '20:00' },
      thursday: { start: '08:00', end: '20:00' },
      friday: { start: '08:00', end: '20:00' },
      saturday: { start: '09:00', end: '18:00' },
      sunday: null,
    },
    isActive: true,
    features: ['Парковка', 'Детская площадка', 'Кафетерий'],
    description: 'Наш главный филиал в центре города с полным спектром программ обучения.',
  },
  {
    id: '2',
    name: 'Филиал Северный',
    address: 'пр. Мира, д. 25, корп. 2',
    city: 'Москва',
    phone: '+7 (495) 234-56-78',
    whatsapp: '+74952345678',
    email: 'north@kidsacademy.ru',
    coordinates: { lat: 55.7820, lng: 37.6340 },
    workingHours: {
      monday: { start: '08:00', end: '20:00' },
      tuesday: { start: '08:00', end: '20:00' },
      wednesday: { start: '08:00', end: '20:00' },
      thursday: { start: '08:00', end: '20:00' },
      friday: { start: '08:00', end: '20:00' },
      saturday: { start: '09:00', end: '18:00' },
      sunday: null,
    },
    isActive: true,
    features: ['Парковка', 'Бассейн', 'Спортзал'],
    description: 'Современный филиал с бассейном и спортивным комплексом.',
  },
  {
    id: '3',
    name: 'Филиал Западный',
    address: 'ул. Ленина, д. 45',
    city: 'Москва',
    phone: '+7 (495) 345-67-89',
    whatsapp: '+74953456789',
    email: 'west@kidsacademy.ru',
    coordinates: { lat: 55.7450, lng: 37.5800 },
    workingHours: {
      monday: { start: '08:00', end: '20:00' },
      tuesday: { start: '08:00', end: '20:00' },
      wednesday: { start: '08:00', end: '20:00' },
      thursday: { start: '08:00', end: '20:00' },
      friday: { start: '08:00', end: '20:00' },
      saturday: { start: '09:00', end: '17:00' },
      sunday: null,
    },
    isActive: true,
    features: ['Парковка', 'Детская площадка'],
    description: 'Уютный филиал в тихом районе с акцентом на творческие направления.',
  },
];

// Mock Photos
const mockPhotos: Photo[] = [
  { id: '1', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Новогоднее представление', order: 1 },
  { id: '2', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Дед Мороз раздаёт подарки', order: 2 },
  { id: '3', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Хоровод вокруг ёлки', order: 3 },
  { id: '4', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Праздничное угощение', order: 4 },
  { id: '5', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Групповое фото', order: 5 },
  { id: '6', url: '/placeholder.svg', thumbnailUrl: '/placeholder.svg', caption: 'Награждение', order: 6 },
];

// Mock Albums (expanded)
export const mockAlbums: Album[] = [
  {
    id: '1',
    title: 'Новогодний утренник 2025',
    description: 'Фотографии с праздничного новогоднего утренника. Волшебная атмосфера, подарки и весёлые игры!',
    coverImage: '/placeholder.svg',
    photos: mockPhotos,
    eventDate: new Date('2025-12-25'),
    createdBy: 'admin',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2025-12-26'),
  },
  {
    id: '2',
    title: 'Мастер-класс по лепке',
    description: 'Занятия в творческой студии — дети создают свои первые скульптуры.',
    coverImage: '/placeholder.svg',
    photos: mockPhotos.slice(0, 4),
    groupId: '1',
    eventDate: new Date('2026-01-05'),
    createdBy: 'teacher1',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2026-01-05'),
  },
  {
    id: '3',
    title: 'Соревнования по робототехнике',
    description: 'Наши юные инженеры на городских соревнованиях по робототехнике.',
    coverImage: '/placeholder.svg',
    photos: mockPhotos.slice(0, 5),
    eventDate: new Date('2026-01-10'),
    createdBy: 'teacher2',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2026-01-10'),
  },
  {
    id: '4',
    title: 'Урок английского с носителем',
    description: 'Интерактивное занятие с преподавателем из Великобритании.',
    coverImage: '/placeholder.svg',
    photos: mockPhotos.slice(0, 3),
    eventDate: new Date('2026-01-08'),
    createdBy: 'teacher3',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2026-01-08'),
  },
  {
    id: '5',
    title: 'День открытых дверей',
    description: 'Фотоотчёт с дня открытых дверей в Центральном филиале.',
    coverImage: '/placeholder.svg',
    photos: mockPhotos,
    eventDate: new Date('2026-01-15'),
    createdBy: 'admin',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2026-01-15'),
  },
  {
    id: '6',
    title: 'Осенний праздник',
    description: 'Праздник урожая в детском саду.',
    coverImage: '/placeholder.svg',
    photos: mockPhotos.slice(0, 4),
    eventDate: new Date('2025-10-15'),
    createdBy: 'teacher1',
    isPublic: true,
    isApproved: true,
    createdAt: new Date('2025-10-15'),
  },
];

// Mock FAQ
export const mockFAQ: FAQEntry[] = [
  {
    id: '1',
    question: 'Как записаться на пробное занятие?',
    answer: 'Вы можете записаться на пробное занятие через форму на сайте, по телефону или написав нам в WhatsApp. Первое пробное занятие бесплатное!',
    category: 'enrollment',
    keywords: ['запись', 'пробное', 'занятие', 'бесплатно'],
    isActive: true,
    order: 1,
  },
  {
    id: '2',
    question: 'Какие формы оплаты вы принимаете?',
    answer: 'Мы принимаем оплату наличными, банковскими картами, а также безналичный расчёт для юридических лиц. Возможна оплата материнским капиталом.',
    category: 'payment',
    keywords: ['оплата', 'карта', 'наличные', 'материнский капитал'],
    isActive: true,
    order: 2,
  },
  {
    id: '3',
    question: 'Какой размер групп?',
    answer: 'В наших группах занимается от 4 до 8 детей в зависимости от программы. Это позволяет уделить внимание каждому ребёнку.',
    category: 'classes',
    keywords: ['группа', 'размер', 'дети', 'количество'],
    isActive: true,
    order: 3,
  },
  {
    id: '4',
    question: 'Есть ли скидки при оплате за несколько месяцев?',
    answer: 'Да! При оплате за 3 месяца — скидка 5%, за 6 месяцев — 10%, за год — 15%. Также действуют скидки для многодетных семей и при посещении нескольких программ.',
    category: 'payment',
    keywords: ['скидка', 'оплата', 'месяц', 'год'],
    isActive: true,
    order: 4,
  },
  {
    id: '5',
    question: 'Можно ли перенести занятие?',
    answer: 'Да, занятие можно перенести, предупредив нас не менее чем за 24 часа. Перенос возможен в течение текущего месяца при наличии свободных мест в группе.',
    category: 'classes',
    keywords: ['перенос', 'отмена', 'занятие'],
    isActive: true,
    order: 5,
  },
];

// Mock Calendar Events
export const mockCalendarEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Английский язык',
    description: 'Занятие с носителем языка',
    startTime: new Date('2026-01-20T10:00:00'),
    endTime: new Date('2026-01-20T10:45:00'),
    type: 'lesson',
    color: 'yellow',
    teacherId: 'teacher1',
    location: 'Кабинет 5',
  },
  {
    id: '2',
    title: 'Подготовка к школе',
    startTime: new Date('2026-01-20T11:00:00'),
    endTime: new Date('2026-01-20T12:00:00'),
    type: 'lesson',
    color: 'cyan',
    teacherId: 'teacher2',
    location: 'Кабинет 3',
  },
  {
    id: '3',
    title: 'Сдать домашнее задание',
    startTime: new Date('2026-01-21T00:00:00'),
    endTime: new Date('2026-01-21T23:59:00'),
    type: 'homework',
    color: 'pink',
  },
];

// Mock User (Current logged in)
export const mockCurrentUser: User = {
  id: 'parent1',
  email: 'parent@example.com',
  phone: '+7 (999) 123-45-67',
  firstName: 'Анна',
  lastName: 'Иванова',
  role: 'parent',
  createdAt: new Date('2024-09-01'),
  updatedAt: new Date('2026-01-15'),
};

// Features for home page
export const features = [
  {
    icon: 'Users',
    title: 'Опытные педагоги',
    description: 'Сертифицированные специалисты с многолетним опытом работы с детьми',
    color: 'cyan' as const,
  },
  {
    icon: 'Sparkles',
    title: 'Современные методики',
    description: 'Инновационные подходы к обучению, основанные на последних исследованиях',
    color: 'pink' as const,
  },
  {
    icon: 'Heart',
    title: 'Индивидуальный подход',
    description: 'Внимание к особенностям каждого ребёнка для максимального раскрытия потенциала',
    color: 'yellow' as const,
  },
  {
    icon: 'Shield',
    title: 'Безопасная среда',
    description: 'Комфортное и безопасное пространство для развития и творчества',
    color: 'green' as const,
  },
];

// Advantages for home page
export const advantages = [
  { value: '12+', label: 'лет опыта', description: 'Работаем с 2014 года' },
  { value: '3', label: 'филиала', description: 'Удобное расположение' },
  { value: '500+', label: 'учеников', description: 'Ежегодно обучаем' },
  { value: '50+', label: 'педагогов', description: 'Профессионалы своего дела' },
  { value: '15', label: 'программ', description: 'На любой возраст' },
  { value: '98%', label: 'родителей', description: 'Рекомендуют нас друзьям' },
];

// Testimonials
export const testimonials = [
  {
    id: '1',
    name: 'Елена М.',
    role: 'Мама Артёма, 5 лет',
    content: 'Сын с удовольствием ходит на занятия! За полгода научился читать и считать. Спасибо педагогам за терпение и профессионализм. Особенно нравится, что здесь к каждому ребёнку индивидуальный подход.',
    avatar: '/placeholder.svg',
    rating: 5,
    program: 'Подготовка к школе',
  },
  {
    id: '2',
    name: 'Дмитрий К.',
    role: 'Папа Софии, 7 лет',
    content: 'Отличная подготовка к школе. Дочь пошла в первый класс полностью готовой, учителя отмечают её успехи. Рекомендую всем родителям!',
    avatar: '/placeholder.svg',
    rating: 5,
    program: 'Подготовка к школе',
  },
  {
    id: '3',
    name: 'Мария С.',
    role: 'Мама Максима, 4 года',
    content: 'Прекрасная атмосфера и внимательные педагоги. Ребёнок каждый раз с нетерпением ждёт занятий. Очень нравится творческая студия — сын стал рисовать просто потрясающе!',
    avatar: '/placeholder.svg',
    rating: 5,
    program: 'Творческая студия',
  },
  {
    id: '4',
    name: 'Ольга Р.',
    role: 'Мама Анны, 8 лет',
    content: 'Дочь занимается английским уже 2 года. Прогресс потрясающий! Сдала Cambridge на отлично. Носители языка — это огромный плюс.',
    avatar: '/placeholder.svg',
    rating: 5,
    program: 'Английский язык',
  },
  {
    id: '5',
    name: 'Александр В.',
    role: 'Папа Никиты, 10 лет',
    content: 'Сын в восторге от робототехники! Уже участвует в соревнованиях и мечтает стать инженером. Преподаватели находят подход к каждому ребёнку.',
    avatar: '/placeholder.svg',
    rating: 5,
    program: 'Робототехника',
  },
];

// Mock Applications (for local storage)
export const mockApplications: Application[] = [];

// News categories for filter
export const newsCategories = [
  { id: 'all', label: 'Все' },
  { id: 'announcements', label: 'Объявления' },
  { id: 'events', label: 'Мероприятия' },
  { id: 'achievements', label: 'Достижения' },
  { id: 'tips', label: 'Советы' },
];

// Mock children for parent dashboard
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
