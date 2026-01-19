import React from 'react';
import { motion } from 'framer-motion';
import { Filter, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import type { Student, Branch } from '@/types';
import { mockGroups, mockTeachers } from '@/data/schedule-mock';

interface ScheduleFiltersProps {
  variant: 'parent' | 'teacher';
  // Parent filters
  children?: Student[];
  selectedChildId?: string;
  onChildChange?: (childId: string) => void;
  // Teacher filters
  selectedGroupId?: string;
  onGroupChange?: (groupId: string) => void;
  selectedTeacherId?: string;
  onTeacherChange?: (teacherId: string) => void;
  // Common filters
  branches?: Branch[];
  selectedBranchId?: string;
  onBranchChange?: (branchId: string) => void;
  // Active filters indicator
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
}

export const ScheduleFilters: React.FC<ScheduleFiltersProps> = ({
  variant,
  children,
  selectedChildId,
  onChildChange,
  selectedGroupId,
  onGroupChange,
  selectedTeacherId,
  onTeacherChange,
  branches,
  selectedBranchId,
  onBranchChange,
  hasActiveFilters,
  onClearFilters,
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = React.useState(false);

  return (
    <div className="space-y-3">
      {/* Filter toggle button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'rounded-xl gap-2',
          hasActiveFilters && 'border-accent-cyan text-accent-cyan'
        )}
      >
        <Filter className="w-4 h-4" />
        {t('schedule.filters')}
        {hasActiveFilters && (
          <span className="w-2 h-2 rounded-full bg-accent-cyan" />
        )}
        <ChevronDown className={cn(
          'w-4 h-4 transition-transform',
          isExpanded && 'rotate-180'
        )} />
      </Button>
      
      {/* Expanded filters */}
      <motion.div
        initial={false}
        animate={{ 
          height: isExpanded ? 'auto' : 0,
          opacity: isExpanded ? 1 : 0 
        }}
        className="overflow-hidden"
      >
        <div className="p-4 rounded-xl glass space-y-4">
          {variant === 'parent' && children && children.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('schedule.selectChild')}</label>
              <Select value={selectedChildId} onValueChange={onChildChange}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder={t('schedule.allChildren')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('schedule.allChildren')}</SelectItem>
                  {children.map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.firstName} {child.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {variant === 'teacher' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('schedule.selectGroup')}</label>
                <Select value={selectedGroupId} onValueChange={onGroupChange}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder={t('schedule.allGroups')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('schedule.allGroups')}</SelectItem>
                    {mockGroups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name} ({group.ageRange})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">{t('schedule.selectTeacher')}</label>
                <Select value={selectedTeacherId} onValueChange={onTeacherChange}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder={t('schedule.allTeachers')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('schedule.allTeachers')}</SelectItem>
                    {mockTeachers.map((teacher) => (
                      <SelectItem key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          
          {branches && branches.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">{t('schedule.selectBranch')}</label>
              <Select value={selectedBranchId} onValueChange={onBranchChange}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder={t('schedule.allBranches')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('schedule.allBranches')}</SelectItem>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="gap-2 text-muted-foreground"
            >
              <X className="w-4 h-4" />
              {t('schedule.clearFilters')}
            </Button>
          )}
        </div>
      </motion.div>
      
      {/* Active filter chips (when collapsed) */}
      {!isExpanded && hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {selectedChildId && selectedChildId !== 'all' && children && (
            <Chip
              variant="cyan"
              size="sm"
              onRemove={() => onChildChange?.('all')}
            >
              {children.find(c => c.id === selectedChildId)?.firstName}
            </Chip>
          )}
          {selectedGroupId && selectedGroupId !== 'all' && (
            <Chip
              variant="cyan"
              size="sm"
              onRemove={() => onGroupChange?.('all')}
            >
              {mockGroups.find(g => g.id === selectedGroupId)?.name}
            </Chip>
          )}
          {selectedBranchId && selectedBranchId !== 'all' && branches && (
            <Chip
              variant="green"
              size="sm"
              onRemove={() => onBranchChange?.('all')}
            >
              {branches.find(b => b.id === selectedBranchId)?.name}
            </Chip>
          )}
        </div>
      )}
    </div>
  );
};
