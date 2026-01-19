import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Inbox, Search, FileQuestion, Loader2 } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-display font-semibold text-foreground mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-xs mb-6">
          {description}
        </p>
      )}
      {action}
    </motion.div>
  );
};

interface LoadingStateProps {
  text?: string;
  className?: string;
  size?: 'sm' | 'default' | 'lg';
}

const LoadingState: React.FC<LoadingStateProps> = ({
  text = 'Загрузка...',
  className,
  size = 'default',
}) => {
  const sizeClasses = {
    sm: 'py-8',
    default: 'py-16',
    lg: 'py-24',
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    default: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center',
        sizeClasses[size],
        className
      )}
    >
      <Loader2 className={cn('text-accent-cyan animate-spin mb-3', iconSizes[size])} />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
};

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}

const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Что-то пошло не так',
  description = 'Произошла ошибка при загрузке данных. Попробуйте ещё раз.',
  onRetry,
  className,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
        <FileQuestion className="w-8 h-8 text-destructive" />
      </div>
      <h3 className="text-lg font-display font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground max-w-xs mb-6">
        {description}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Повторить
        </button>
      )}
    </motion.div>
  );
};

interface SearchEmptyStateProps {
  query?: string;
  className?: string;
}

const SearchEmptyState: React.FC<SearchEmptyStateProps> = ({
  query,
  className,
}) => {
  return (
    <EmptyState
      icon={Search}
      title="Ничего не найдено"
      description={
        query
          ? `По запросу "${query}" ничего не найдено. Попробуйте изменить запрос.`
          : 'Попробуйте изменить параметры поиска.'
      }
      className={className}
    />
  );
};

export { EmptyState, LoadingState, ErrorState, SearchEmptyState };
