import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
  header?: ReactNode;
  noPadding?: boolean;
}

export function PageContainer({ children, className, header, noPadding }: PageContainerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={cn(
        'min-h-screen pb-24 bg-background',
        !noPadding && 'px-4 pt-4',
        className
      )}
    >
      {header && (
        <div className="sticky top-0 z-40 -mx-4 px-4 pt-2 pb-3 glass-strong safe-top">
          {header}
        </div>
      )}
      {children}
    </motion.div>
  );
}
