// Gamification Store - XP, Levels, Badges, Quests, Streaks

// Types
export interface XPLogEntry {
  id: string;
  amount: number;
  reason: string;
  category: XPCategory;
  awardedBy?: string;
  awardedAt: Date;
}

export type XPCategory = 
  | 'homework' 
  | 'attendance' 
  | 'participation' 
  | 'achievement' 
  | 'quest' 
  | 'bonus';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: 'daily' | 'weekly' | 'special';
  category: XPCategory;
  progress: number;
  maxProgress: number;
  completedAt?: Date;
  expiresAt: Date;
}

export interface StudentProgress {
  studentId: string;
  totalXP: number;
  level: number;
  currentLevelXP: number;
  xpToNextLevel: number;
  streak: number;
  longestStreak: number;
  lastActivityDate: Date;
  badges: Badge[];
  xpLog: XPLogEntry[];
  quests: Quest[];
}

// Level thresholds - each level requires more XP
const LEVEL_THRESHOLDS = [
  0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, // 1-10
  4000, 5000, 6200, 7600, 9200, 11000, 13000, 15200, 17600, 20200, // 11-20
];

export const getLevelFromXP = (totalXP: number): { level: number; currentXP: number; xpToNext: number } => {
  let level = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    } else break;
  }
  
  const currentLevelStart = LEVEL_THRESHOLDS[level - 1] || 0;
  const nextLevelStart = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[level - 1] + 3000;
  
  return {
    level,
    currentXP: totalXP - currentLevelStart,
    xpToNext: nextLevelStart - currentLevelStart,
  };
};

// Level titles in Russian
export const getLevelTitle = (level: number): string => {
  if (level <= 3) return 'Новичок';
  if (level <= 6) return 'Ученик';
  if (level <= 10) return 'Знаток';
  if (level <= 15) return 'Мастер';
  if (level <= 20) return 'Эксперт';
  return 'Легенда';
};

// XP category labels
export const xpCategoryLabels: Record<XPCategory, string> = {
  homework: 'Домашнее задание',
  attendance: 'Посещаемость',
  participation: 'Активность',
  achievement: 'Достижение',
  quest: 'Квест',
  bonus: 'Бонус',
};

export const xpCategoryColors: Record<XPCategory, string> = {
  homework: 'bg-blue-500',
  attendance: 'bg-green-500',
  participation: 'bg-purple-500',
  achievement: 'bg-amber-500',
  quest: 'bg-cyan-500',
  bonus: 'bg-pink-500',
};

// Badge rarity colors
export const rarityColors: Record<Badge['rarity'], string> = {
  common: 'from-slate-400 to-slate-500',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-amber-400 to-orange-500',
};

export const rarityLabels: Record<Badge['rarity'], string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
};

// Mock badges
const allBadges: Badge[] = [
  { id: 'first-hw', name: 'Первые шаги', description: 'Сдать первое домашнее задание', icon: '📝', color: 'blue', rarity: 'common' },
  { id: 'hw-master', name: 'Мастер заданий', description: 'Сдать 10 заданий вовремя', icon: '✨', color: 'purple', rarity: 'rare', progress: 7, maxProgress: 10 },
  { id: 'streak-7', name: 'Неделя активности', description: '7 дней подряд без пропусков', icon: '🔥', color: 'orange', rarity: 'rare' },
  { id: 'streak-30', name: 'Месяц без перерыва', description: '30 дней подряд', icon: '🏆', color: 'gold', rarity: 'epic', progress: 12, maxProgress: 30 },
  { id: 'perfect-score', name: 'Отличник', description: 'Получить высший балл', icon: '⭐', color: 'yellow', rarity: 'rare' },
  { id: 'helper', name: 'Помощник', description: 'Помочь одногруппнику', icon: '🤝', color: 'green', rarity: 'common' },
  { id: 'creative', name: 'Творец', description: 'Создать творческий проект', icon: '🎨', color: 'pink', rarity: 'rare' },
  { id: 'bookworm', name: 'Книжный червь', description: 'Прочитать 5 книг', icon: '📚', color: 'brown', rarity: 'epic', progress: 3, maxProgress: 5 },
  { id: 'early-bird', name: 'Ранняя пташка', description: 'Прийти первым 5 раз', icon: '🐦', color: 'cyan', rarity: 'common', progress: 2, maxProgress: 5 },
  { id: 'superstar', name: 'Суперзвезда', description: 'Достичь 10 уровня', icon: '🌟', color: 'gold', rarity: 'legendary', progress: 0, maxProgress: 10 },
];

