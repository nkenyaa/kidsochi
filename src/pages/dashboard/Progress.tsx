import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Target,
  History,
  Flame,
  ChevronRight,
  Sparkles,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { GlassBottomNav } from '@/components/ui/glass-bottom-nav';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  XPProgressBar,
  LevelBadge,
  StreakCounter,
  BadgeGrid,
  QuestList,
  XPRewardAnimation,
  LevelUpAnimation,
} from '@/components/gamification';
import { useAuth } from '@/contexts/AuthContext';
import {
  gamificationStore,
  getLevelTitle,
  xpCategoryLabels,
  xpCategoryColors,
  type Quest,
} from '@/data/gamification-store';
import { cn } from '@/lib/utils';

type ActiveTab = 'progress' | 'quests' | 'badges' | 'history';

const Progress = () => {
  const { user, selectedChild } = useAuth();
  const studentId = selectedChild?.id || 'student-1';
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('progress');
  const [progress, setProgress] = useState(() => gamificationStore.getProgress(studentId));
  
  // Animation states
  const [xpReward, setXpReward] = useState<{ amount: number; reason: string } | null>(null);
  const [levelUp, setLevelUp] = useState<number | null>(null);

  const refreshProgress = useCallback(() => {
    setProgress(gamificationStore.getProgress(studentId));
  }, [studentId]);

  const handleCompleteQuest = (quest: Quest) => {
    const result = gamificationStore.completeQuest(studentId, quest.id);
    if (result) {
      setXpReward({ amount: result.xpAwarded, reason: `Квест "${quest.title}"` });
      refreshProgress();
    }
  };

  const handleXPAnimationComplete = () => {
    setXpReward(null);
  };

  const handleLevelUpComplete = () => {
    setLevelUp(null);
  };

  // Stats for overview
  const unlockedBadges = progress.badges.filter((b) => b.unlockedAt).length;
  const completedQuests = progress.quests.filter((q) => q.completedAt).length;
  const activeQuests = progress.quests.filter((q) => !q.completedAt).length;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="glass-strong safe-top sticky top-0 z-40 px-4 py-4">
        <div className="flex items-center gap-4">
          <LevelBadge level={progress.level} size="lg" />
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-lg font-bold text-foreground">
              Мой прогресс
            </h1>
            <p className="text-sm text-muted-foreground">
              {getLevelTitle(progress.level)} · {progress.totalXP} XP
            </p>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-semibold">{progress.streak}</span>
          </div>
        </div>

        {/* XP Progress */}
        <div className="mt-4">
          <XPProgressBar
            currentXP={progress.currentLevelXP}
            xpToNext={progress.xpToNextLevel}
            level={progress.level}
            showLabel={false}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Уровень {progress.level}</span>
            <span>
              {progress.currentLevelXP} / {progress.xpToNextLevel} XP
            </span>
            <span>Уровень {progress.level + 1}</span>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ActiveTab)}
        className="w-full"
      >
        <div className="sticky top-[140px] z-30 bg-background/80 backdrop-blur-xl border-b border-border">
          <TabsList className="w-full justify-start px-4 h-12 bg-transparent rounded-none overflow-x-auto">
            <TabsTrigger
              value="progress"
              className="data-[state=active]:bg-secondary gap-2"
            >
              <TrendingUp className="w-4 h-4" />
              Обзор
            </TabsTrigger>
            <TabsTrigger
              value="quests"
              className="data-[state=active]:bg-secondary gap-2"
            >
              <Target className="w-4 h-4" />
              Квесты
              {activeQuests > 0 && (
                <Badge variant="secondary" className="h-5 min-w-5 ml-1">
                  {activeQuests}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="badges"
              className="data-[state=active]:bg-secondary gap-2"
            >
              <Trophy className="w-4 h-4" />
              Значки
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-secondary gap-2"
            >
              <History className="w-4 h-4" />
              История
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Overview */}
        <TabsContent value="progress" className="p-4 space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <GlassCard className="p-4 text-center">
              <div className="text-3xl mb-1">🏆</div>
              <p className="text-2xl font-bold text-foreground">{unlockedBadges}</p>
              <p className="text-xs text-muted-foreground">Значков</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <div className="text-3xl mb-1">✅</div>
              <p className="text-2xl font-bold text-foreground">{completedQuests}</p>
              <p className="text-xs text-muted-foreground">Квестов</p>
            </GlassCard>
            <GlassCard className="p-4 text-center">
              <div className="text-3xl mb-1">⚡</div>
              <p className="text-2xl font-bold text-foreground">{progress.totalXP}</p>
              <p className="text-xs text-muted-foreground">Всего XP</p>
            </GlassCard>
          </div>

          {/* Streak */}
          <StreakCounter
            streak={progress.streak}
            longestStreak={progress.longestStreak}
          />

          {/* Active quests preview */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">Активные квесты</h3>
              <button
                onClick={() => setActiveTab('quests')}
                className="text-sm text-primary flex items-center gap-1"
              >
                Все <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <QuestList
              quests={progress.quests.filter((q) => !q.completedAt).slice(0, 2)}
              onCompleteQuest={handleCompleteQuest}
            />
          </div>

          {/* Recent badges */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-foreground">Последние значки</h3>
              <button
                onClick={() => setActiveTab('badges')}
                className="text-sm text-primary flex items-center gap-1"
              >
                Все <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {progress.badges
                .filter((b) => b.unlockedAt)
                .slice(0, 4)
                .map((badge) => (
                  <motion.div
                    key={badge.id}
                    className="flex-shrink-0 w-20 text-center"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div
                      className={cn(
                        'w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-3xl mb-2 bg-gradient-to-br shadow-lg',
                        'from-slate-400 to-slate-500'
                      )}
                    >
                      {badge.icon}
                    </div>
                    <p className="text-xs text-foreground font-medium truncate">
                      {badge.name}
                    </p>
                  </motion.div>
                ))}
            </div>
          </div>

          {/* Motivational message */}
          <GlassCard className="p-4 bg-gradient-to-r from-accent-cyan/5 to-accent-purple/5 border-accent-purple/20">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-accent-purple" />
              <div>
                <p className="font-medium text-foreground">Так держать! 💪</p>
                <p className="text-sm text-muted-foreground">
                  До следующего уровня осталось{' '}
                  {progress.xpToNextLevel - progress.currentLevelXP} XP
                </p>
              </div>
            </div>
          </GlassCard>
        </TabsContent>

        {/* Quests */}
        <TabsContent value="quests" className="p-4">
          <div className="mb-4">
            <h2 className="font-semibold text-foreground mb-1">Еженедельные квесты</h2>
            <p className="text-sm text-muted-foreground">
              Выполняй задания и получай XP
            </p>
          </div>
          <QuestList
            quests={progress.quests}
            onCompleteQuest={handleCompleteQuest}
          />
        </TabsContent>

        {/* Badges */}
        <TabsContent value="badges" className="p-4">
          <div className="mb-4">
            <h2 className="font-semibold text-foreground mb-1">Коллекция значков</h2>
            <p className="text-sm text-muted-foreground">
              {unlockedBadges} из {progress.badges.length} открыто
            </p>
          </div>
          <BadgeGrid badges={progress.badges} />
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="p-4">
          <div className="mb-4">
            <h2 className="font-semibold text-foreground mb-1">История XP</h2>
            <p className="text-sm text-muted-foreground">
              Последние начисления
            </p>
          </div>
          <div className="space-y-2">
            {progress.xpLog.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard className="p-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold',
                        xpCategoryColors[entry.category]
                      )}
                    >
                      +{entry.amount}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {entry.reason}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>{xpCategoryLabels[entry.category]}</span>
                        {entry.awardedBy && (
                          <>
                            <span>·</span>
                            <span>{entry.awardedBy}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {entry.awardedAt.toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Animations */}
      <XPRewardAnimation
        amount={xpReward?.amount || 0}
        reason={xpReward?.reason || ''}
        isVisible={!!xpReward}
        onComplete={handleXPAnimationComplete}
      />

      <LevelUpAnimation
        newLevel={levelUp || 0}
        isVisible={!!levelUp}
        onComplete={handleLevelUpComplete}
      />

      <GlassBottomNav />
    </div>
  );
};

export default Progress;
