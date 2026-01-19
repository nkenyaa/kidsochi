import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, CheckCircle2, Sparkles, ChevronRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  xpCategoryLabels,
  xpCategoryColors,
  type Quest,
} from '@/data/gamification-store';

interface QuestCardProps {
  quest: Quest;
  onComplete?: () => void;
  className?: string;
}

export const QuestCard: React.FC<QuestCardProps> = ({
  quest,
  onComplete,
  className,
}) => {
  const isCompleted = !!quest.completedAt;
  const isReady = quest.progress >= quest.maxProgress && !isCompleted;
  const progressPercent = (quest.progress / quest.maxProgress) * 100;

  // Time remaining
  const now = new Date();
  const timeLeft = quest.expiresAt.getTime() - now.getTime();
  const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.ceil(timeLeft / (1000 * 60 * 60));

  const timeLabel =
    daysLeft > 1
      ? `${daysLeft} дней`
      : hoursLeft > 0
      ? `${hoursLeft} ч.`
      : 'Истекает';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className={className}
    >
      <GlassCard
        className={cn(
          'p-4 transition-all',
          isCompleted && 'bg-green-500/5 border-green-500/20',
          isReady && 'bg-accent-cyan/5 border-accent-cyan/20 animate-pulse'
        )}
      >
        <div className="flex items-start gap-4">
          {/* Category indicator */}
          <div
            className={cn(
              'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
              isCompleted
                ? 'bg-green-500 text-white'
                : isReady
                ? 'bg-gradient-to-br from-accent-cyan to-accent-purple text-white'
                : 'bg-secondary'
            )}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : isReady ? (
              <Sparkles className="w-6 h-6" />
            ) : (
              <span className="text-2xl">
                {quest.category === 'homework'
                  ? '📝'
                  : quest.category === 'attendance'
                  ? '✅'
                  : quest.category === 'participation'
                  ? '🙋'
                  : '⭐'}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold text-foreground">{quest.title}</h4>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {quest.description}
                </p>
              </div>
              
              {/* XP reward */}
              <Badge
                variant="secondary"
                className={cn(
                  'flex-shrink-0',
                  isCompleted
                    ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                    : 'bg-accent-cyan/10 text-accent-cyan'
                )}
              >
                +{quest.xpReward} XP
              </Badge>
            </div>

            {/* Progress */}
            {!isCompleted && (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">
                    {quest.progress} / {quest.maxProgress}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {timeLabel}
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    className={cn(
                      'h-full rounded-full',
                      isReady
                        ? 'bg-gradient-to-r from-accent-cyan to-accent-purple'
                        : 'bg-primary'
                    )}
                  />
                </div>
              </div>
            )}

            {/* Complete button */}
            {isReady && (
              <Button
                size="sm"
                className="mt-3 w-full bg-gradient-to-r from-accent-cyan to-accent-purple hover:opacity-90"
                onClick={onComplete}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Получить награду
              </Button>
            )}

            {/* Completed label */}
            {isCompleted && (
              <p className="mt-2 text-sm text-green-600 dark:text-green-400 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Выполнено
              </p>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

interface QuestListProps {
  quests: Quest[];
  onCompleteQuest?: (quest: Quest) => void;
  className?: string;
}

export const QuestList: React.FC<QuestListProps> = ({
  quests,
  onCompleteQuest,
  className,
}) => {
  const activeQuests = quests.filter((q) => !q.completedAt);
  const completedQuests = quests.filter((q) => q.completedAt);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Active quests */}
      {activeQuests.length > 0 && (
        <div className="space-y-3">
          {activeQuests.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onComplete={() => onCompleteQuest?.(quest)}
            />
          ))}
        </div>
      )}

      {/* Completed quests */}
      {completedQuests.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">
            Выполненные ({completedQuests.length})
          </h4>
          <div className="space-y-2">
            {completedQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} />
            ))}
          </div>
        </div>
      )}

      {activeQuests.length === 0 && completedQuests.length === 0 && (
        <GlassCard className="p-8 text-center">
          <span className="text-4xl mb-4 block">🎯</span>
          <p className="text-muted-foreground">Новые квесты скоро появятся!</p>
        </GlassCard>
      )}
    </div>
  );
};
