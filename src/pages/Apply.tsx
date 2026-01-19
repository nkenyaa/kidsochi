import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Phone, Calendar, MapPin, ChevronRight } from 'lucide-react';
import { GlassHeader } from '@/components/ui/glass-header';
import { GlassCard } from '@/components/ui/glass-card';
import { Footer } from '@/components/ui/footer';
import { useTranslation } from '@/i18n';
import { mockBranches, mockPrograms } from '@/data/mock';
import type { Application } from '@/types';

const ageOptions = Array.from({ length: 17 }, (_, i) => ({ value: i + 1, label: `${i + 1} ${i + 1 === 1 ? 'год' : i + 1 < 5 ? 'года' : 'лет'}` }));

const Apply = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const isTour = searchParams.get('type') === 'tour';
  const preselectedProgram = searchParams.get('program');
  
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    childName: '',
    childAge: preselectedProgram ? '' : '',
    branchId: '',
    programId: preselectedProgram || '',
    preferredDate: '',
    message: '',
    consent: false,
  });

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!form.parentName.trim()) newErrors.parentName = t('apply.validation.nameRequired');
    if (!form.parentPhone.trim()) newErrors.parentPhone = t('apply.validation.phoneRequired');
    else if (!/^\+?[\d\s()-]{10,}$/.test(form.parentPhone)) newErrors.parentPhone = t('apply.validation.phoneInvalid');
    if (form.parentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.parentEmail)) newErrors.parentEmail = t('apply.validation.emailInvalid');
    if (!form.childName.trim()) newErrors.childName = t('apply.validation.childNameRequired');
    if (!form.branchId) newErrors.branchId = t('apply.validation.branchRequired');
    if (!form.consent) newErrors.consent = t('apply.validation.consentRequired');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Save to localStorage (mock backend)
    const application: Application = {
      id: Date.now().toString(),
      type: isTour ? 'tour' : 'enrollment',
      parentName: form.parentName,
      parentPhone: form.parentPhone,
      parentEmail: form.parentEmail || undefined,
      childName: form.childName,
      childAge: form.childAge ? parseInt(form.childAge) : undefined,
      preferredBranchId: form.branchId || undefined,
      preferredProgramId: form.programId || undefined,
      preferredDate: form.preferredDate ? new Date(form.preferredDate) : undefined,
      message: form.message || undefined,
      status: 'new',
      createdAt: new Date(),
    };

    const existing = JSON.parse(localStorage.getItem('applications') || '[]');
    localStorage.setItem('applications', JSON.stringify([...existing, application]));
    setSubmitted(true);
  };

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background gradient-mesh">
        <GlassHeader />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <GlassCard className="text-center py-12">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
                  className="w-20 h-20 rounded-full bg-accent-green/20 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-accent-green" />
                </motion.div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                  {isTour ? t('apply.successTour') : t('apply.success')}
                </h2>
                <p className="text-muted-foreground mb-8">
                  {isTour ? t('apply.successTourMessage') : t('apply.successMessage')}
                </p>

                <GlassCard variant="subtle" className="text-left mb-8">
                  <h3 className="font-semibold text-foreground mb-4">{t('apply.nextSteps')}</h3>
                  <div className="space-y-3">
                    {[t('apply.nextStep1'), t('apply.nextStep2'), t('apply.nextStep3')].map((step, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-accent-cyan/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-semibold text-accent-cyan">{i + 1}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{step}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button onClick={() => { setSubmitted(false); setForm({ ...form, parentName: '', parentPhone: '', childName: '', message: '', consent: false }); }}
                    className="px-6 py-3 rounded-xl glass hover:bg-secondary/80 transition-colors font-medium">
                    {t('apply.anotherRequest')}
                  </button>
                  <Link to="/" className="px-6 py-3 rounded-xl bg-accent-cyan text-white font-medium hover:bg-accent-cyan/90 transition-colors inline-flex items-center justify-center gap-2">
                    На главную<ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </GlassCard>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background gradient-mesh">
      <GlassHeader />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              {isTour ? t('apply.tourTitle') : t('apply.title')}
            </h1>
            <p className="text-muted-foreground">
              {isTour ? t('apply.tourSubtitle') : t('apply.subtitle')}
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <GlassCard>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Parent Info */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">{t('apply.parentName')} *</label>
                    <input type="text" value={form.parentName} onChange={(e) => handleChange('parentName', e.target.value)}
                      placeholder={t('apply.parentNamePlaceholder')}
                      className={`w-full px-4 py-3 rounded-xl bg-secondary border-2 ${errors.parentName ? 'border-destructive' : 'border-transparent'} focus:border-accent-cyan focus:outline-none transition-colors`} />
                    {errors.parentName && <p className="text-sm text-destructive mt-1">{errors.parentName}</p>}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">{t('apply.parentPhone')} *</label>
                      <input type="tel" value={form.parentPhone} onChange={(e) => handleChange('parentPhone', e.target.value)}
                        placeholder={t('apply.parentPhonePlaceholder')}
                        className={`w-full px-4 py-3 rounded-xl bg-secondary border-2 ${errors.parentPhone ? 'border-destructive' : 'border-transparent'} focus:border-accent-cyan focus:outline-none transition-colors`} />
                      {errors.parentPhone && <p className="text-sm text-destructive mt-1">{errors.parentPhone}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">{t('apply.parentEmail')}</label>
                      <input type="email" value={form.parentEmail} onChange={(e) => handleChange('parentEmail', e.target.value)}
                        placeholder={t('apply.parentEmailPlaceholder')}
                        className={`w-full px-4 py-3 rounded-xl bg-secondary border-2 ${errors.parentEmail ? 'border-destructive' : 'border-transparent'} focus:border-accent-cyan focus:outline-none transition-colors`} />
                      {errors.parentEmail && <p className="text-sm text-destructive mt-1">{errors.parentEmail}</p>}
                    </div>
                  </div>
                </div>

                {/* Child Info */}
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">{t('apply.childName')} *</label>
                      <input type="text" value={form.childName} onChange={(e) => handleChange('childName', e.target.value)}
                        placeholder={t('apply.childNamePlaceholder')}
                        className={`w-full px-4 py-3 rounded-xl bg-secondary border-2 ${errors.childName ? 'border-destructive' : 'border-transparent'} focus:border-accent-cyan focus:outline-none transition-colors`} />
                      {errors.childName && <p className="text-sm text-destructive mt-1">{errors.childName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">{t('apply.childAge')}</label>
                      <select value={form.childAge} onChange={(e) => handleChange('childAge', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-secondary border-2 border-transparent focus:border-accent-cyan focus:outline-none transition-colors appearance-none">
                        <option value="">{t('apply.childAgePlaceholder')}</option>
                        {ageOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Branch & Program */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">{t('apply.preferredBranch')} *</label>
                    <select value={form.branchId} onChange={(e) => handleChange('branchId', e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl bg-secondary border-2 ${errors.branchId ? 'border-destructive' : 'border-transparent'} focus:border-accent-cyan focus:outline-none transition-colors appearance-none`}>
                      <option value="">{t('apply.preferredBranchPlaceholder')}</option>
                      {mockBranches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    {errors.branchId && <p className="text-sm text-destructive mt-1">{errors.branchId}</p>}
                  </div>
                  {!isTour && (
                    <div>
                      <label className="block text-sm font-medium mb-2">{t('apply.preferredProgram')}</label>
                      <select value={form.programId} onChange={(e) => handleChange('programId', e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-secondary border-2 border-transparent focus:border-accent-cyan focus:outline-none transition-colors appearance-none">
                        <option value="">{t('apply.preferredProgramPlaceholder')}</option>
                        {mockPrograms.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                {isTour && (
                  <div>
                    <label className="block text-sm font-medium mb-2">{t('apply.preferredDate')}</label>
                    <input type="date" value={form.preferredDate} onChange={(e) => handleChange('preferredDate', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-3 rounded-xl bg-secondary border-2 border-transparent focus:border-accent-cyan focus:outline-none transition-colors" />
                  </div>
                )}

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium mb-2">{t('apply.message')}</label>
                  <textarea value={form.message} onChange={(e) => handleChange('message', e.target.value)}
                    placeholder={t('apply.messagePlaceholder')} rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-secondary border-2 border-transparent focus:border-accent-cyan focus:outline-none transition-colors resize-none" />
                </div>

                {/* Consent */}
                <div>
                  <label className={`flex items-start gap-3 cursor-pointer ${errors.consent ? 'text-destructive' : ''}`}>
                    <input type="checkbox" checked={form.consent} onChange={(e) => handleChange('consent', e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-2 border-secondary bg-secondary checked:bg-accent-cyan checked:border-accent-cyan" />
                    <span className="text-sm text-muted-foreground">{t('apply.consent')}</span>
                  </label>
                  {errors.consent && <p className="text-sm text-destructive mt-1">{errors.consent}</p>}
                </div>

                <button type="submit"
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold text-lg hover:opacity-90 transition-opacity">
                  {isTour ? t('apply.submitTour') : t('apply.submit')}
                </button>
              </form>
            </GlassCard>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Apply;
