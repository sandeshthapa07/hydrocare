import { motion } from 'framer-motion';
import { Clock, Check, X, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Medication } from '@/types';
import { Button } from '@/components/ui/button';

interface MedicationCardProps {
  medication: Medication;
  nextDoseTime?: string;
  status?: 'pending' | 'taken' | 'missed';
  onTake?: () => void;
  onSkip?: () => void;
  onClick?: () => void;
}

const formIcons: Record<string, string> = {
  tablet: '💊',
  capsule: '💊',
  liquid: '🧪',
  injection: '💉',
  cream: '🧴',
  drops: '💧',
  inhaler: '🌬️',
  patch: '🩹',
  other: '💊',
};

export function MedicationCard({
  medication,
  nextDoseTime,
  status = 'pending',
  onTake,
  onSkip,
  onClick,
}: MedicationCardProps) {
  const isLowStock = medication.pillCount !== undefined && 
    medication.pillCount <= (medication.refillThreshold || 10);
  const isCriticalStock = medication.pillCount !== undefined && medication.pillCount <= 3;

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-2xl p-4 shadow-card bg-card',
        status === 'taken' && 'opacity-60',
        onClick && 'cursor-pointer'
      )}
    >
      {/* Color indicator */}
      <div
        className="absolute top-0 left-0 w-1 h-full rounded-l-2xl"
        style={{ backgroundColor: medication.color }}
      />
      
      <div className="flex items-center gap-4 pl-2">
        {/* Icon */}
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl text-2xl"
          style={{ backgroundColor: `${medication.color}20` }}
        >
          {formIcons[medication.form] || '💊'}
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">
            {medication.name}
          </h3>
          <p className="text-sm text-muted-foreground">
            {medication.dosage} {medication.unit}
          </p>
          <div className="flex items-center gap-2 mt-1">
            {nextDoseTime && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{nextDoseTime}</span>
              </div>
            )}
            {isLowStock && (
              <div className={cn(
                "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full",
                isCriticalStock 
                  ? "bg-destructive/10 text-destructive" 
                  : "bg-amber-500/10 text-amber-600"
              )}>
                <AlertTriangle className="w-3 h-3" />
                <span>{medication.pillCount} left</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Actions */}
        {status === 'pending' && (onTake || onSkip) && (
          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            {onSkip && (
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-muted-foreground"
                onClick={onSkip}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
            {onTake && (
              <Button
                size="icon"
                className="h-9 w-9 gradient-primary text-primary-foreground shadow-button"
                onClick={onTake}
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
        
        {status === 'taken' && (
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-secondary text-secondary-foreground">
            <Check className="h-4 w-4" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
