import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/ui/glass-card';
import { ShieldX, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      <GlassCard className="max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-destructive/20 flex items-center justify-center mx-auto mb-4">
          <ShieldX className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="font-display text-2xl font-bold mb-2">Доступ запрещён</h1>
        <p className="text-muted-foreground mb-6">
          У вас недостаточно прав для просмотра этой страницы.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>На главную</span>
        </Link>
      </GlassCard>
    </div>
  );
};

export default Unauthorized;
