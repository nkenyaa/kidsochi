import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ChevronRight, 
  ChevronLeft, 
  UserPlus, 
  QrCode, 
  MapPin, 
  Bell,
  Check,
  Mail,
  Smartphone,
  MessageSquare,
  Calendar,
  BookOpen,
  Newspaper,
  MessageCircle,
} from 'lucide-react';

const steps = [
  { id: 'children', title: 'Дети', icon: UserPlus },
  { id: 'branch', title: 'Филиал', icon: MapPin },
  { id: 'notifications', title: 'Уведомления', icon: Bell },
];

const ParentOnboarding = () => {
  const navigate = useNavigate();
  const { 
    children, 
    branches, 
    selectedChild, 
    selectedBranch,
    selectChild, 
    selectBranch,
    notificationPreferences,
    updateNotificationPreferences,
    completeOnboarding,
  } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [linkMethod, setLinkMethod] = useState<'existing' | 'invite' | null>(null);
  const [inviteCode, setInviteCode] = useState('');

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      completeOnboarding();
      navigate('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return selectedChild !== null || linkMethod === 'invite';
      case 1:
        return selectedBranch !== null;
      case 2:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-cyan/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-pink/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg relative z-10"
      >
        <GlassCard className="p-8">
          {/* Progress */}
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;

              return (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-accent-green text-white'
                        : isActive
                        ? 'bg-accent-cyan text-white'
                        : 'bg-secondary text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 h-1 mx-2 rounded-full transition-colors ${
                        index < currentStep ? 'bg-accent-green' : 'bg-border'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Step 1: Children */}
              {currentStep === 0 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="font-display text-2xl font-bold mb-2">Ваши дети</h2>
                    <p className="text-muted-foreground">
                      Выберите ребёнка или добавьте нового
                    </p>
                  </div>

                  {/* Existing children */}
                  {children.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-muted-foreground">Привязанные дети</p>
                      {children.map((child) => (
                        <button
                          key={child.id}
                          onClick={() => {
                            selectChild(child);
                            setLinkMethod(null);
                          }}
                          className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
                            selectedChild?.id === child.id
                              ? 'border-accent-cyan bg-accent-cyan/10'
                              : 'border-border hover:border-muted-foreground/30'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-pink to-accent-purple flex items-center justify-center text-white font-bold">
                              {child.firstName[0]}
                            </div>
                            <div>
                              <p className="font-semibold">{child.firstName} {child.lastName}</p>
                              <p className="text-sm text-muted-foreground">
                                {Math.floor((Date.now() - child.birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} лет
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Add new child */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Добавить ребёнка</p>
                    
                    <button
                      onClick={() => {
                        setLinkMethod('invite');
                        selectChild(null);
                      }}
                      className={`w-full p-4 rounded-2xl border-2 border-dashed transition-all text-left ${
                        linkMethod === 'invite'
                          ? 'border-accent-cyan bg-accent-cyan/10'
                          : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                          <QrCode className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-semibold">Пригласительный код</p>
                          <p className="text-sm text-muted-foreground">
                            Введите код или отсканируйте QR
                          </p>
                        </div>
                      </div>
                    </button>

                    {linkMethod === 'invite' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 rounded-xl bg-secondary/50 space-y-3">
                          <input
                            type="text"
                            value={inviteCode}
                            onChange={(e) => setInviteCode(e.target.value)}
                            placeholder="Введите код приглашения"
                            className="w-full px-4 py-3 rounded-xl bg-background border-0 focus:ring-2 focus:ring-accent-cyan"
                          />
                          <button className="w-full py-3 rounded-xl border-2 border-dashed border-border hover:border-muted-foreground/30 flex items-center justify-center gap-2 text-muted-foreground">
                            <QrCode className="w-5 h-5" />
                            <span>Сканировать QR-код</span>
                          </button>
                          <p className="text-xs text-center text-muted-foreground">
                            * Функционал будет доступен после подключения бэкенда
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Branch */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="font-display text-2xl font-bold mb-2">Выбор филиала</h2>
                    <p className="text-muted-foreground">
                      Укажите удобный для вас филиал
                    </p>
                  </div>

                  <div className="space-y-3">
                    {branches.map((branch) => (
                      <button
                        key={branch.id}
                        onClick={() => selectBranch(branch)}
                        className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
                          selectedBranch?.id === branch.id
                            ? 'border-accent-cyan bg-accent-cyan/10'
                            : 'border-border hover:border-muted-foreground/30'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            selectedBranch?.id === branch.id 
                              ? 'bg-accent-cyan text-white' 
                              : 'bg-secondary text-muted-foreground'
                          }`}>
                            <MapPin className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-semibold">{branch.name}</p>
                            <p className="text-sm text-muted-foreground">{branch.address}</p>
                            <p className="text-sm text-muted-foreground mt-1">{branch.phone}</p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Notifications */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <div className="text-center mb-6">
                    <h2 className="font-display text-2xl font-bold mb-2">Уведомления</h2>
                    <p className="text-muted-foreground">
                      Настройте способы получения уведомлений
                    </p>
                  </div>

                  {/* Channels */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Каналы связи</p>
                    
                    {[
                      { key: 'email', icon: Mail, label: 'Email', desc: 'Важные уведомления' },
                      { key: 'push', icon: Smartphone, label: 'Push-уведомления', desc: 'Мгновенные оповещения' },
                      { key: 'sms', icon: MessageSquare, label: 'SMS', desc: 'Только срочные' },
                    ].map((channel) => (
                      <button
                        key={channel.key}
                        onClick={() => updateNotificationPreferences({ 
                          [channel.key]: !notificationPreferences[channel.key as keyof typeof notificationPreferences] 
                        })}
                        className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
                          notificationPreferences[channel.key as keyof typeof notificationPreferences]
                            ? 'border-accent-green bg-accent-green/10'
                            : 'border-border'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <channel.icon className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium">{channel.label}</p>
                              <p className="text-xs text-muted-foreground">{channel.desc}</p>
                            </div>
                          </div>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                            notificationPreferences[channel.key as keyof typeof notificationPreferences]
                              ? 'bg-accent-green text-white'
                              : 'bg-secondary'
                          }`}>
                            {notificationPreferences[channel.key as keyof typeof notificationPreferences] && (
                              <Check className="w-4 h-4" />
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Categories */}
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">Категории</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: 'homework', icon: BookOpen, label: 'Задания' },
                        { key: 'schedule', icon: Calendar, label: 'Расписание' },
                        { key: 'news', icon: Newspaper, label: 'Новости' },
                        { key: 'chat', icon: MessageCircle, label: 'Сообщения' },
                      ].map((cat) => (
                        <button
                          key={cat.key}
                          onClick={() => updateNotificationPreferences({ 
                            [cat.key]: !notificationPreferences[cat.key as keyof typeof notificationPreferences] 
                          })}
                        >
                          <Chip
                            variant={notificationPreferences[cat.key as keyof typeof notificationPreferences] ? 'cyan' : 'muted'}
                            size="lg"
                            icon={<cat.icon className="w-4 h-4" />}
                          >
                            {cat.label}
                          </Chip>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Назад</span>
            </button>

            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
            >
              <span>{currentStep === steps.length - 1 ? 'Начать' : 'Далее'}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default ParentOnboarding;
