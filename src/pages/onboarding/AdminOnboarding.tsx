import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ChevronRight, 
  MapPin,
  Users,
  Calendar,
  HelpCircle,
  FileCheck,
  Bell,
  Check,
  Circle,
  Shield,
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  status: 'pending' | 'in_progress' | 'completed';
  action: string;
}

const AdminOnboarding = () => {
  const navigate = useNavigate();
  const { profile, completeOnboarding } = useAuth();
  
  const [checklist, setChecklist] = useState<ChecklistItem[]>([
    { 
      id: 'branches', 
      title: 'Настроить филиалы', 
      description: 'Добавьте адреса и контакты филиалов',
      icon: MapPin, 
      status: 'pending',
      action: '/admin/branches'
    },
    { 
      id: 'groups', 
      title: 'Создать группы', 
      description: 'Настройте группы и возрастные категории',
      icon: Users, 
      status: 'pending',
      action: '/admin/users'
    },
    { 
      id: 'schedule', 
      title: 'Импорт расписания', 
      description: 'Загрузите или создайте расписание занятий',
      icon: Calendar, 
      status: 'pending',
      action: '/admin/schedule'
    },
    { 
      id: 'faq', 
      title: 'База знаний FAQ', 
      description: 'Наполните FAQ для AI-помощника',
      icon: HelpCircle, 
      status: 'pending',
      action: '/admin/faq'
    },
    { 
      id: 'consents', 
      title: 'Шаблоны согласий', 
      description: 'Настройте формы согласий родителей',
      icon: FileCheck, 
      status: 'pending',
      action: '/admin'
    },
    { 
      id: 'notifications', 
      title: 'Каналы уведомлений', 
      description: 'Настройте email, push и SMS рассылки',
      icon: Bell, 
      status: 'pending',
      action: '/admin/notifications'
    },
  ]);

  const completedCount = checklist.filter(item => item.status === 'completed').length;
  const progress = (completedCount / checklist.length) * 100;

  const toggleItem = (id: string) => {
    setChecklist(prev => prev.map(item => {
      if (item.id === id) {
        const newStatus = item.status === 'completed' ? 'pending' : 'completed';
        return { ...item, status: newStatus };
      }
      return item;
    }));
  };

  const handleComplete = () => {
    completeOnboarding();
    navigate('/admin');
  };

  const handleSkip = () => {
    completeOnboarding();
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh p-4 md:p-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-purple/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-cyan/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto relative z-10"
      >
        <GlassCard className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-purple to-violet-600 mx-auto mb-4 flex items-center justify-center"
            >
              <Shield className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="font-display text-2xl font-bold mb-2">
              Добро пожаловать, {profile?.full_name?.split(' ')[0] || 'Администратор'}!
            </h1>
            <p className="text-muted-foreground">
              Настройте систему для начала работы
            </p>
          </div>

          {/* Progress */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Прогресс настройки</span>
              <span className="text-sm text-muted-foreground">
                {completedCount} из {checklist.length}
              </span>
            </div>
            <div className="h-3 rounded-full bg-secondary overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-accent-purple to-accent-cyan rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Checklist */}
          <div className="space-y-3 mb-8">
            {checklist.map((item, index) => {
              const Icon = item.icon;
              const isCompleted = item.status === 'completed';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    isCompleted
                      ? 'border-accent-green bg-accent-green/10'
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleItem(item.id)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isCompleted
                          ? 'bg-accent-green text-white'
                          : 'bg-secondary text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    
                    <div className="flex-1">
                      <p className={`font-semibold ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                        {item.title}
                      </p>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>

                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isCompleted ? 'bg-accent-green/20' : 'bg-secondary'
                    }`}>
                      <Icon className={`w-5 h-5 ${isCompleted ? 'text-accent-green' : 'text-muted-foreground'}`} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Info box */}
          <div className="p-4 rounded-xl bg-accent-purple/10 border border-accent-purple/30 mb-8">
            <p className="text-sm text-center">
              <span className="font-medium">💡 Подсказка:</span> Вы можете пропустить настройку сейчас и вернуться к ней позже из панели администратора.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleSkip}
              className="px-6 py-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              Пропустить
            </button>

            <button
              onClick={handleComplete}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-purple to-violet-600 text-white font-semibold hover:scale-105 transition-all"
            >
              <span>Перейти в панель</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default AdminOnboarding;
