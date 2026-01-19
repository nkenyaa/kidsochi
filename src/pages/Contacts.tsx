import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, MessageCircle, Navigation, Wifi, Car, Coffee } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { Footer } from '@/components/ui/footer';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { mockBranches } from '@/data/mock';
import { useTranslation } from '@/i18n';
import type { Branch } from '@/types';

const featureIcons: Record<string, typeof Wifi> = {
  'Парковка': Car,
  'Детская площадка': MapPin,
  'Кафетерий': Coffee,
  'Бассейн': Wifi,
  'Спортзал': Wifi,
};

const isOpenNow = (branch: Branch): boolean => {
  const now = new Date();
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
  const today = days[now.getDay()];
  const hours = branch.workingHours[today];
  if (!hours) return false;
  
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const [startH, startM] = hours.start.split(':').map(Number);
  const [endH, endM] = hours.end.split(':').map(Number);
  const start = startH * 60 + startM;
  const end = endH * 60 + endM;
  
  return currentTime >= start && currentTime <= end;
};

const formatWorkingHours = (branch: Branch, t: ReturnType<typeof useTranslation>['t']) => {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
  return days.map((day) => {
    const hours = branch.workingHours[day];
    return {
      day: t(`contacts.daysShort.${day}`),
      hours: hours ? `${hours.start} - ${hours.end}` : t('contacts.closed'),
      isClosed: !hours,
    };
  });
};

const BranchCard = ({ branch, isSelected, onSelect }: { branch: Branch; isSelected: boolean; onSelect: () => void }) => {
  const { t } = useTranslation();
  const isOpen = isOpenNow(branch);
  const workingHours = formatWorkingHours(branch, t);

  const handleWhatsApp = () => {
    if (branch.whatsapp) {
      window.open(`https://wa.me/${branch.whatsapp}`, '_blank');
    }
  };

  const handleDirections = () => {
    window.open(`https://maps.google.com/?q=${branch.coordinates.lat},${branch.coordinates.lng}`, '_blank');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
      <GlassCard className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-accent-cyan' : ''}`} onClick={onSelect}>
        <div className="flex items-start justify-between mb-4">
          <h3 className="font-display font-semibold text-xl text-foreground">{branch.name}</h3>
          <Chip variant={isOpen ? 'green' : 'muted'} size="sm">{isOpen ? t('contacts.openNow') : t('contacts.closedNow')}</Chip>
        </div>

        {branch.description && <p className="text-sm text-muted-foreground mb-4">{branch.description}</p>}

        <div className="space-y-3 mb-6">
          <div className="flex items-start gap-3 text-sm">
            <MapPin className="w-4 h-4 text-accent-cyan mt-0.5 flex-shrink-0" />
            <span className="text-muted-foreground">{branch.address}, {branch.city}</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Phone className="w-4 h-4 text-accent-green flex-shrink-0" />
            <a href={`tel:${branch.phone}`} className="text-muted-foreground hover:text-foreground transition-colors">{branch.phone}</a>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Mail className="w-4 h-4 text-accent-pink flex-shrink-0" />
            <a href={`mailto:${branch.email}`} className="text-muted-foreground hover:text-foreground transition-colors">{branch.email}</a>
          </div>
        </div>

        {/* Working Hours */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-accent-yellow" />
            <span className="text-sm font-medium text-foreground">{t('contacts.workingHours')}</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-xs">
            {workingHours.map((wh) => (
              <div key={wh.day} className={`text-center p-2 rounded-lg ${wh.isClosed ? 'bg-secondary/50 text-muted-foreground' : 'bg-secondary'}`}>
                <div className="font-medium">{wh.day}</div>
                <div className="text-muted-foreground mt-1">{wh.isClosed ? '—' : wh.hours.split(' - ')[0]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        {branch.features && branch.features.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {branch.features.map((feature) => (
              <Chip key={feature} variant="muted" size="sm">{feature}</Chip>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button onClick={handleWhatsApp}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-green/15 text-accent-green hover:bg-accent-green/25 transition-colors font-medium text-sm">
            <MessageCircle className="w-4 h-4" />{t('contacts.writeWhatsApp')}
          </button>
          <button onClick={handleDirections}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-accent-cyan/15 text-accent-cyan hover:bg-accent-cyan/25 transition-colors font-medium text-sm">
            <Navigation className="w-4 h-4" />{t('contacts.getDirections')}
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
};

const Contacts = () => {
  const { t } = useTranslation();
  const [selectedBranch, setSelectedBranch] = useState<string>(mockBranches[0]?.id || '');

  return (
    <div className="min-h-screen bg-background">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{t('contacts.title')}</h1>
            <p className="text-lg text-muted-foreground">{t('contacts.subtitle')}</p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Branches List */}
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-semibold text-foreground">{t('contacts.branches')}</h2>
              {mockBranches.map((branch) => (
                <BranchCard
                  key={branch.id}
                  branch={branch}
                  isSelected={selectedBranch === branch.id}
                  onSelect={() => setSelectedBranch(branch.id)}
                />
              ))}
            </div>

            {/* Map Placeholder */}
            <div className="lg:sticky lg:top-24 h-fit">
              <GlassCard className="p-0 overflow-hidden">
                <div className="aspect-square lg:aspect-[4/5] bg-secondary relative flex items-center justify-center">
                  <div className="text-center p-8">
                    <MapPin className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">Интерактивная карта</p>
                    <p className="text-sm text-muted-foreground">Карта будет доступна после подключения API</p>
                  </div>
                  {/* Mock pins */}
                  {mockBranches.map((branch, index) => (
                    <div key={branch.id} 
                      className={`absolute w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer
                        ${selectedBranch === branch.id ? 'bg-accent-cyan text-white scale-125' : 'bg-white shadow-lg text-accent-cyan'}`}
                      style={{ top: `${30 + index * 20}%`, left: `${30 + index * 15}%` }}
                      onClick={() => setSelectedBranch(branch.id)}>
                      <MapPin className="w-4 h-4" />
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Contacts;
