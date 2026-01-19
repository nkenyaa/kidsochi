import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ChevronRight, 
  ChevronLeft, 
  User,
  Trophy,
  Star,
  Check,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';

const mockAchievements = [
  { id: '1', title: 'Первые шаги', description: 'Добро пожаловать в Kids Academy!', icon: Sparkles, unlocked: true },
  { id: '2', title: 'Отличник', description: 'Выполните 10 заданий на отлично', icon: Star, unlocked: false },
  { id: '3', title: 'Чемпион', description: 'Станьте лучшим в группе', icon: Trophy, unlocked: false },
  { id: '4', title: 'Активист', description: 'Посетите 30 занятий', icon: Target, unlocked: false },
  { id: '5', title: 'Молния', description: 'Сдайте задание первым', icon: Zap, unlocked: false },
];

const StudentOnboarding = () => {
  const navigate = useNavigate();
  const { profile, completeOnboarding } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);

  const handleComplete = () => {
    completeOnboarding();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-pink/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-purple/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg relative z-10"
      >
        <GlassCard className="p-8">
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.1 }}
                    className="w-24 h-24 rounded-full bg-gradient-to-br from-accent-pink via-accent-purple to-accent-cyan mx-auto mb-4 flex items-center justify-center"
                  >
                    <span className="text-white font-display font-bold text-4xl">
                      {profile?.full_name?.[0] || 'У'}
                    </span>
                  </motion.div>
                  <h1 className="font-display text-2xl font-bold mb-2">
                    Привет, {profile?.full_name?.split(' ')[0] || 'Ученик'}! 👋
                  </h1>
                  <p className="text-muted-foreground">
                    Добро пожаловать в Kids Academy
                  </p>
                </div>

                <div className="space-y-4 py-6">
                  <div className="p-4 rounded-2xl bg-secondary/50">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-accent-cyan/20 flex items-center justify-center">
                        <User className="w-6 h-6 text-accent-cyan" />
                      </div>
                      <div>
                        <p className="font-semibold">Твой профиль</p>
                        <p className="text-sm text-muted-foreground">Группа "Звёздочки"</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-accent-pink/10 text-center">
                      <p className="text-2xl font-bold text-accent-pink">12</p>
                      <p className="text-xs text-muted-foreground">Занятий</p>
                    </div>
                    <div className="p-4 rounded-xl bg-accent-yellow/10 text-center">
                      <p className="text-2xl font-bold text-accent-yellow">5</p>
                      <p className="text-xs text-muted-foreground">Заданий</p>
                    </div>
                    <div className="p-4 rounded-xl bg-accent-green/10 text-center">
                      <p className="text-2xl font-bold text-accent-green">1</p>
                      <p className="text-xs text-muted-foreground">Награда</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setCurrentStep(1)}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-accent-pink to-accent-purple text-white font-semibold flex items-center justify-center gap-2"
                >
                  <span>Посмотреть награды</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-yellow to-accent-pink mx-auto mb-4 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2">Твои достижения</h2>
                  <p className="text-muted-foreground">
                    Собирай награды за успехи в учёбе!
                  </p>
                </div>

                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {mockAchievements.map((achievement, index) => {
                    const Icon = achievement.icon;
                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-2xl border-2 ${
                          achievement.unlocked
                            ? 'border-accent-yellow bg-accent-yellow/10'
                            : 'border-border bg-secondary/30 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            achievement.unlocked
                              ? 'bg-gradient-to-br from-accent-yellow to-accent-pink'
                              : 'bg-secondary'
                          }`}>
                            <Icon className={`w-6 h-6 ${achievement.unlocked ? 'text-white' : 'text-muted-foreground'}`} />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold">{achievement.title}</p>
                            <p className="text-sm text-muted-foreground">{achievement.description}</p>
                          </div>
                          {achievement.unlocked && (
                            <div className="w-8 h-8 rounded-full bg-accent-green flex items-center justify-center">
                              <Check className="w-5 h-5 text-white" />
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={() => setCurrentStep(0)}
                    className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Назад</span>
                  </button>

                  <button
                    onClick={handleComplete}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-pink to-accent-purple text-white font-semibold"
                  >
                    <span>Начать учиться!</span>
                    <Sparkles className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default StudentOnboarding;
