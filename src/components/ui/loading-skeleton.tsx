import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

// Base skeleton with shimmer animation
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-lg bg-muted/60', className)} />
);

// Card skeleton for dashboard items
export const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('glass rounded-2xl p-4 space-y-3', className)}>
    <div className="flex items-center gap-3">
      <Skeleton className="w-10 h-10 rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-2/3" />
  </div>
);

// List skeleton for multiple items
export const ListSkeleton: React.FC<{ count?: number; className?: string }> = ({ 
  count = 3, 
  className 
}) => (
  <div className={cn('space-y-3', className)}>
    {Array.from({ length: count }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: i * 0.1 }}
      >
        <CardSkeleton />
      </motion.div>
    ))}
  </div>
);

// Avatar skeleton
export const AvatarSkeleton: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizes = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };
  return <Skeleton className={cn('rounded-full', sizes[size])} />;
};

// Page header skeleton
export const HeaderSkeleton: React.FC = () => (
  <div className="space-y-2 mb-6">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="h-4 w-32" />
  </div>
);

// Grid skeleton for albums/cards
export const GridSkeleton: React.FC<{ count?: number; cols?: number }> = ({ 
  count = 6, 
  cols = 2 
}) => (
  <div className={cn(
    'grid gap-4',
    cols === 2 && 'grid-cols-2',
    cols === 3 && 'grid-cols-2 md:grid-cols-3',
    cols === 4 && 'grid-cols-2 md:grid-cols-4'
  )}>
    {Array.from({ length: count }).map((_, i) => (
      <motion.div
        key={i}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: i * 0.05 }}
        className="aspect-square"
      >
        <Skeleton className="w-full h-full rounded-2xl" />
      </motion.div>
    ))}
  </div>
);

// Stats skeleton for dashboard
export const StatsSkeleton: React.FC = () => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="glass rounded-2xl p-4">
        <Skeleton className="h-3 w-20 mb-2" />
        <Skeleton className="h-8 w-16" />
      </div>
    ))}
  </div>
);

// Chat message skeleton
export const ChatSkeleton: React.FC = () => (
  <div className="space-y-4 p-4">
    <div className="flex gap-3">
      <AvatarSkeleton size="sm" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-16 w-3/4 rounded-2xl" />
      </div>
    </div>
    <div className="flex gap-3 justify-end">
      <div className="space-y-2">
        <Skeleton className="h-12 w-48 rounded-2xl" />
      </div>
    </div>
  </div>
);

// Schedule skeleton
export const ScheduleSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="flex gap-2 overflow-x-auto pb-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="w-14 h-16 rounded-xl flex-shrink-0" />
      ))}
    </div>
    <ListSkeleton count={4} />
  </div>
);

// Full page loading
export const PageSkeleton: React.FC = () => (
  <div className="min-h-screen bg-background p-4">
    <HeaderSkeleton />
    <StatsSkeleton />
    <div className="mt-6">
      <ListSkeleton count={5} />
    </div>
  </div>
);