// Mock weekly quests
const generateWeeklyQuests = (): Quest[] => {
  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + (7 - weekEnd.getDay()));
  weekEnd.setHours(23, 59, 59, 999);

  return [
    {
      id: 'quest-hw-3',
      title: 'Трудолюбивый ученик',
      description: 'Сдать 3 домашних задания',
      xpReward: 50,
      type: 'weekly',
      category: 'homework',
      progress: 2,
      maxProgress: 3,
      expiresAt: weekEnd,
    },
    {
      id: 'quest-attend-5',
      title: 'Без пропусков',
      description: 'Посетить 5 занятий',
      xpReward: 40,
      type: 'weekly',
      category: 'attendance',
      progress: 4,
      maxProgress: 5,
      expiresAt: weekEnd,
    },
    {
      id: 'quest-participate',
      title: 'Активный участник',
      description: 'Ответить на уроке 3 раза',
      xpReward: 30,
      type: 'weekly',
      category: 'participation',
      progress: 1,
      maxProgress: 3,
      expiresAt: weekEnd,
    },
    {
      id: 'quest-streak',
      title: 'Огненная серия',
      description: 'Поддержать серию активности 5 дней',
      xpReward: 60,
      type: 'weekly',
      category: 'achievement',
      progress: 3,
      maxProgress: 5,
      expiresAt: weekEnd,
    },
  ];
};

// Mock XP log
const mockXPLog: XPLogEntry[] = [
  { id: '1', amount: 25, reason: 'Домашнее задание по математике', category: 'homework', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 2) },
  { id: '2', amount: 10, reason: 'Посещение занятия', category: 'attendance', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24) },
  { id: '3', amount: 15, reason: 'Активное участие на уроке', category: 'participation', awardedBy: 'Анна Петровна', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) },
  { id: '4', amount: 50, reason: 'Квест "Трудолюбивый ученик"', category: 'quest', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3) },
  { id: '5', amount: 30, reason: 'Помощь однокласснику', category: 'bonus', awardedBy: 'Мария Ивановна', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4) },
  { id: '6', amount: 25, reason: 'Домашнее задание по чтению', category: 'homework', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) },
  { id: '7', amount: 100, reason: 'Значок "Первые шаги"', category: 'achievement', awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) },
];

// Calculate total XP
const calculateTotalXP = (log: XPLogEntry[]): number => {
  return log.reduce((sum, entry) => sum + entry.amount, 0);
};

// Initial student progress
const createInitialProgress = (studentId: string): StudentProgress => {
  const xpLog = mockXPLog;
  const totalXP = calculateTotalXP(xpLog);
  const levelInfo = getLevelFromXP(totalXP);
  
  // Unlock some badges
  const badges = allBadges.map(badge => {
    if (badge.id === 'first-hw' || badge.id === 'helper') {
      return { ...badge, unlockedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) };
    }
    return badge;
  });

  return {
    studentId,
    totalXP,
    level: levelInfo.level,
    currentLevelXP: levelInfo.currentXP,
    xpToNextLevel: levelInfo.xpToNext,
    streak: 5,
    longestStreak: 12,
    lastActivityDate: new Date(),
    badges,
    xpLog,
    quests: generateWeeklyQuests(),
  };
};

// Storage key
const PROGRESS_KEY = 'kids_academy_student_progress';

// Load from localStorage
const loadProgress = (): Map<string, StudentProgress> => {
  try {
    const stored = localStorage.getItem(PROGRESS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      const map = new Map<string, StudentProgress>();
      Object.entries(parsed).forEach(([key, value]: [string, any]) => {
        map.set(key, {
          ...value,
          lastActivityDate: new Date(value.lastActivityDate),
          badges: value.badges.map((b: any) => ({
            ...b,
            unlockedAt: b.unlockedAt ? new Date(b.unlockedAt) : undefined,
          })),
          xpLog: value.xpLog.map((e: any) => ({
            ...e,
            awardedAt: new Date(e.awardedAt),
          })),
          quests: value.quests.map((q: any) => ({
            ...q,
            completedAt: q.completedAt ? new Date(q.completedAt) : undefined,
            expiresAt: new Date(q.expiresAt),
          })),
        });
      });
      return map;
    }
  } catch (e) {
    console.error('Failed to load progress', e);
  }
  return new Map();
};

// Store state
let progressMap = loadProgress();

// Persist helper
const persistProgress = () => {
  const obj: Record<string, StudentProgress> = {};
  progressMap.forEach((value, key) => {
    obj[key] = value;
  });
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(obj));
};

