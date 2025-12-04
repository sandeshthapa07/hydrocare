import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Check, X, AlertTriangle, Bell, BellOff, Timer, Wine, Coffee, Cigarette } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Medication } from '@/types';
import { Button } from '@/components/ui/button';

interface MedicationReminderCardProps {
  medication: Medication;
  nextDoseTime?: string;
  status?: 'pending' | 'taken' | 'missed' | 'snoozed';
  onTake?: () => void;
  onSkip?: () => void;
  onSnooze?: (minutes: number) => void;
  onClick?: () => void;
  showPatternWarning?: boolean;
  averageLateMinutes?: number;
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

const snoozeOptions = [
  { minutes: 5, label: '5 min' },
  { minutes: 15, label: '15 min' },
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 hr' },
];

export function MedicationReminderCard({
  medication,
  nextDoseTime,
  status = 'pending',
  onTake,
  onSkip,
  onSnooze,
  onClick,
  showPatternWarning = false,
  averageLateMinutes,
}: MedicationReminderCardProps) {
  const [showSnoozeOptions, setShowSnoozeOptions] = useState(false);
  const [snoozedUntil, setSnoozedUntil] = useState<Date | null>(null);
  const [countdown, setCountdown] = useState<string>('');

  const isLowStock = medication.pillCount !== undefined && 
    medication.pillCount <= (medication.refillThreshold || 10);
  const isCriticalStock = medication.pillCount !== undefined && medication.pillCount <= 3;

  // Lifestyle interaction warnings
  const lifestyleWarnings = medication.lifestyleInteractions || [];
  const hasAlcoholWarning = lifestyleWarnings.includes('alcohol');
  const hasCaffeineWarning = lifestyleWarnings.includes('caffeine');
  const hasSmokingWarning = lifestyleWarnings.includes('smoking');

  // Countdown for snoozed medications
  useEffect(() => {
    if (status === 'snoozed' && snoozedUntil) {
      const interval = setInterval(() => {
        const now = new Date();
        const diff = snoozedUntil.getTime() - now.getTime();
        if (diff <= 0) {
          setCountdown('');
          setSnoozedUntil(null);
        } else {
          const mins = Math.floor(diff / 60000);
          const secs = Math.floor((diff % 60000) / 1000);
          setCountdown(`${mins}:${secs.toString().padStart(2, '0')}`);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [status, snoozedUntil]);

  const handleSnooze = (minutes: number) => {
    const until = new Date(Date.now() + minutes * 60000);
    setSnoozedUntil(until);
    setShowSnoozeOptions(false);
    onSnooze?.(minutes);
  };

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'relative overflow-hidden rounded-2xl p-4 shadow-card bg-card',
        status === 'taken' && 'opacity-60',
        status === 'snoozed' && 'border-2 border-amber-400/50',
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
          className="flex items-center justify-center w-12 h-12 rounded-xl text-2xl relative"
          style={{ backgroundColor: `${medication.color}20` }}
        >
          {formIcons[medication.form] || '💊'}
          {status === 'snoozed' && (
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
              <Timer className="w-3 h-3 text-white" />
            </div>
          )}
        </div>
        
        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">
            {medication.name}
          </h3>
          <p className="text-sm text-muted-foreground">
            {medication.dosage} {medication.unit}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {nextDoseTime && status !== 'snoozed' && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{nextDoseTime}</span>
              </div>
            )}
            {status === 'snoozed' && countdown && (
              <div className="flex items-center gap-1 text-xs text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                <Timer className="w-3 h-3" />
                <span>Snoozed: {countdown}</span>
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

          {/* Pattern Warning */}
          {showPatternWarning && averageLateMinutes && averageLateMinutes > 10 && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1 text-xs text-amber-600 mt-1"
            >
              <Bell className="w-3 h-3" />
              <span>You usually take this ~{averageLateMinutes} min late</span>
            </motion.div>
          )}

          {/* Lifestyle Warnings */}
          {(hasAlcoholWarning || hasCaffeineWarning || hasSmokingWarning) && (
            <div className="flex items-center gap-2 mt-2">
              {hasAlcoholWarning && (
                <div className="flex items-center gap-1 text-xs text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                  <Wine className="w-3 h-3" />
                  <span>No alcohol</span>
                </div>
              )}
              {hasCaffeineWarning && (
                <div className="flex items-center gap-1 text-xs text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full">
                  <Coffee className="w-3 h-3" />
                  <span>Limit caffeine</span>
                </div>
              )}
              {hasSmokingWarning && (
                <div className="flex items-center gap-1 text-xs text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                  <Cigarette className="w-3 h-3" />
                  <span>No smoking</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Actions */}
        {status === 'pending' && (onTake || onSkip || onSnooze) && (
          <div className="flex flex-col items-end gap-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
              {onSnooze && (
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-9 w-9 text-amber-500"
                  onClick={() => setShowSnoozeOptions(!showSnoozeOptions)}
                >
                  <BellOff className="h-4 w-4" />
                </Button>
              )}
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

            {/* Snooze Options */}
            <AnimatePresence>
              {showSnoozeOptions && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="flex gap-1 flex-wrap justify-end"
                >
                  {snoozeOptions.map((opt) => (
                    <Button
                      key={opt.minutes}
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs rounded-full"
                      onClick={() => handleSnooze(opt.minutes)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        
        {status === 'taken' && (
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-secondary text-secondary-foreground">
            <Check className="h-4 w-4" />
          </div>
        )}

        {status === 'snoozed' && (
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/50">
            <Timer className="h-4 w-4" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
