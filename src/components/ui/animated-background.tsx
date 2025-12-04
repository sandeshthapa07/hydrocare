import { cn } from '@/lib/utils';

interface AnimatedBackgroundProps {
  variant?: 'gradient' | 'mesh' | 'dots' | 'grid' | 'orbs';
  className?: string;
  children?: React.ReactNode;
}

export function AnimatedBackground({ 
  variant = 'mesh', 
  className,
  children 
}: AnimatedBackgroundProps) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {variant === 'gradient' && (
        <div className="absolute inset-0 bg-animated-gradient -z-10" />
      )}
      
      {variant === 'mesh' && (
        <div className="absolute inset-0 bg-animated-mesh -z-10" />
      )}
      
      {variant === 'dots' && (
        <div className="absolute inset-0 bg-dots-pattern -z-10" />
      )}
      
      {variant === 'grid' && (
        <div className="absolute inset-0 bg-grid-pattern -z-10" />
      )}
      
      {variant === 'orbs' && (
        <>
          <div className="floating-orb orb-primary w-72 h-72 -top-20 -left-20 -z-10" />
          <div className="floating-orb orb-secondary w-96 h-96 -bottom-32 -right-32 -z-10" />
          <div className="floating-orb orb-accent w-64 h-64 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10" />
        </>
      )}
      
      {children}
    </div>
  );
}

export function FloatingOrbs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      <div className="floating-orb orb-primary w-72 h-72 top-10 left-10" />
      <div className="floating-orb orb-secondary w-96 h-96 bottom-20 right-10" />
      <div className="floating-orb orb-accent w-48 h-48 top-1/3 right-1/4" />
    </div>
  );
}
