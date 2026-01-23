import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { z } from 'zod';
import { 
  Mail, 
  Lock, 
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Check,
  X,
  Gift,
} from 'lucide-react';
import { ChildSelectionStep } from '@/components/auth/ChildSelectionStep';
import { supabase } from '@/integrations/supabase/client';

// Validation schemas
const emailSchema = z.string().email('Некорректный email адрес');
const passwordSchema = z.string()
  .min(8, 'Минимум 8 символов')
  .max(128, 'Максимум 128 символов')
  .regex(/[a-z]/, 'Должна быть хотя бы одна строчная буква')
  .regex(/[A-Z]/, 'Должна быть хотя бы одна заглавная буква')
  .regex(/[0-9]/, 'Должна быть хотя бы одна цифра')
  .regex(/[^a-zA-Z0-9]/, 'Должен быть хотя бы один специальный символ');
const nameSchema = z.string().min(2, 'Минимум 2 символа');

// Password strength checker
const getPasswordStrength = (password: string): { score: number; requirements: { label: string; met: boolean }[] } => {
  const requirements = [
    { label: 'Минимум 8 символов', met: password.length >= 8 },
    { label: 'Строчная буква (a-z)', met: /[a-z]/.test(password) },
    { label: 'Заглавная буква (A-Z)', met: /[A-Z]/.test(password) },
    { label: 'Цифра (0-9)', met: /[0-9]/.test(password) },
    { label: 'Специальный символ (!@#$...)', met: /[^a-zA-Z0-9]/.test(password) },
  ];
  const score = requirements.filter(r => r.met).length;
  return { score, requirements };
};

