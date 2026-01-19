import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Shield, 
  ChevronRight,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';

interface RoleOption {
  role: UserRole;
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
  gradient: string;
}

const roleOptions: RoleOption[] = [
  {
    role: 'parent',
    icon: Users,
    title: 'Родитель',
    description: 'Следите за успехами ребёнка, расписанием и общайтесь с педагогами',
    color: 'cyan',
    gradient: 'from-accent-cyan to-blue-500',
  },
  {
    role: 'student',
    icon: GraduationCap,
    title: 'Ученик',
    description: 'Смотрите расписание, выполняйте задания и отслеживайте достижения',
    color: 'pink',
    gradient: 'from-accent-pink to-rose-500',
  },
  {
    role: 'teacher',
    icon: BookOpen,
    title: 'Педагог',
    description: 'Управляйте группами, создавайте задания и общайтесь с родителями',
    color: 'yellow',
    gradient: 'from-accent-yellow to-orange-500',
  },
  {
    role: 'admin',
    icon: Shield,
    title: 'Администратор',
    description: 'Полный контроль над системой: пользователи, филиалы, контент',
    color: 'purple',
    gradient: 'from-accent-purple to-violet-600',
  },
];

const Auth = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleLogin = async () => {
    if (!selectedRole) return;
    
    setIsLoading(true);
    
    // Simulate login delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    login(selectedRole);
    
    // Navigate to onboarding
    const onboardingRoutes: Record<UserRole, string> = {
      guest: '/',
      parent: '/onboarding/parent',
      student: '/onboarding/student',
      teacher: '/onboarding/teacher',
      admin: '/onboarding/admin',
    };
    
    navigate(onboardingRoutes[selectedRole]);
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
        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">На главную</span>
        </button>

        <GlassCard className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-cyan via-accent-pink to-accent-yellow flex items-center justify-center mx-auto mb-4"
            >
              <span className="text-white font-display font-bold text-3xl">K</span>
            </motion.div>
            <h1 className="font-display text-2xl font-bold text-foreground mb-2">
              Добро пожаловать
            </h1>
            <p className="text-muted-foreground">
              Выберите роль для входа в систему
            </p>
            
            {/* Dev mode badge */}
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-yellow/10 border border-accent-yellow/30">
              <Sparkles className="w-4 h-4 text-accent-yellow" />
              <span className="text-xs font-medium text-accent-yellow">
                Режим разработки
              </span>
            </div>
          </div>

          {/* Role selection */}
          <div className="space-y-3 mb-8">
            {roleOptions.map((option, index) => {
              const Icon = option.icon;
              const isSelected = selectedRole === option.role;

              return (
                <motion.button
                  key={option.role}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleRoleSelect(option.role)}
                  className={`w-full p-4 rounded-2xl border-2 transition-all duration-300 text-left group ${
                    isSelected
                      ? `border-accent-${option.color} bg-accent-${option.color}/10`
                      : 'border-border hover:border-muted-foreground/30 hover:bg-secondary/50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isSelected
                          ? `bg-gradient-to-br ${option.gradient}`
                          : 'bg-secondary group-hover:bg-muted'
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 transition-colors ${
                          isSelected ? 'text-white' : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-0.5">
                        {option.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {option.description}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 transition-all ${
                        isSelected
                          ? `text-accent-${option.color}`
                          : 'text-muted-foreground/50 group-hover:text-muted-foreground'
                      }`}
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Login button */}
          <AnimatePresence>
            {selectedRole && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
              >
                <button
                  onClick={handleLogin}
                  disabled={isLoading}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Вход...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Войти как {roleOptions.find(r => r.role === selectedRole)?.title.toLowerCase()}
                      </span>
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer */}
          <p className="text-xs text-center text-muted-foreground mt-6">
            Это демонстрационный режим. В продакшене будет
            <br />
            стандартная авторизация через email и пароль.
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default Auth;
