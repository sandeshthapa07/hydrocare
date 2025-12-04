import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtitle?: string;
  progress?: number;
  variant?: 'default' | 'primary' | 'secondary';
  className?: string;
  onClick?: () => void;
}

export function StatCard({
  icon,
  label,
  value,
  subtitle,
  progress,
  variant = 'default',
  className,
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-2xl p-4 shadow-sm transition-all duration-300 border',
        variant === 'default' && 'bg-card border-border/50 hover:shadow-md hover:border-primary/20',
        variant === 'primary' && 'gradient-primary text-primary-foreground border-transparent shadow-button',
        variant === 'secondary' && 'bg-gradient-to-br from-secondary/10 to-secondary/5 border-secondary/20 hover:shadow-md',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {/* Progress bar */}
      {progress !== undefined && (
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-muted/50 rounded-b-2xl overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
            className={cn(
              'h-full rounded-full',
              variant === 'default' ? 'gradient-primary' : 'bg-white/60'
            )}
          />
        </div>
      )}
      
      <div className="flex items-start gap-3">
        <motion.div 
          whileHover={{ scale: 1.1, rotate: 5 }}
          className={cn(
            'p-2.5 rounded-xl shadow-sm',
            variant === 'default' && 'bg-primary/10 text-primary',
            variant === 'primary' && 'bg-white/20',
            variant === 'secondary' && 'bg-secondary/20 text-secondary'
          )}
        >
          {icon}
        </motion.div>
        <div className="flex-1">
          <p className={cn(
            'text-xs font-medium mb-0.5',
            variant === 'default' ? 'text-muted-foreground' : variant === 'secondary' ? 'text-secondary-foreground/70' : 'opacity-80'
          )}>
            {label}
          </p>
          <p className={cn(
            'text-2xl font-bold tracking-tight',
            variant === 'secondary' && 'text-foreground'
          )}>{value}</p>
          {subtitle && (
            <p className={cn(
              'text-xs mt-0.5 font-medium',
              variant === 'default' ? 'text-primary' : variant === 'secondary' ? 'text-secondary' : 'opacity-80'
            )}>
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
