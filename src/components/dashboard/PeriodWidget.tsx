import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Droplet, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays, format, addDays } from 'date-fns';
import { useMemo } from 'react';

export function PeriodWidget() {
  const { state } = useApp();

  const cycleInfo = useMemo(() => {
    const { cycleData } = state;
    if (!cycleData.lastPeriodStart) {
      return null;
    }

    const today = new Date();
    const lastStart = new Date(cycleData.lastPeriodStart);
    const cycleDay = differenceInDays(today, lastStart) + 1;
    const avgCycle = cycleData.averageCycleLength || 28;
    const avgPeriod = cycleData.averagePeriodLength || 5;
    const daysUntilPeriod = avgCycle - cycleDay;
    
    // Calculate phase
    let phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal' = 'luteal';
    if (cycleDay <= avgPeriod) {
      phase = 'menstrual';
    } else if (cycleDay <= 13) {
      phase = 'follicular';
    } else if (cycleDay >= 14 && cycleDay <= 16) {
      phase = 'ovulation';
    }

    // Fertile window is typically days 10-16
    const fertileWindow = cycleDay >= 10 && cycleDay <= 16;
    const ovulationDay = cycleDay === 14;
    
    // Predicted next period
    const nextPeriod = addDays(lastStart, avgCycle);

    return { cycleDay, daysUntilPeriod, phase, fertileWindow, ovulationDay, nextPeriod, avgCycle };
  }, [state.cycleData]);

  const phaseConfig = {
    menstrual: { 
      bg: 'from-period-pink/25 to-period-rose/10', 
      icon: Droplet, 
      iconColor: 'text-period-pink',
      iconBg: 'bg-period-pink/20',
      label: 'Period',
      tip: 'Rest & stay hydrated'
    },
    follicular: { 
      bg: 'from-primary/20 to-primary/5', 
      icon: Calendar, 
      iconColor: 'text-primary',
      iconBg: 'bg-primary/20',
      label: 'Follicular',
      tip: 'Energy is rising!'
    },
    ovulation: { 
      bg: 'from-wellness-green/20 to-wellness-green/5', 
      icon: Sparkles, 
      iconColor: 'text-wellness-green',
      iconBg: 'bg-wellness-green/20',
      label: 'Ovulation',
      tip: 'Peak fertility'
    },
    luteal: { 
      bg: 'from-wellness-gold/20 to-wellness-gold/5', 
      icon: Heart, 
      iconColor: 'text-wellness-gold',
      iconBg: 'bg-wellness-gold/20',
      label: 'Luteal',
      tip: 'Self-care time'
    },
  };

  // Show setup prompt if no data
  if (!cycleInfo) {
    return (
      <Link to="/period-tracker">
        <motion.div
          whileHover={{ y: -4, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          className="bg-gradient-to-br from-period-pink/15 to-period-rose/5 rounded-2xl p-4 border border-period-pink/20 shadow-card relative overflow-hidden"
        >
          {/* Animated background decoration */}
          <motion.div 
            className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-period-pink/10 blur-2xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          
          <div className="flex items-center gap-3 relative">
            <motion.div 
              className="w-12 h-12 rounded-xl bg-period-pink/20 flex items-center justify-center"
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.4 }}
            >
              <Heart className="h-6 w-6 text-period-pink" />
            </motion.div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">Period Tracker</h3>
              <p className="text-xs text-muted-foreground">Tap to start tracking your cycle</p>
            </div>
            <motion.div
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-period-pink"
            >
              →
            </motion.div>
          </div>
        </motion.div>
      </Link>
    );
  }

  const phase = phaseConfig[cycleInfo.phase];
  const PhaseIcon = phase.icon;
  const cycleProgress = (cycleInfo.cycleDay / cycleInfo.avgCycle) * 100;

  return (
    <Link to="/period-tracker">
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className={`bg-gradient-to-br ${phase.bg} rounded-2xl p-4 border border-period-pink/20 shadow-card relative overflow-hidden`}
      >
        {/* Animated background decorations */}
        <motion.div 
          className="absolute top-0 right-0 w-24 h-24 bg-period-pink/8 rounded-full -translate-y-1/2 translate-x-1/2 blur-xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 5, repeat: Infinity }}
        />
        <motion.div 
          className="absolute bottom-0 left-0 w-16 h-16 bg-period-rose/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 6, repeat: Infinity, delay: 1 }}
        />
        
        <div className="flex items-center gap-4 relative">
          {/* Cycle Progress Ring */}
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                fill="none"
                className="text-period-pink/20"
              />
              <motion.circle
                cx="32"
                cy="32"
                r="28"
                stroke="currentColor"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                className="text-period-pink"
                initial={{ strokeDasharray: '176', strokeDashoffset: '176' }}
                animate={{ strokeDashoffset: 176 - (176 * Math.min(cycleProgress, 100)) / 100 }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </svg>
            <motion.div 
              className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 400 }}
            >
              <span className="text-lg font-bold text-foreground leading-none">
                {cycleInfo.cycleDay}
              </span>
              <span className="text-[9px] text-muted-foreground uppercase tracking-wide">day</span>
            </motion.div>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <motion.div 
              className="flex items-center gap-1.5 mb-1.5"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div 
                className={`p-1 rounded-lg ${phase.iconBg}`}
                whileHover={{ rotate: 15 }}
              >
                <PhaseIcon className={`h-3.5 w-3.5 ${phase.iconColor}`} />
              </motion.div>
              <span className={`text-xs font-semibold ${phase.iconColor}`}>
                {phase.label} Phase
              </span>
            </motion.div>
            
            {cycleInfo.daysUntilPeriod > 0 ? (
              <motion.p 
                className="text-sm text-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <span className="font-bold">{cycleInfo.daysUntilPeriod}</span> days until period
              </motion.p>
            ) : (
              <motion.p 
                className="text-sm text-foreground font-medium"
                animate={{ opacity: [1, 0.7, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Period expected
              </motion.p>
            )}
            
            <motion.p 
              className="text-[10px] text-muted-foreground mt-0.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {phase.tip}
            </motion.p>
          </div>

          {/* Fertile indicator */}
          <AnimatePresence>
            {cycleInfo.fertileWindow && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-wellness-green flex items-center justify-center shadow-lg"
              >
                <motion.div
                  animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="h-3.5 w-3.5 text-white" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </Link>
  );
}
