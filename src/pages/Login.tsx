import { GlassCard } from '@/components/ui/glass-card';
import { useTranslation } from '@/i18n';
import { Link } from 'react-router-dom';

const Login = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      <GlassCard className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-cyan via-accent-pink to-accent-yellow flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-display font-bold text-2xl">K</span>
          </div>
          <h1 className="font-display text-2xl font-bold">{t('auth.login')}</h1>
        </div>
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">{t('auth.email')}</label>
            <input type="email" className="w-full px-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t('auth.password')}</label>
            <input type="password" className="w-full px-4 py-3 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-accent-cyan" />
          </div>
          <button type="submit" className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold">
            {t('auth.loginButton')}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-6">
          {t('auth.noAccount')} <Link to="/apply" className="text-accent-cyan">{t('auth.registerButton')}</Link>
        </p>
      </GlassCard>
    </div>
  );
};
export default Login;
