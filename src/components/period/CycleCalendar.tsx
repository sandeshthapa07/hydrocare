import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Droplet, Sparkles, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  addDays,
  isWithinInterval,
  differenceInDays
} from 'date-fns';

export function CycleCalendar() {
  const { state } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Calculate period days, fertile days, ovulation day for the month
  const cycleMarkers = useMemo(() => {
    const markers: Record<string, { isPeriod: boolean; isFertile: boolean; isOvulation: boolean; isPMS: boolean }> = {};
    const { cycleData, periodLogs } = state;
    
    // Mark logged period days
    periodLogs.forEach(log => {
      const start = new Date(log.startDate);
      const end = log.endDate ? new Date(log.endDate) : addDays(start, (cycleData.averagePeriodLength || 5) - 1);
      
      eachDayOfInterval({ start, end }).forEach(day => {
        const key = format(day, 'yyyy-MM-dd');
        markers[key] = { ...markers[key], isPeriod: true, isFertile: false, isOvulation: false, isPMS: false };
      });
    });

    // Predict future periods and fertile windows based on last period
    if (cycleData.lastPeriodStart) {
      const lastStart = new Date(cycleData.lastPeriodStart);
      const avgCycle = cycleData.averageCycleLength || 28;
      const avgPeriod = cycleData.averagePeriodLength || 5;

      // Calculate next few cycles for prediction
      for (let i = 1; i <= 3; i++) {
        const predictedStart = addDays(lastStart, avgCycle * i);
        const predictedEnd = addDays(predictedStart, avgPeriod - 1);
        const ovulationDay = addDays(predictedStart, -14 + avgCycle);
        const fertileStart = addDays(ovulationDay, -5);
        const fertileEnd = addDays(ovulationDay, 1);
        const pmsStart = addDays(predictedStart, -7);
        const pmsEnd = addDays(predictedStart, -1);

        // Mark predicted period (lighter)
        eachDayOfInterval({ start: predictedStart, end: predictedEnd }).forEach(day => {
          const key = format(day, 'yyyy-MM-dd');
          if (!markers[key]?.isPeriod) {
            markers[key] = { ...markers[key], isPeriod: true, isFertile: false, isOvulation: false, isPMS: false };
          }
        });

        // Mark fertile window
        eachDayOfInterval({ start: fertileStart, end: fertileEnd }).forEach(day => {
          const key = format(day, 'yyyy-MM-dd');
          if (!markers[key]?.isPeriod) {
            markers[key] = { ...markers[key], isPeriod: false, isFertile: true, isOvulation: false, isPMS: false };
          }
        });

        // Mark ovulation day
        const ovKey = format(ovulationDay, 'yyyy-MM-dd');
        if (!markers[ovKey]?.isPeriod) {
          markers[ovKey] = { ...markers[ovKey], isPeriod: false, isFertile: true, isOvulation: true, isPMS: false };
        }

        // Mark PMS days
        eachDayOfInterval({ start: pmsStart, end: pmsEnd }).forEach(day => {
          const key = format(day, 'yyyy-MM-dd');
          if (!markers[key]?.isPeriod && !markers[key]?.isFertile) {
            markers[key] = { ...markers[key], isPeriod: false, isFertile: false, isOvulation: false, isPMS: true };
          }
        });
      }

      // Also mark current cycle's fertile window
      const currentCycleDay = differenceInDays(new Date(), lastStart) + 1;
      if (currentCycleDay > 0 && currentCycleDay <= avgCycle) {
        const currentOvulation = addDays(lastStart, 13); // Day 14
        const currentFertileStart = addDays(lastStart, 9); // Day 10
        const currentFertileEnd = addDays(lastStart, 15); // Day 16

        eachDayOfInterval({ start: currentFertileStart, end: currentFertileEnd }).forEach(day => {
          const key = format(day, 'yyyy-MM-dd');
          if (!markers[key]?.isPeriod) {
            markers[key] = { 
              ...markers[key], 
              isPeriod: false, 
              isFertile: true, 
              isOvulation: isSameDay(day, currentOvulation),
              isPMS: false 
            };
          }
        });
      }
    }

    return markers;
  }, [state.cycleData, state.periodLogs]);

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  return (
    <Card className="overflow-hidden border-0 shadow-card bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="h-9 w-9 rounded-xl hover:bg-period-pink/10"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </motion.div>
          <motion.div
            key={format(currentMonth, 'MMM-yyyy')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <CardTitle className="text-base font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </CardTitle>
          </motion.div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="h-9 w-9 rounded-xl hover:bg-period-pink/10"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </motion.div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day, i) => (
            <div key={i} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <motion.div 
          className="grid grid-cols-7 gap-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.02 }}
        >
          {calendarDays.map((day, i) => {
            const dateKey = format(day, 'yyyy-MM-dd');
            const marker = cycleMarkers[dateKey];
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, currentMonth);

            let bgColor = '';
            let textColor = isCurrentMonth ? 'text-foreground' : 'text-muted-foreground/40';
            let indicator = null;

            if (marker?.isPeriod) {
              bgColor = 'bg-period-pink/25';
              textColor = isCurrentMonth ? 'text-period-pink font-semibold' : 'text-period-pink/40';
              indicator = (
                <motion.div 
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-period-pink"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.01 }}
                />
              );
            } else if (marker?.isOvulation) {
              bgColor = 'bg-wellness-gold/25';
              textColor = isCurrentMonth ? 'text-wellness-gold font-semibold' : 'text-wellness-gold/40';
              indicator = (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: i * 0.01, type: "spring" }}
                >
                  <Star className="absolute bottom-0.5 w-3 h-3 text-wellness-gold fill-wellness-gold" />
                </motion.div>
              );
            } else if (marker?.isFertile) {
              bgColor = 'bg-wellness-green/20';
              textColor = isCurrentMonth ? 'text-wellness-green font-semibold' : 'text-wellness-green/40';
              indicator = (
                <motion.div 
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-wellness-green"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.01 }}
                />
              );
            } else if (marker?.isPMS) {
              bgColor = 'bg-secondary/15';
              textColor = isCurrentMonth ? 'text-secondary font-medium' : 'text-secondary/40';
            }

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.008, type: "spring", stiffness: 500, damping: 30 }}
                whileHover={{ scale: 1.15, zIndex: 10 }}
                whileTap={{ scale: 0.9 }}
                className={`
                  relative aspect-square flex flex-col items-center justify-center rounded-xl cursor-pointer
                  transition-colors duration-200 ${bgColor} 
                  ${isToday ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : ''}
                  ${!bgColor && isCurrentMonth ? 'hover:bg-muted/50' : ''}
                `}
              >
                <span className={`text-sm ${textColor}`}>
                  {format(day, 'd')}
                </span>
                {indicator}
              </motion.div>
            );
          })}
        </motion.div>
      </CardContent>
    </Card>
  );
}
