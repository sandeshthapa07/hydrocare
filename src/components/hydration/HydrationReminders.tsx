import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Sun, Moon, Clock, X, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HydrationReminder {
  id: string;
  type: 'no_log' | 'morning' | 'bedtime' | 'dehydration_risk';
  message: string;
  icon: React.ReactNode;
  color: string;
  priority: 'low' | 'medium' | 'high';
}

interface HydrationRemindersProps {
  lastLogTime: Date | null;
  todayTotal: number;
  dailyGoal: number;
  onDismiss?: (id: string) => void;
  onAddWater?: () => void;
}

export function HydrationReminders({
  lastLogTime,
  todayTotal,
  dailyGoal,
  onDismiss,
  onAddWater,
}: HydrationRemindersProps) {
  const [reminders, setReminders] = useState<HydrationReminder[]>([]);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newReminders: HydrationReminder[] = [];
    const now = new Date();
    const hour = now.getHours();
    const progress = todayTotal / dailyGoal;

    // Check if no log for 3+ hours
    if (lastLogTime) {
      const hoursSinceLog = (now.getTime() - new Date(lastLogTime).getTime()) / (1000 * 60 * 60);
      if (hoursSinceLog >= 3 && hour >= 8 && hour <= 22) {
        newReminders.push({
          id: 'no_log_3h',
          type: 'no_log',
          message: `You haven't logged water for ${Math.floor(hoursSinceLog)} hours`,
          icon: <Clock className="h-5 w-5" />,
          color: 'text-amber-500',
          priority: 'medium',
        });
      }
    } else if (hour >= 10) {
      // No logs today
      newReminders.push({
        id: 'no_log_today',
        type: 'no_log',
        message: "You haven't logged any water today!",
        icon: <Droplets className="h-5 w-5" />,
        color: 'text-destructive',
        priority: 'high',
      });
    }

    // Morning hydration boost (6-9 AM)
    if (hour >= 6 && hour <= 9 && progress < 0.1) {
      newReminders.push({
        id: 'morning_boost',
        type: 'morning',
        message: 'Start your day with a glass of water!',
        icon: <Sun className="h-5 w-5" />,
        color: 'text-amber-400',
        priority: 'low',
      });
    }

    // Bedtime reminder (9-11 PM)
    if (hour >= 21 && hour <= 23 && progress < 0.8) {
      newReminders.push({
        id: 'bedtime_reminder',
        type: 'bedtime',
        message: `Drink water before bed. You're at ${Math.round(progress * 100)}% of your goal.`,
        icon: <Moon className="h-5 w-5" />,
        color: 'text-indigo-400',
        priority: 'medium',
      });
    }

    // Dehydration risk (afternoon, low progress)
    if (hour >= 14 && hour <= 18 && progress < 0.4) {
      newReminders.push({
        id: 'dehydration_risk',
        type: 'dehydration_risk',
        message: "You're behind on hydration. Drink up to avoid dehydration!",
        icon: <Bell className="h-5 w-5" />,
        color: 'text-destructive',
        priority: 'high',
      });
    }

    // Filter out dismissed reminders
    const filteredReminders = newReminders.filter(r => !dismissedIds.has(r.id));
    setReminders(filteredReminders);
  }, [lastLogTime, todayTotal, dailyGoal, dismissedIds]);

  const handleDismiss = (id: string) => {
    setDismissedIds(prev => new Set(prev).add(id));
    onDismiss?.(id);
  };

  if (reminders.length === 0) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {reminders.map((reminder, index) => (
          <motion.div
            key={reminder.id}
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "relative overflow-hidden rounded-xl p-4 shadow-card",
              reminder.priority === 'high' && "bg-destructive/10 border border-destructive/20",
              reminder.priority === 'medium' && "bg-amber-500/10 border border-amber-500/20",
              reminder.priority === 'low' && "bg-primary/10 border border-primary/20"
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn("p-2 rounded-lg bg-background/50", reminder.color)}>
                {reminder.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground text-sm">
                  {reminder.type === 'no_log' && '💧 Hydration Reminder'}
                  {reminder.type === 'morning' && '☀️ Morning Boost'}
                  {reminder.type === 'bedtime' && '🌙 Bedtime Reminder'}
                  {reminder.type === 'dehydration_risk' && '⚠️ Dehydration Risk'}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {reminder.message}
                </p>
                {onAddWater && (
                  <Button
                    size="sm"
                    className="mt-2 h-7 text-xs rounded-full gradient-primary shadow-button"
                    onClick={onAddWater}
                  >
                    <Droplets className="h-3 w-3 mr-1" />
                    Log Water
                  </Button>
                )}
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6 shrink-0"
                onClick={() => handleDismiss(reminder.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
