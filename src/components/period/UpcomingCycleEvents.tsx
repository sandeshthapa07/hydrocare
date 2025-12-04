import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Droplet, Sparkles, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { format, addDays, differenceInDays } from 'date-fns';
import { useMemo } from 'react';

export function UpcomingCycleEvents() {
  const { state } = useApp();

  const events = useMemo(() => {
    const { cycleData } = state;
    if (!cycleData.lastPeriodStart) return [];

    const today = new Date();
    const lastStart = new Date(cycleData.lastPeriodStart);
    const avgCycle = cycleData.averageCycleLength || 28;
    const cycleDay = differenceInDays(today, lastStart) + 1;

    const upcomingEvents: Array<{
      icon: typeof Calendar;
      label: string;
      date: Date;
      daysUntil: number;
      color: string;
      bgColor: string;
      borderColor: string;
    }> = [];

    // Next period
    const nextPeriod = addDays(lastStart, avgCycle);
    const daysUntilPeriod = differenceInDays(nextPeriod, today);
    if (daysUntilPeriod > 0 && daysUntilPeriod <= 14) {
      upcomingEvents.push({
        icon: Droplet,
        label: 'Period starts',
        date: nextPeriod,
        daysUntil: daysUntilPeriod,
        color: 'text-period-pink',
        bgColor: 'bg-period-pink/10',
        borderColor: 'border-period-pink/20'
      });
    }

    // Ovulation (typically day 14)
    const ovulationDay = addDays(lastStart, 14);
    const daysUntilOvulation = differenceInDays(ovulationDay, today);
    if (daysUntilOvulation > 0 && daysUntilOvulation <= 10) {
      upcomingEvents.push({
        icon: Sparkles,
        label: 'Ovulation day',
        date: ovulationDay,
        daysUntil: daysUntilOvulation,
        color: 'text-wellness-green',
        bgColor: 'bg-wellness-green/10',
        borderColor: 'border-wellness-green/20'
      });
    }

    // Fertile window start (typically day 10)
    const fertileStart = addDays(lastStart, 10);
    const daysUntilFertile = differenceInDays(fertileStart, today);
    if (daysUntilFertile > 0 && daysUntilFertile <= 7 && cycleDay < 10) {
      upcomingEvents.push({
        icon: Calendar,
        label: 'Fertile window',
        date: fertileStart,
        daysUntil: daysUntilFertile,
        color: 'text-primary',
        bgColor: 'bg-primary/10',
        borderColor: 'border-primary/20'
      });
    }

    // PMS warning (typically 3-5 days before period)
    const pmsStart = addDays(nextPeriod, -5);
    const daysUntilPMS = differenceInDays(pmsStart, today);
    if (daysUntilPMS > 0 && daysUntilPMS <= 5) {
      upcomingEvents.push({
        icon: AlertCircle,
        label: 'PMS may start',
        date: pmsStart,
        daysUntil: daysUntilPMS,
        color: 'text-wellness-gold',
        bgColor: 'bg-wellness-gold/10',
        borderColor: 'border-wellness-gold/20'
      });
    }

    return upcomingEvents.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 3);
  }, [state.cycleData]);

  if (events.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Card className="border-0 shadow-card overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Calendar className="h-4 w-4 text-primary" />
            </motion.div>
            <span>Upcoming</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2.5">
          <AnimatePresence>
            {events.map((event, index) => (
              <motion.div
                key={event.label}
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ delay: index * 0.1, type: "spring", stiffness: 400, damping: 20 }}
                whileHover={{ x: 4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`${event.bgColor} rounded-xl p-3.5 flex items-center gap-3 border ${event.borderColor}`}
              >
                <motion.div 
                  className="w-10 h-10 rounded-xl bg-card shadow-sm flex items-center justify-center"
                  whileHover={{ rotate: 15, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <event.icon className={`h-5 w-5 ${event.color}`} />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{event.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(event.date, 'EEE, MMM d')}
                  </p>
                </div>
                <motion.div 
                  className="text-right"
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.2, type: "spring" }}
                >
                  <p className={`text-sm font-bold ${event.color}`}>
                    {event.daysUntil === 1 ? 'Tomorrow' : `${event.daysUntil} days`}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}
