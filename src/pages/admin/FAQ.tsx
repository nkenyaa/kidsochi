import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Search, Edit, Trash2, Eye, EyeOff, HelpCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/empty-states';
import { useToast } from '@/hooks/use-toast';
import { conciergeStore, faqCategories } from '@/data/concierge-store';
import type { FAQEntry } from '@/types';
import { cn } from '@/lib/utils';

const AdminFAQ = () => {
  const { toast } = useToast();
  const [faqEntries, setFaqEntries] = useState<FAQEntry[]>(conciergeStore.getAllFAQ());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [editingEntry, setEditingEntry] = useState<FAQEntry | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<FAQEntry>>({});
  const [keywordsInput, setKeywordsInput] = useState('');

  const refreshFAQ = () => setFaqEntries(conciergeStore.getAllFAQ());

  const filteredEntries = faqEntries.filter((e) => {
    const matchesSearch = !searchQuery || e.question.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || e.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const openCreate = () => {
    setIsCreating(true);
    setFormData({ question: '', answer: '', category: 'programs', keywords: [], isActive: true, order: faqEntries.length + 1 });
    setKeywordsInput('');
  };

  const openEdit = (entry: FAQEntry) => {
    setEditingEntry(entry);
    setFormData(entry);
    setKeywordsInput(entry.keywords.join(', '));
  };

  const handleSave = () => {
    const keywords = keywordsInput.split(',').map(k => k.trim()).filter(k => k);
    if (editingEntry) {
      conciergeStore.updateFAQ(editingEntry.id, { ...formData, keywords });
      toast({ title: 'Запись обновлена' });
    } else {
      conciergeStore.createFAQ({ question: formData.question || '', answer: formData.answer || '', category: formData.category || 'programs', keywords, isActive: true, order: faqEntries.length + 1 });
      toast({ title: 'Запись создана' });
    }
    setEditingEntry(null); setIsCreating(false); refreshFAQ();
  };

  const handleDelete = (id: string) => { conciergeStore.deleteFAQ(id); toast({ title: 'Удалено', variant: 'destructive' }); refreshFAQ(); };
  const toggleActive = (e: FAQEntry) => { conciergeStore.updateFAQ(e.id, { isActive: !e.isActive }); refreshFAQ(); };
  const getCat = (id: string) => faqCategories.find(c => c.id === id) || { label: id, color: 'bg-gray-500' };

  return (
    <div className="min-h-screen bg-background">
      <header className="glass-strong px-4 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div><h1 className="font-display text-xl font-bold">База знаний</h1><p className="text-sm text-muted-foreground">{faqEntries.length} записей</p></div>
          <Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Добавить</Button>
        </div>
        <div className="mt-4 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Поиск..." className="pl-10" /></div>
      </header>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <div className="sticky top-[136px] z-30 bg-background/80 backdrop-blur-xl border-b border-border overflow-x-auto">
          <TabsList className="w-full justify-start px-4 h-12 bg-transparent rounded-none">
            <TabsTrigger value="all">Все</TabsTrigger>
            {faqCategories.slice(0, 5).map(c => <TabsTrigger key={c.id} value={c.id}>{c.label}</TabsTrigger>)}
          </TabsList>
        </div>
        <TabsContent value={selectedCategory} className="p-4 space-y-3">
          {filteredEntries.length > 0 ? filteredEntries.map((entry, i) => (
            <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <GlassCard className={cn('p-4', !entry.isActive && 'opacity-60')}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground">{entry.question}</h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{entry.answer}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge className={cn('text-white border-0', getCat(entry.category).color)}>{getCat(entry.category).label}</Badge>
                      {entry.keywords.slice(0, 2).map(kw => <Badge key={kw} variant="outline" className="text-xs">{kw}</Badge>)}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => toggleActive(entry)} className="p-1.5 rounded-lg hover:bg-secondary">{entry.isActive ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-muted-foreground" />}</button>
                    <button onClick={() => openEdit(entry)} className="p-1.5 rounded-lg hover:bg-secondary"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(entry.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )) : <EmptyState icon={HelpCircle} title="Нет записей" action={<Button onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Добавить</Button>} />}
        </TabsContent>
      </Tabs>

      <Dialog open={isCreating || !!editingEntry} onOpenChange={o => { if (!o) { setIsCreating(false); setEditingEntry(null); } }}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>{editingEntry ? 'Редактировать' : 'Новая запись'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label>Вопрос</Label><Input value={formData.question || ''} onChange={e => setFormData(p => ({ ...p, question: e.target.value }))} className="mt-1.5" /></div>
            <div><Label>Ответ</Label><Textarea value={formData.answer || ''} onChange={e => setFormData(p => ({ ...p, answer: e.target.value }))} rows={4} className="mt-1.5" /></div>
            <div><Label>Категория</Label><Select value={formData.category} onValueChange={v => setFormData(p => ({ ...p, category: v }))}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent>{faqCategories.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}</SelectContent></Select></div>
            <div><Label>Ключевые слова</Label><Input value={keywordsInput} onChange={e => setKeywordsInput(e.target.value)} placeholder="через запятую" className="mt-1.5" /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => { setIsCreating(false); setEditingEntry(null); }}>Отмена</Button><Button onClick={handleSave} disabled={!formData.question?.trim()}>Сохранить</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminFAQ;