type AuthMode = 'login' | 'signup';
type AuthStep = 'credentials' | 'child-selection';

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, isAuthenticated, isLoading: authLoading, role } = useAuth();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [step, setStep] = useState<AuthStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newUserId, setNewUserId] = useState<string | null>(null);
  
  // Invitation handling
  const invitationToken = searchParams.get('invite');
  const [invitationInfo, setInvitationInfo] = useState<{
    childName: string;
    email: string;
  } | null>(null);
  const [loadingInvitation, setLoadingInvitation] = useState(!!invitationToken);

  // Load invitation info if token is present
  useEffect(() => {
    if (invitationToken) {
      setMode('signup'); // Force signup mode for invitations
      loadInvitationInfo(invitationToken);
    }
  }, [invitationToken]);

  const loadInvitationInfo = async (token: string) => {
    try {
      setLoadingInvitation(true);
      
      // We need to query via an edge function or public endpoint since RLS might block
      // For now, we'll just proceed with the invitation flow
      // The backend will validate the token during registration
      
      // Check the invitation via an unauthenticated query
      const { data, error } = await supabase
        .from('parent_invitations')
        .select(`
          email,
          status,
          expires_at,
          children:child_id (full_name)
        `)
        .eq('token', token)
        .eq('status', 'pending')
        .single();

      if (error || !data) {
        console.log('Invitation not found or expired');
        toast.error('Приглашение не найдено или срок действия истёк');
        // Remove invalid token from URL
        navigate('/auth', { replace: true });
        return;
      }

      const expiresAt = new Date(data.expires_at);
      if (expiresAt < new Date()) {
        toast.error('Срок действия приглашения истёк');
        navigate('/auth', { replace: true });
        return;
      }

      setInvitationInfo({
        childName: (data.children as any)?.full_name || 'вашего ребёнка',
        email: data.email,
      });
      setEmail(data.email);
      
    } catch (err) {
      console.error('Error loading invitation:', err);
    } finally {
      setLoadingInvitation(false);
    }
  };

  // Redirect if already authenticated (skip if we're in child selection step)
  useEffect(() => {
    if (isAuthenticated && !authLoading && step !== 'child-selection') {
      const onboardingRoutes: Record<string, string> = {
        parent: '/onboarding/parent',
        student: '/onboarding/student',
        teacher: '/onboarding/teacher',
        admin: '/onboarding/admin',
        guest: '/dashboard',
      };
      navigate(onboardingRoutes[role] || '/dashboard');
    }
  }, [isAuthenticated, authLoading, role, navigate, step]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) {
      newErrors.email = emailResult.error.errors[0].message;
    }
    
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      newErrors.password = passwordResult.error.errors[0].message;
    }
    
    if (mode === 'signup') {
      const nameResult = nameSchema.safeParse(fullName);
      if (!nameResult.success) {
        newErrors.fullName = nameResult.error.errors[0].message;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setErrors({});
    
    try {
      if (mode === 'login') {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setErrors({ form: 'Неверный email или пароль' });
          } else if (error.message.includes('Email not confirmed')) {
            setErrors({ form: 'Email не подтверждён. Проверьте почту.' });
          } else {
            setErrors({ form: 'Ошибка входа. Попробуйте позже.' });
          }
        } else {
          toast.success('Добро пожаловать!');
        }
      } else {
        // Pass invitation token if present
        const { error, userId } = await signUp(email, password, fullName, invitationToken || undefined);
        if (error) {
          if (error.message.includes('already registered')) {
            setErrors({ form: 'Пользователь с таким email уже существует' });
          } else {
            setErrors({ form: 'Ошибка регистрации. Попробуйте позже.' });
          }
        } else if (userId) {
          // If registered via invitation, skip child selection (already linked)
          if (invitationToken) {
            toast.success('Регистрация успешна! Ваш ребёнок уже привязан к аккаунту.');
            navigate('/onboarding/parent');
          } else {
            // Store user ID for child selection
            setNewUserId(userId);
            // Show child selection step for new parents
            setStep('child-selection');
            toast.success('Регистрация успешна! Выберите ваших детей.');
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChildSelectionComplete = (selectedChildIds: string[]) => {
    toast.success(`Привязано детей: ${selectedChildIds.length}`);
    navigate('/onboarding/parent');
  };

  const handleChildSelectionSkip = () => {
    navigate('/onboarding/parent');
  };

  const toggleMode = () => {
    setMode(prev => prev === 'login' ? 'signup' : 'login');
    setStep('credentials');
    setErrors({});
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Child selection step
  if (step === 'child-selection' && newUserId) {
    return (
      <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-cyan/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-pink/10 rounded-full blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md relative z-10"
        >
          <GlassCard className="p-8">
            <ChildSelectionStep
              userId={newUserId}
              onComplete={handleChildSelectionComplete}
              onSkip={handleChildSelectionSkip}
            />
          </GlassCard>
        </motion.div>
      </div>
    );
  }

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
        className="w-full max-w-md relative z-10"
      >
        {/* Back button */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          aria-label="Вернуться на главную"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">На главную</span>
        </button>

        <GlassCard className="p-8">
          {/* Invitation banner */}
          {invitationInfo && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-xl bg-gradient-to-r from-accent-cyan/10 to-accent-pink/10 border border-primary/20"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Приглашение для родителя</p>
                  <p className="text-xs text-muted-foreground">
                    Ребёнок: <span className="font-medium text-foreground">{invitationInfo.childName}</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}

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
              {invitationInfo 
                ? 'Регистрация по приглашению' 
                : mode === 'login' 
                  ? 'Вход в систему' 
                  : 'Регистрация'}
            </h1>
            <p className="text-muted-foreground">
              {invitationInfo
                ? 'Заполните данные для создания аккаунта'
                : mode === 'login' 
                  ? 'Введите ваши данные для входа' 
                  : 'Создайте аккаунт для начала работы'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {mode === 'signup' && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Имя и фамилия</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="Иван Иванов"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="pl-10"
                        aria-invalid={!!errors.fullName}
                        aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      />
                    </div>
                    {errors.fullName && (
                      <p id="fullName-error" className="text-sm text-destructive">
                        {errors.fullName}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="text-sm text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Пароль</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="text-sm text-destructive">
                  {errors.password}
                </p>
              )}
              
              {/* Password strength indicator - only show on signup */}
              {mode === 'signup' && password.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 p-3 rounded-lg bg-muted/50 border border-border"
                >
                  {/* Strength bar */}
                  <div className="flex gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((level) => {
                      const strength = getPasswordStrength(password);
                      const isActive = level <= strength.score;
                      const getColor = () => {
                        if (!isActive) return 'bg-muted';
                        if (strength.score <= 2) return 'bg-destructive';
                        if (strength.score <= 3) return 'bg-yellow-500';
                        return 'bg-green-500';
                      };
                      return (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-colors ${getColor()}`}
                        />
                      );
                    })}
                  </div>
                  
                  {/* Requirements list */}
                  <div className="space-y-1">
                    {getPasswordStrength(password).requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 text-xs transition-colors ${
                          req.met ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
                        }`}
                      >
                        {req.met ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <X className="w-3 h-3" />
                        )}
                        <span>{req.label}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {errors.form && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg bg-destructive/10 border border-destructive/30"
              >
                <p className="text-sm text-destructive text-center">{errors.form}</p>
              </motion.div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full py-6 rounded-2xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:hover:scale-100"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  {mode === 'login' ? 'Вход...' : 'Регистрация...'}
                </>
              ) : (
                mode === 'login' ? 'Войти' : 'Зарегистрироваться'
              )}
            </Button>
          </form>

          {/* Toggle mode */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {mode === 'login' ? 'Ещё нет аккаунта?' : 'Уже есть аккаунт?'}
              <button
                onClick={toggleMode}
                className="ml-1 text-primary hover:underline font-medium"
              >
                {mode === 'login' ? 'Зарегистрироваться' : 'Войти'}
              </button>
            </p>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default Auth;
