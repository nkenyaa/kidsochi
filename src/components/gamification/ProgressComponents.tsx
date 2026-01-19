import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Sparkles, TrendingUp, Star, Flame, Zap } from 'lucide-react';
import {
  getLevelTitle,
  rarityColors,
  rarityLabels,
  type Badge,
  type StudentProgress,
} from '@/data/gamification-store';

// XP Progress Bar
interface XPProgressBarProps {
  currentXP: number;
  xpToNext: number;
  level: number;
  className?: string;
  showLabel?: boolean;
}

export const XPProgressBar: React.FC<XPProgressBarProps> = ({
  currentXP,
  xpToNext,
  level,
  className,
  showLabel = true,
}) => {
  const progress = (currentXP / xpToNext) * 100;
  const levelTitle = getLevelTitle(level);

  return (
    <div className={cn('space-y-2', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">Уровень {level}</span>
            <span className="text-muted-foreground">· {levelTitle}</span>
          </div>
          <span className="text-muted-foreground">
            {currentXP} / {xpToNext} XP
          </span>
        </div>
      )}
      <div className="relative h-3 bg-secondary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-pink rounded-full"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
      </div>
    </div>
  );
};

// Level Badge
interface LevelBadgeProps {
  level: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({
  level,
  size = 'md',
  className,
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        'relative flex items-center justify-center rounded-full font-bold text-white',
        'bg-gradient-to-br from-accent-cyan via-accent-purple to-accent-pink',
        'shadow-lg shadow-accent-purple/30',
        sizeClasses[size],
        className
      )}
    >
      <span className="relative z-10">{level}</span>
      <div className="absolute inset-0 rounded-full bg-gradient-to-t from-black/20 to-transparent" />
    </motion.div>
  );
};

// Streak Counter
interface StreakCounterProps {
  streak: number;
  longestStreak: number;
  className?: string;
}

export const StreakCounter: React.FC<StreakCounterProps> = ({
  streak,
  longestStreak,
  className,
}) => {
  const isHot = streak >= 5;
  const isOnFire = streak >= 10;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex items-center gap-3 p-4 rounded-2xl',
        isOnFire
          ? 'bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20'
          : isHot
          ? 'bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20'
          : 'bg-secondary/50',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center w-12 h-12 rounded-xl',
          isOnFire
            ? 'bg-gradient-to-br from-orange-500 to-red-500'
            : isHot
            ? 'bg-gradient-to-br from-amber-400 to-orange-500'
            : 'bg-secondary'
        )}
      >
        <Flame
          className={cn(
            'w-6 h-6',
            isOnFire || isHot ? 'text-white' : 'text-muted-foreground'
          )}
        />
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-foreground">{streak}</span>
          <span className="text-sm text-muted-foreground">дней</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Рекорд: {longestStreak} дней
        </p>
      </div>
      {isOnFire && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-auto text-2xl"
        >
          🔥
        </motion.div>
      )}
    </motion.div>
  );
};

// Badge Card
interface BadgeCardProps {
  badge: Badge;
  onClick?: () => void;
  className?: string;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({
  badge,
  onClick,
  className,
}) => {
  const isUnlocked = !!badge.unlockedAt;
  const hasProgress = badge.maxProgress && badge.progress !== undefined;
  const progressPercent = hasProgress
    ? (badge.progress! / badge.maxProgress!) * 100
    : 0;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'relative p-4 rounded-2xl cursor-pointer transition-all',
        isUnlocked
          ? 'bg-gradient-to-br ' + rarityColors[badge.rarity] + ' text-white shadow-lg'
          : 'bg-secondary/50 text-muted-foreground',
        className
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          'text-3xl mb-3',
          !isUnlocked && 'grayscale opacity-50'
        )}
      >
        {badge.icon}
      </div>

      {/* Title */}
      <h4 className={cn('font-semibold text-sm', !isUnlocked && 'text-foreground')}>
        {badge.name}
      </h4>

      {/* Description */}
      <p className={cn('text-xs mt-1', isUnlocked ? 'text-white/80' : 'text-muted-foreground')}>
        {badge.description}
      </p>

      {/* Progress bar for locked badges with progress */}
      {!isUnlocked && hasProgress && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span>{badge.progress} / {badge.maxProgress}</span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              className="h-full bg-gradient-to-r from-accent-cyan to-accent-purple rounded-full"
            />
          </div>
        </div>
      )}

      {/* Rarity label */}
      {isUnlocked && (
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/20 text-xs">
          {rarityLabels[badge.rarity]}
        </div>
      )}

      {/* Lock overlay */}
      {!isUnlocked && !hasProgress && (
        <div className="absolute inset-0 rounded-2xl bg-background/5 flex items-center justify-center">
          <div className="text-2xl opacity-30">🔒</div>
        </div>
      )}
    </motion.div>
  );
};

