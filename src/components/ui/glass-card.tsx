import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface GlassCardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  variant?: 'default' | 'subtle' | 'strong';
  hover?: boolean;
  glow?: 'cyan' | 'pink' | 'none';
  children?: React.ReactNode;
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', hover = false, glow = 'none', children, ...props }, ref) => {
    const variants = {
      default: 'glass',
      subtle: 'glass-subtle',
      strong: 'glass-strong',
    };

    const glowStyles = {
      none: '',
      cyan: 'hover:shadow-glow',
      pink: 'hover:shadow-glow-pink',
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          variants[variant],
          'rounded-2xl p-6',
          hover && 'transition-all duration-300 hover:scale-[1.02]',
          glowStyles[glow],
          className
        )}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

export { GlassCard };
