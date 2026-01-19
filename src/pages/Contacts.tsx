import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { mockBranches } from '@/data/mock';
import { useTranslation } from '@/i18n';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const Contacts = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">{t('contacts.title')}</h1>
          <p className="text-muted-foreground mb-12">{t('contacts.subtitle')}</p>
          <div className="grid md:grid-cols-2 gap-6">
            {mockBranches.map((branch) => (
              <GlassCard key={branch.id}>
                <h3 className="font-display font-semibold text-xl mb-4">{branch.name}</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="w-4 h-4 text-accent-cyan" />
                    {branch.address}
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4 text-accent-green" />
                    {branch.phone}
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4 text-accent-pink" />
                    {branch.email}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};
export default Contacts;
