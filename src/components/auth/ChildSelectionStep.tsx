import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  Baby, 
  Search, 
  Check, 
  ChevronRight,
  Users,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

interface Child {
  id: string;
  full_name: string;
  birth_date: string | null;
  group_name: string | null;
}

interface ChildSelectionStepProps {
  onComplete: (selectedChildIds: string[]) => void;
  onSkip: () => void;
  userId: string;
}

export const ChildSelectionStep: React.FC<ChildSelectionStepProps> = ({
  onComplete,
  onSkip,
  userId,
}) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildren, setSelectedChildren] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchAvailableChildren();
  }, []);

  const fetchAvailableChildren = async () => {
    setIsLoading(true);
    try {
      // Fetch children with their groups
      const { data, error } = await supabase
        .from('children')
        .select(`
          id,
          full_name,
          birth_date,
          group_id,
          groups (name)
        `)
        .order('full_name');

      if (error) throw error;

      const formattedChildren: Child[] = (data || []).map(c => ({
        id: c.id,
        full_name: c.full_name,
        birth_date: c.birth_date,
        group_name: (c.groups as { name: string } | null)?.name || null,
      }));

      setChildren(formattedChildren);
    } catch (error) {
      console.error('Error fetching children:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleChild = (childId: string) => {
    setSelectedChildren(prev => {
      const newSet = new Set(prev);
      if (newSet.has(childId)) {
        newSet.delete(childId);
      } else {
        newSet.add(childId);
      }
      return newSet;
    });
  };

  const handleConfirm = async () => {
    if (selectedChildren.size === 0) {
      onSkip();
      return;
    }

    setIsSaving(true);
    try {
      // Create parent-child links
      const links = Array.from(selectedChildren).map(childId => ({
        parent_id: userId,
        child_id: childId,
        relationship: 'parent',
      }));

      const { error } = await supabase
        .from('parent_children')
        .insert(links);

      if (error) throw error;

      onComplete(Array.from(selectedChildren));
    } catch (error) {
      console.error('Error linking children:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredChildren = children.filter(child =>
    child.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (child.group_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  const calculateAge = (birthDate: string | null): string | null => {
    if (!birthDate) return null;
    const birth = new Date(birthDate);
    const now = new Date();
    const age = Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
    
    const lastDigit = age % 10;
    const lastTwoDigits = age % 100;
    
    if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
      return `${age} лет`;
    }
    if (lastDigit === 1) {
      return `${age} год`;
    }
    if (lastDigit >= 2 && lastDigit <= 4) {
      return `${age} года`;
    }
    return `${age} лет`;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-accent-pink to-accent-purple flex items-center justify-center mb-4">
          <Baby className="w-8 h-8 text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2">Выберите ваших детей</h2>
        <p className="text-muted-foreground">
          Выберите детей, которых вы хотите привязать к вашему аккаунту
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Поиск по имени или группе..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Children List */}
      <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
        {isLoading ? (
          <>
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </>
        ) : filteredChildren.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Дети не найдены</p>
            <p className="text-sm mt-1">Попробуйте изменить поисковый запрос</p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredChildren.map((child, index) => {
              const isSelected = selectedChildren.has(child.id);
              const age = calculateAge(child.birth_date);
              
              return (
                <motion.button
                  key={child.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => toggleChild(child.id)}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? 'border-accent-cyan bg-accent-cyan/10'
                      : 'border-border hover:border-muted-foreground/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                        isSelected
                          ? 'bg-gradient-to-br from-accent-cyan to-accent-pink'
                          : 'bg-secondary text-foreground'
                      }`}>
                        {child.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{child.full_name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          {age && <span>{age}</span>}
                          {child.group_name && (
                            <>
                              {age && <span>•</span>}
                              <Badge variant="outline" className="text-xs py-0">
                                {child.group_name}
                              </Badge>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      isSelected ? 'bg-accent-cyan text-white' : 'bg-muted'
                    }`}>
                      {isSelected && <Check className="w-4 h-4" />}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Selected Count */}
      {selectedChildren.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <Badge variant="secondary" className="px-4 py-2">
            Выбрано детей: {selectedChildren.size}
          </Badge>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <Button
          onClick={handleConfirm}
          disabled={isSaving}
          className="w-full py-6 rounded-2xl bg-gradient-to-r from-accent-cyan to-accent-pink text-white font-semibold"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Сохранение...
            </>
          ) : selectedChildren.size > 0 ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Подтвердить выбор
            </>
          ) : (
            <>
              <ChevronRight className="w-5 h-5 mr-2" />
              Продолжить без выбора
            </>
          )}
        </Button>
        
        <Button
          variant="ghost"
          onClick={onSkip}
          className="text-muted-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Пропустить этот шаг
        </Button>
      </div>
    </div>
  );
};

export default ChildSelectionStep;
