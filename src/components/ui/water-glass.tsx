import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WaterGlassProps {
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function WaterGlass({ progress, size = 'md', className }: WaterGlassProps) {
  const sizeClasses = {
    sm: 'w-16 h-24',
    md: 'w-24 h-36',
    lg: 'w-32 h-48',
  };

  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={cn('relative', sizeClasses[size], className)}>
      {/* Glass outline */}
      <div className="absolute inset-0 rounded-b-3xl border-4 border-primary/30 bg-primary/5" />
      
      {/* Water fill */}
      <div className="absolute inset-1 rounded-b-2xl overflow-hidden">
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: `${clampedProgress}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="absolute bottom-0 left-0 right-0 gradient-primary"
        >
          {/* Wave effect */}
          <div className="absolute top-0 left-0 right-0 h-3 overflow-hidden">
            <div className="absolute w-[200%] h-full bg-white/20 rounded-[100%] animate-water-wave" />
          </div>
        </motion.div>
      </div>
      
      {/* Percentage text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn(
          'font-bold text-primary',
          size === 'sm' && 'text-sm',
          size === 'md' && 'text-lg',
          size === 'lg' && 'text-2xl'
        )}>
          {Math.round(clampedProgress)}%
        </span>
      </div>
    </div>
  );
}
