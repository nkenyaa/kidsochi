import React, { useState } from 'react';
import { Shield, Users, Check, X, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { consentStore, StudentConsent, mockGroups } from '@/data/album-store';

const consentLabels = { photo_public: 'Публичные фото', photo_internal: 'Внутренние фото', data_processing: 'Обработка данных' };

const AdminConsents: React.FC = () => {
  const [consents, setConsents] = useState(consentStore.getAllConsents());
  const [activeGroup, setActiveGroup] = useState(mockGroups[0]?.id || '');

  const groupConsents = consents.filter(c => c.groupId === activeGroup);
  const missingConsents = consentStore.getStudentsWithMissingConsents();

  const handleToggle = (studentId: string, type: keyof StudentConsent['consents'], value: boolean) => {
    consentStore.updateConsent(studentId, { [type]: value });
    setConsents(consentStore.getAllConsents());
    toast.success('Согласие обновлено');
  };

  const getConsentStatus = (consent: StudentConsent) => {
    const all = Object.values(consent.consents).every(Boolean);
    const none = Object.values(consent.consents).every(v => !v);
    if (all) return { label: 'Полное', color: 'bg-accent-green/15 text-accent-green' };
    if (none) return { label: 'Нет', color: 'bg-destructive/15 text-destructive' };
    return { label: 'Частичное', color: 'bg-accent-yellow/15 text-accent-yellow' };
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div><h1 className="font-display text-2xl font-bold">Управление согласиями</h1><p className="text-muted-foreground">GDPR и разрешения на использование данных</p></div>

      {missingConsents.length > 0 && (
        <GlassCard className="p-4 border-accent-yellow/50 bg-accent-yellow/5">
          <div className="flex items-start gap-3"><AlertCircle className="w-5 h-5 text-accent-yellow flex-shrink-0 mt-0.5" /><div><p className="font-medium">Требуется внимание</p><p className="text-sm text-muted-foreground">{missingConsents.length} учеников без полного согласия</p></div></div>
        </GlassCard>
      )}

      <Tabs value={activeGroup} onValueChange={setActiveGroup}>
        <TabsList className="w-full justify-start overflow-x-auto">{mockGroups.map(g => <TabsTrigger key={g.id} value={g.id}>{g.name}</TabsTrigger>)}</TabsList>
        <TabsContent value={activeGroup} className="mt-4 space-y-3">
          {groupConsents.map(consent => {
            const status = getConsentStatus(consent);
            return (
              <GlassCard key={consent.studentId} className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent-cyan/15 flex items-center justify-center"><Users className="w-5 h-5 text-accent-cyan" /></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3"><p className="font-medium">{consent.studentName}</p><Badge className={status.color}>{status.label}</Badge></div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {(Object.keys(consentLabels) as Array<keyof typeof consentLabels>).map(type => (
                        <div key={type} className="flex items-center justify-between sm:flex-col sm:items-start gap-2">
                          <span className="text-sm">{consentLabels[type]}</span>
                          <Switch checked={consent.consents[type]} onCheckedChange={v => handleToggle(consent.studentId, type, v)} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
          {groupConsents.length === 0 && <GlassCard className="p-8 text-center"><Shield className="w-10 h-10 mx-auto text-muted-foreground mb-2" /><p className="text-muted-foreground">Нет учеников в группе</p></GlassCard>}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminConsents;