// Store operations
export const gamificationStore = {
  // Get student progress
  getProgress: (studentId: string): StudentProgress => {
    if (!progressMap.has(studentId)) {
      const initial = createInitialProgress(studentId);
      progressMap.set(studentId, initial);
      persistProgress();
    }
    return progressMap.get(studentId)!;
  },

  // Award XP
  awardXP: (
    studentId: string,
    amount: number,
    reason: string,
    category: XPCategory,
    awardedBy?: string
  ): { newXP: number; leveledUp: boolean; newLevel?: number } => {
    const progress = gamificationStore.getProgress(studentId);
    const oldLevel = progress.level;

    const entry: XPLogEntry = {
      id: `xp-${Date.now()}`,
      amount,
      reason,
      category,
      awardedBy,
      awardedAt: new Date(),
    };

    progress.xpLog = [entry, ...progress.xpLog];
    progress.totalXP += amount;
    progress.lastActivityDate = new Date();

    const levelInfo = getLevelFromXP(progress.totalXP);
    progress.level = levelInfo.level;
    progress.currentLevelXP = levelInfo.currentXP;
    progress.xpToNextLevel = levelInfo.xpToNext;

    const leveledUp = levelInfo.level > oldLevel;

    persistProgress();

    return {
      newXP: progress.totalXP,
      leveledUp,
      newLevel: leveledUp ? levelInfo.level : undefined,
    };
  },

  // Update streak
  updateStreak: (studentId: string): number => {
    const progress = gamificationStore.getProgress(studentId);
    const today = new Date();
    const lastActivity = new Date(progress.lastActivityDate);
    
    const daysDiff = Math.floor(
      (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff === 1) {
      progress.streak += 1;
      if (progress.streak > progress.longestStreak) {
        progress.longestStreak = progress.streak;
      }
    } else if (daysDiff > 1) {
      progress.streak = 1;
    }

    progress.lastActivityDate = today;
    persistProgress();

    return progress.streak;
  },

  // Unlock badge
  unlockBadge: (studentId: string, badgeId: string): Badge | null => {
    const progress = gamificationStore.getProgress(studentId);
    const badge = progress.badges.find((b) => b.id === badgeId);
    
    if (badge && !badge.unlockedAt) {
      badge.unlockedAt = new Date();
      persistProgress();
      return badge;
    }
    
    return null;
  },

  // Update badge progress
  updateBadgeProgress: (studentId: string, badgeId: string, progressValue: number): Badge | null => {
    const progress = gamificationStore.getProgress(studentId);
    const badge = progress.badges.find((b) => b.id === badgeId);
    
    if (badge && badge.maxProgress) {
      badge.progress = Math.min(progressValue, badge.maxProgress);
      if (badge.progress >= badge.maxProgress && !badge.unlockedAt) {
        badge.unlockedAt = new Date();
      }
      persistProgress();
      return badge;
    }
    
    return null;
  },

  // Complete quest
  completeQuest: (studentId: string, questId: string): { xpAwarded: number } | null => {
    const progress = gamificationStore.getProgress(studentId);
    const quest = progress.quests.find((q) => q.id === questId);
    
    if (quest && !quest.completedAt && quest.progress >= quest.maxProgress) {
      quest.completedAt = new Date();
      gamificationStore.awardXP(studentId, quest.xpReward, `Квест "${quest.title}"`, 'quest');
      persistProgress();
      return { xpAwarded: quest.xpReward };
    }
    
    return null;
  },

  // Update quest progress
  updateQuestProgress: (studentId: string, questId: string, progressValue: number): Quest | null => {
    const progress = gamificationStore.getProgress(studentId);
    const quest = progress.quests.find((q) => q.id === questId);
    
    if (quest && !quest.completedAt) {
      quest.progress = Math.min(progressValue, quest.maxProgress);
      persistProgress();
      return quest;
    }
    
    return null;
  },

  // Get all badges (for display)
  getAllBadges: (): Badge[] => allBadges,

  // Get leaderboard stats (private - only for admin)
  getLeaderboardStats: (): Array<{ studentId: string; name: string; level: number; totalXP: number }> => {
    const stats: Array<{ studentId: string; name: string; level: number; totalXP: number }> = [];
    progressMap.forEach((progress, studentId) => {
      stats.push({
        studentId,
        name: `Ученик ${studentId.slice(-4)}`, // Anonymized for privacy
        level: progress.level,
        totalXP: progress.totalXP,
      });
    });
    return stats.sort((a, b) => b.totalXP - a.totalXP);
  },
};

// Preset XP awards for teachers
export const presetXPAwards = [
  { label: 'Отличная работа на уроке', amount: 15, category: 'participation' as XPCategory },
  { label: 'Помощь одногруппнику', amount: 20, category: 'bonus' as XPCategory },
  { label: 'Творческий подход', amount: 25, category: 'achievement' as XPCategory },
  { label: 'Активное участие', amount: 10, category: 'participation' as XPCategory },
  { label: 'Прилежание', amount: 15, category: 'attendance' as XPCategory },
  { label: 'Особое достижение', amount: 50, category: 'achievement' as XPCategory },
];