// Badge Grid
interface BadgeGridProps {
  badges: Badge[];
  onBadgeClick?: (badge: Badge) => void;
  className?: string;
}

export const BadgeGrid: React.FC<BadgeGridProps> = ({
  badges,
  onBadgeClick,
  className,
}) => {
  const unlockedBadges = badges.filter((b) => b.unlockedAt);
  const inProgressBadges = badges.filter((b) => !b.unlockedAt && b.progress);
  const lockedBadges = badges.filter((b) => !b.unlockedAt && !b.progress);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Unlocked */}
      {unlockedBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            Полученные ({unlockedBadges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {unlockedBadges.map((badge) => (
              <BadgeCard
                key={badge.id}
                badge={badge}
                onClick={() => onBadgeClick?.(badge)}
              />
            ))}
          </div>
        </div>
      )}

      {/* In Progress */}
      {inProgressBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            В процессе ({inProgressBadges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {inProgressBadges.map((badge) => (
              <BadgeCard
                key={badge.id}
                badge={badge}
                onClick={() => onBadgeClick?.(badge)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Locked */}
      {lockedBadges.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">
            Недоступные ({lockedBadges.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {lockedBadges.map((badge) => (
              <BadgeCard
                key={badge.id}
                badge={badge}
                onClick={() => onBadgeClick?.(badge)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// XP Reward Animation (overlay)
interface XPRewardAnimationProps {
  amount: number;
  reason: string;
  isVisible: boolean;
  onComplete: () => void;
}

export const XPRewardAnimation: React.FC<XPRewardAnimationProps> = ({
  amount,
  reason,
  isVisible,
  onComplete,
}) => {
  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onComplete, 2500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -20 }}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className="relative px-6 py-4 rounded-2xl bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-pink text-white shadow-2xl shadow-accent-purple/40">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="absolute -top-3 -right-3"
            >
              <Sparkles className="w-8 h-8 text-accent-yellow" />
            </motion.div>
            
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', duration: 0.6 }}
              >
                <Zap className="w-8 h-8" />
              </motion.div>
              
              <div>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl font-bold"
                >
                  +{amount} XP
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-sm text-white/80"
                >
                  {reason}
                </motion.p>
              </div>
            </div>

            {/* Particle effects */}
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: 0,
                  scale: 1,
                  x: (i % 2 === 0 ? 1 : -1) * (30 + i * 10),
                  y: -20 - i * 10,
                }}
                transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }}
                className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-accent-yellow"
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Level Up Animation
interface LevelUpAnimationProps {
  newLevel: number;
  isVisible: boolean;
  onComplete: () => void;
}

export const LevelUpAnimation: React.FC<LevelUpAnimationProps> = ({
  newLevel,
  isVisible,
  onComplete,
}) => {
  React.useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onComplete}
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: 'spring', duration: 0.8 }}
            className="relative"
          >
            {/* Glow effect */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-accent-cyan via-accent-purple to-accent-pink blur-3xl opacity-50 scale-150" />
            
            {/* Main content */}
            <div className="relative flex flex-col items-center gap-4 p-8 rounded-3xl bg-gradient-to-br from-accent-cyan via-accent-purple to-accent-pink text-white">
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2"
              >
                <TrendingUp className="w-6 h-6" />
                <span className="text-lg font-medium">Новый уровень!</span>
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center"
              >
                <span className="text-5xl font-bold">{newLevel}</span>
              </motion.div>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-xl font-semibold"
              >
                {getLevelTitle(newLevel)}
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="text-sm text-white/70"
              >
                Нажмите, чтобы продолжить
              </motion.div>
            </div>

            {/* Stars */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  x: Math.cos((i / 8) * Math.PI * 2) * 120,
                  y: Math.sin((i / 8) * Math.PI * 2) * 120,
                }}
                transition={{
                  delay: 0.8 + i * 0.1,
                  duration: 1.5,
                  repeat: Infinity,
                  repeatDelay: 1,
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <Star className="w-6 h-6 text-accent-yellow fill-accent-yellow" />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
