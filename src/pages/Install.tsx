import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  Smartphone,
  Share,
  Plus,
  Check,
  Wifi,
  BellRing,
  Zap,
  Chrome,
  Apple,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const features = [
  { icon: Zap, label: 'Быстрый доступ', desc: 'Открывается мгновенно с домашнего экрана' },
  { icon: Wifi, label: 'Работает офлайн', desc: 'Основные функции доступны без интернета' },
  { icon: BellRing, label: 'Уведомления', desc: 'Получайте push-уведомления о важном' },
];

const Install: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Detect platform
    const ua = navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsAndroid(/android/.test(ua));

    // Listen for install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-strong sticky top-0 z-40 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-display text-lg font-bold">Установить приложение</h1>
        </div>
      </header>

      <main className="p-4 pb-8 max-w-lg mx-auto space-y-6">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard className="p-6 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-pink flex items-center justify-center mb-4 shadow-lg"
            >
              <Smartphone className="w-10 h-10 text-white" />
            </motion.div>
            
            {isInstalled ? (
              <>
                <div className="flex items-center justify-center gap-2 text-accent-green mb-2">
                  <Check className="w-5 h-5" />
                  <span className="font-semibold">Приложение установлено!</span>
                </div>
                <p className="text-muted-foreground">
                  Вы можете открыть Kids Academy с домашнего экрана
                </p>
              </>
            ) : (
              <>
                <h2 className="font-display text-xl font-bold mb-2">
                  Установите Kids Academy
                </h2>
                <p className="text-muted-foreground mb-4">
                  Добавьте приложение на домашний экран для быстрого доступа
                </p>
                
                {deferredPrompt ? (
                  <Button onClick={handleInstall} size="lg" className="gap-2 w-full">
                    <Download className="w-5 h-5" />
                    Установить
                  </Button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Используйте инструкцию ниже для установки
                  </p>
                )}
              </>
            )}
          </GlassCard>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="font-display font-semibold mb-3">Преимущества</h3>
          <GlassCard className="p-4 space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-cyan/15 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-accent-cyan" />
                </div>
                <div>
                  <p className="font-medium">{feature.label}</p>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </GlassCard>
        </motion.div>

        {/* iOS Instructions */}
        {isIOS && !isInstalled && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
              <Apple className="w-5 h-5" />
              Инструкция для iPhone
            </h3>
            <GlassCard className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-cyan/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-cyan">
                  1
                </div>
                <div>
                  <p className="font-medium">Нажмите кнопку "Поделиться"</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Share className="w-4 h-4" /> внизу экрана Safari
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-cyan/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-cyan">
                  2
                </div>
                <div>
                  <p className="font-medium">Выберите "На экран Домой"</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Plus className="w-4 h-4" /> Прокрутите меню вниз
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-cyan/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-cyan">
                  3
                </div>
                <div>
                  <p className="font-medium">Нажмите "Добавить"</p>
                  <p className="text-sm text-muted-foreground">Приложение появится на домашнем экране</p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Android Instructions */}
        {isAndroid && !isInstalled && !deferredPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-display font-semibold mb-3 flex items-center gap-2">
              <Chrome className="w-5 h-5" />
              Инструкция для Android
            </h3>
            <GlassCard className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-green/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-green">
                  1
                </div>
                <div>
                  <p className="font-medium">Откройте меню браузера</p>
                  <p className="text-sm text-muted-foreground">Три точки в правом верхнем углу</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-green/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-green">
                  2
                </div>
                <div>
                  <p className="font-medium">Выберите "Установить приложение"</p>
                  <p className="text-sm text-muted-foreground">или "Добавить на главный экран"</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-accent-green/15 flex items-center justify-center flex-shrink-0 text-sm font-bold text-accent-green">
                  3
                </div>
                <div>
                  <p className="font-medium">Подтвердите установку</p>
                  <p className="text-sm text-muted-foreground">Приложение появится на домашнем экране</p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default Install;
