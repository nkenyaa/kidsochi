import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Shield,
  Sparkles,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Smartphone,
  Globe,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/glass-card';
import { Separator } from '@/components/ui/separator';

const APP_VERSION = '1.0.0';
const BUILD_DATE = '2025-01-19';

const features = [
  { icon: Sparkles, label: 'Личный кабинет', desc: 'Расписание, домашние задания, прогресс' },
  { icon: Shield, label: 'Безопасность', desc: 'Защита данных и приватность' },
  { icon: Smartphone, label: 'PWA приложение', desc: 'Устанавливается на телефон' },
  { icon: Globe, label: 'Работает офлайн', desc: 'Основные функции без интернета' },
];

const About: React.FC = () => {
  const currentYear = new Date().getFullYear();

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
          <h1 className="font-display text-lg font-bold">О приложении</h1>
        </div>
      </header>

      <main className="p-4 pb-8 max-w-2xl mx-auto space-y-6">
        {/* App Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <GlassCard className="p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-accent-cyan to-accent-pink flex items-center justify-center mb-4 shadow-lg">
              <span className="text-white font-display font-bold text-2xl">KA</span>
            </div>
            <h2 className="font-display text-2xl font-bold mb-1">Kids Academy</h2>
            <p className="text-muted-foreground mb-4">Детский образовательный центр в Сочи</p>
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <span>Версия {APP_VERSION}</span>
              <span>•</span>
              <span>Сборка {BUILD_DATE}</span>
            </div>
          </GlassCard>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3 className="font-display font-semibold mb-3">Возможности</h3>
          <GlassCard className="p-4">
            <div className="space-y-4">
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
            </div>
          </GlassCard>
        </motion.div>

        {/* Contact */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="font-display font-semibold mb-3">Контакты</h3>
          <GlassCard className="p-4 space-y-3">
            <a
              href="tel:+78621234567"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <Phone className="w-5 h-5 text-accent-green" />
              <span>+7 (862) 123-45-67</span>
            </a>
            <a
              href="mailto:info@kidsacademy-sochi.ru"
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <Mail className="w-5 h-5 text-accent-pink" />
              <span>info@kidsacademy-sochi.ru</span>
            </a>
            <div className="flex items-center gap-3 p-2">
              <MapPin className="w-5 h-5 text-accent-yellow" />
              <span>г. Сочи, ул. Ленина, 25</span>
            </div>
          </GlassCard>
        </motion.div>

        {/* Legal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="font-display font-semibold mb-3">Правовая информация</h3>
          <GlassCard className="p-4 space-y-3">
            <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-muted-foreground" />
                <span>Политика конфиденциальности</span>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors text-left">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <span>Условия использования</span>
              </div>
              <ExternalLink className="w-4 h-4 text-muted-foreground" />
            </button>
          </GlassCard>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center space-y-2 pt-4"
        >
          <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
            Сделано с <Heart className="w-4 h-4 text-accent-pink" /> в Сочи
          </p>
          <p className="text-xs text-muted-foreground">
            © {currentYear} Kids Academy. Все права защищены.
          </p>
        </motion.div>
      </main>
    </div>
  );
};

export default About;
