import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Calendar, TrendingUp, Flame } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isFuture } from 'date-fns';

export function MonthlyAdherenceChart() {
  const { state } = useApp();
  
  const monthData = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    
    const activeMeds = state.medications.filter(m => m.isActive);
    const totalDailyDoses = activeMeds.length;
    
    let streak = 0;
    let maxStreak = 0;
    let tempStreak = 0;
    let totalTaken = 0;
    let totalScheduled = 0;
    
    const dayStatuses = days.map(day => {
      if (isFuture(day) && !isToday(day)) {
        return { date: day, status: 'future' as const, percentage: 0 };
      }
      
      const dayLogs = state.medicationLogs.filter(
        log => isSameDay(new Date(log.scheduledTime), day)
      );
      
      const takenCount = dayLogs.filter(l => l.status === 'taken').length;
      const scheduledCount = totalDailyDoses || dayLogs.length || 1;
      
      totalTaken += takenCount;
      totalScheduled += scheduledCount;
      
      const percentage = scheduledCount > 0 ? (takenCount / scheduledCount) * 100 : 0;
      
      let status: 'perfect' | 'good' | 'partial' | 'missed' | 'empty' | 'future';
      if (totalDailyDoses === 0 && dayLogs.length === 0) {
        status = 'empty';
      } else if (percentage >= 100) {
        status = 'perfect';
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else if (percentage >= 75) {
        status = 'good';
        tempStreak = 0;
      } else if (percentage > 0) {
        status = 'partial';
        tempStreak = 0;
      } else {
        status = 'missed';
        tempStreak = 0;
      }
      
      if (isToday(day) && status === 'perfect') {
        streak = tempStreak;
      }
      
      return { date: day, status, percentage };
    });
    
    const adherenceRate = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 100;
    
    return { days: dayStatuses, adherenceRate, streak: streak || maxStreak };
  }, [state.medicationLogs, state.medications]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'perfect': return 'bg-secondary';
      case 'good': return 'bg-secondary/70';
      case 'partial': return 'bg-yellow-500';
      case 'missed': return 'bg-destructive';
      case 'empty': return 'bg-muted';
      case 'future': return 'bg-muted/30';
      default: return 'bg-muted';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-4 shadow-card"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">
            {format(new Date(), 'MMMM yyyy')}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-sm">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="font-medium">{monthData.streak}</span>
            <span className="text-muted-foreground">day streak</span>
          </div>
        </div>
      </div>

      {/* Adherence Rate */}
      <div className="flex items-center justify-between mb-4 p-3 bg-muted/50 rounded-xl">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-secondary" />
          <span className="text-sm text-muted-foreground">Monthly Adherence</span>
        </div>
        <span className={cn(
          "text-xl font-bold",
          monthData.adherenceRate >= 80 ? "text-secondary" :
          monthData.adherenceRate >= 60 ? "text-yellow-500" : "text-destructive"
        )}>
          {monthData.adherenceRate}%
        </span>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* Day Labels */}
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
          <div key={i} className="text-center text-xs text-muted-foreground py-1">
            {day}
          </div>
        ))}
        
        {/* Empty cells for start of month alignment */}
        {Array.from({ length: startOfMonth(new Date()).getDay() }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        
        {/* Day cells */}
        {monthData.days.map((day, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.01 }}
            className={cn(
              "aspect-square rounded-md flex items-center justify-center text-xs font-medium transition-all",
              getStatusColor(day.status),
              day.status === 'perfect' && 'text-secondary-foreground',
              day.status === 'good' && 'text-secondary-foreground',
              day.status === 'partial' && 'text-yellow-900',
              day.status === 'missed' && 'text-destructive-foreground',
              day.status === 'empty' && 'text-muted-foreground',
              day.status === 'future' && 'text-muted-foreground/50',
              isToday(day.date) && 'ring-2 ring-primary ring-offset-1'
            )}
            title={`${format(day.date, 'MMM d')}: ${day.percentage.toFixed(0)}%`}
          >
            {format(day.date, 'd')}
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-secondary" />
          <span className="text-muted-foreground">100%</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-yellow-500" />
          <span className="text-muted-foreground">Partial</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-destructive" />
          <span className="text-muted-foreground">Missed</span>
        </div>
      </div>
    </motion.div>
  );
}
