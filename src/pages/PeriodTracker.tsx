import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, Droplet, Heart, Moon, Sun, Sparkles, Plus, 
  ChevronLeft, ChevronRight, TrendingUp, Activity, Settings
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useApp } from '@/contexts/AppContext';
import { CycleCalendar } from '@/components/period/CycleCalendar';
import { PeriodLogSheet } from '@/components/period/PeriodLogSheet';
import { PeriodSymptomSheet } from '@/components/period/PeriodSymptomSheet';
import { OvulationLogSheet } from '@/components/period/OvulationLogSheet';
import { CycleInsights } from '@/components/period/CycleInsights';
import { PhaseBasedTips } from '@/components/period/PhaseBasedTips';
import { UpcomingCycleEvents } from '@/components/period/UpcomingCycleEvents';
import { SymptomPatternAnalysis } from '@/components/period/SymptomPatternAnalysis';
import { CycleHistoryChart } from '@/components/period/CycleHistoryChart';
import { PeriodRemindersSettings } from '@/components/period/PeriodRemindersSettings';
import { CycleModeSettings } from '@/components/period/CycleModeSettings';
import { CycleAIInsights } from '@/components/period/CycleAIInsights';
import { CycleDataExport } from '@/components/period/CycleDataExport';
import { format, differenceInDays, addDays } from 'date-fns';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 400, damping: 25 }
  },
};

export default function PeriodTracker() {
  const { state } = useApp();
  const [showPeriodLog, setShowPeriodLog] = useState(false);
  const [showSymptomLog, setShowSymptomLog] = useState(false);
  const [showOvulationLog, setShowOvulationLog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const isTTCMode = state.cycleData.mode === 'trying_to_conceive';

  // Calculate cycle data
  const cycleInfo = useMemo(() => {
    const { cycleData } = state;
    if (!cycleData.lastPeriodStart) {
      return {
        cycleDay: null,
        daysUntilPeriod: null,
        phase: 'unknown' as const,
        fertileWindow: false,
        ovulationDay: false,
      };
    }

    const today = new Date();
    const lastStart = new Date(cycleData.lastPeriodStart);
    const cycleDay = differenceInDays(today, lastStart) + 1;
    const avgCycle = cycleData.averageCycleLength || 28;
    const daysUntilPeriod = avgCycle - cycleDay;
    
    // Calculate phase
    let phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'unknown' = 'unknown';
    const avgPeriod = cycleData.averagePeriodLength || 5;
    
    if (cycleDay <= avgPeriod) {
      phase = 'menstrual';
    } else if (cycleDay <= 13) {
      phase = 'follicular';
    } else if (cycleDay >= 14 && cycleDay <= 16) {
      phase = 'ovulation';
    } else {
      phase = 'luteal';
    }

    // Fertile window is typically days 10-16
    const fertileWindow = cycleDay >= 10 && cycleDay <= 16;
    const ovulationDay = cycleDay === 14;

    return { cycleDay, daysUntilPeriod, phase, fertileWindow, ovulationDay };
  }, [state.cycleData]);

  const phaseColors = {
    menstrual: { bg: 'bg-period-pink/20', text: 'text-period-pink', label: 'Period', gradient: 'from-period-pink/30 to-period-rose/10' },
    follicular: { bg: 'bg-primary/20', text: 'text-primary', label: 'Follicular', gradient: 'from-primary/30 to-secondary/10' },
    ovulation: { bg: 'bg-wellness-green/20', text: 'text-wellness-green', label: 'Ovulation', gradient: 'from-wellness-green/30 to-wellness-green/10' },
    luteal: { bg: 'bg-wellness-gold/20', text: 'text-wellness-gold', label: 'Luteal', gradient: 'from-wellness-gold/30 to-wellness-gold/10' },
    unknown: { bg: 'bg-muted', text: 'text-muted-foreground', label: 'Track to see', gradient: 'from-muted to-background' },
  };

  const currentPhase = phaseColors[cycleInfo.phase];

  // Calculate progress for cycle ring
  const cycleProgress = cycleInfo.cycleDay 
    ? Math.min((cycleInfo.cycleDay / (state.cycleData.averageCycleLength || 28)) * 100, 100)
    : 0;

  return (
    <PageContainer>
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute -top-32 -left-32 w-64 h-64 rounded-full bg-period-pink/15 blur-3xl"
          animate={{ 
            x: [0, 20, 0], 
            y: [0, -15, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-1/4 -right-24 w-72 h-72 rounded-full bg-period-rose/10 blur-3xl"
          animate={{ 
            x: [0, -15, 0], 
            y: [0, 20, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-32 left-1/3 w-48 h-48 rounded-full bg-secondary/10 blur-3xl"
          animate={{ 
            x: [0, 25, 0], 
            y: [0, -20, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4 relative"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <motion.h1 
              className="text-2xl font-bold text-foreground"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              Period Tracker
            </motion.h1>
            <motion.p 
              className="text-sm text-muted-foreground"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              {isTTCMode ? 'Trying to conceive mode' : 'Track your cycle & fertility'}
            </motion.p>
          </div>
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-card ${
              isTTCMode ? 'bg-wellness-green/20' : 'bg-period-pink/20'
            }`}
          >
            <Heart className={`h-6 w-6 ${isTTCMode ? 'text-wellness-green' : 'text-period-pink'}`} />
          </motion.div>
        </motion.div>

        {/* Cycle Overview Card */}
        <motion.div variants={itemVariants}>
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Card className={`overflow-hidden border-0 shadow-card ${
              isTTCMode 
                ? 'bg-gradient-to-br from-wellness-green/15 via-wellness-green/5 to-primary/10'
                : 'bg-gradient-to-br from-period-pink/15 via-period-rose/5 to-secondary/10'
            }`}>
              <CardContent className="p-5">
                <div className="flex items-center gap-5">
                  {/* Cycle Ring */}
                  <div className="relative w-24 h-24 flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="42"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className={isTTCMode ? "text-wellness-green/20" : "text-period-pink/20"}
                      />
                      <motion.circle
                        cx="48"
                        cy="48"
                        r="42"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        className={isTTCMode ? "text-wellness-green" : "text-period-pink"}
                        initial={{ strokeDasharray: '264', strokeDashoffset: '264' }}
                        animate={{ strokeDashoffset: 264 - (264 * cycleProgress) / 100 }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                      />
                    </svg>
                    <motion.div 
                      className="absolute inset-0 flex flex-col items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                    >
                      {cycleInfo.cycleDay ? (
                        <>
                          <span className="text-2xl font-bold text-foreground">
                            {cycleInfo.cycleDay}
                          </span>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Day</span>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground text-center px-2">
                          Log period to start
                        </span>
                      )}
                    </motion.div>
                  </div>

                  {/* Cycle Info */}
                  <div className="flex-1 space-y-2">
                    <motion.div 
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${currentPhase.bg}`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <span className={`text-xs font-semibold ${currentPhase.text}`}>
                        {currentPhase.label} Phase
                      </span>
                    </motion.div>
                    
                    {cycleInfo.daysUntilPeriod !== null && cycleInfo.daysUntilPeriod > 0 && (
                      <motion.p 
                        className="text-sm text-foreground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                      >
                        <span className="font-bold text-lg">{cycleInfo.daysUntilPeriod}</span> days until next period
                      </motion.p>
                    )}
                    
                    <AnimatePresence>
                      {cycleInfo.fertileWindow && (
                        <motion.div 
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="flex items-center gap-1.5 text-wellness-green"
                        >
                          <motion.div
                            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Sparkles className="h-4 w-4" />
                          </motion.div>
                          <span className="text-xs font-semibold">
                            {isTTCMode ? 'Best time to conceive!' : 'Fertile Window'}
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {state.cycleData.predictedNextPeriod && (
                      <p className="text-xs text-muted-foreground">
                        Next period: ~{format(new Date(state.cycleData.predictedNextPeriod), 'MMM d')}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
          {[
            { 
              icon: Droplet, 
              label: 'Log Period', 
              color: 'text-period-pink', 
              bg: 'bg-period-pink/15',
              borderColor: 'border-period-pink/30',
              hoverBg: 'hover:bg-period-pink/20',
              onClick: () => setShowPeriodLog(true)
            },
            { 
              icon: Activity, 
              label: 'Symptoms', 
              color: 'text-secondary', 
              bg: 'bg-secondary/15',
              borderColor: 'border-secondary/30',
              hoverBg: 'hover:bg-secondary/20',
              onClick: () => setShowSymptomLog(true)
            },
            { 
              icon: Sparkles, 
              label: 'Ovulation', 
              color: 'text-wellness-green', 
              bg: 'bg-wellness-green/15',
              borderColor: 'border-wellness-green/30',
              hoverBg: 'hover:bg-wellness-green/20',
              onClick: () => setShowOvulationLog(true)
            },
          ].map((action, index) => (
            <motion.div
              key={action.label}
              whileHover={{ y: -6, scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                variant="outline"
                className={`h-auto w-full flex-col gap-2 py-4 border-2 ${action.borderColor} ${action.hoverBg} bg-card/50 backdrop-blur-sm shadow-card`}
                onClick={action.onClick}
              >
                <motion.div 
                  className={`w-11 h-11 rounded-xl ${action.bg} flex items-center justify-center`}
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.4 }}
                >
                  <action.icon className={`h-5 w-5 ${action.color}`} />
                </motion.div>
                <span className="text-xs font-semibold">{action.label}</span>
              </Button>
            </motion.div>
          ))}
        </motion.div>

        {/* Tabs for different sections */}
        <motion.div variants={itemVariants}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 h-auto p-1.5 bg-muted/50 backdrop-blur-sm rounded-2xl">
              {['overview', 'insights', 'history', 'settings'].map((tab) => (
                <TabsTrigger 
                  key={tab}
                  value={tab} 
                  className="text-xs py-2.5 rounded-xl data-[state=active]:bg-card data-[state=active]:shadow-card capitalize transition-all duration-200"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>

            <AnimatePresence mode="wait">
              <TabsContent value="overview" className="space-y-4 mt-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <PhaseBasedTips phase={cycleInfo.phase} cycleDay={cycleInfo.cycleDay} />
                </motion.div>
                <UpcomingCycleEvents />
                <CycleCalendar />
                
                {/* Legend */}
                <motion.div 
                  className="flex flex-wrap gap-4 justify-center py-3 px-4 bg-card/50 backdrop-blur-sm rounded-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {[
                    { color: 'bg-period-pink', label: 'Period' },
                    { color: 'bg-wellness-green', label: 'Fertile' },
                    { color: 'bg-wellness-gold', label: 'Ovulation' },
                    { color: 'bg-secondary', label: 'PMS' },
                  ].map((item) => (
                    <motion.div 
                      key={item.label}
                      className="flex items-center gap-1.5"
                      whileHover={{ scale: 1.1 }}
                    >
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <span className="text-xs text-muted-foreground">{item.label}</span>
                    </motion.div>
                  ))}
                </motion.div>
              </TabsContent>

              <TabsContent value="insights" className="space-y-4 mt-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <CycleAIInsights />
                  <SymptomPatternAnalysis />
                  <CycleInsights />
                </motion.div>
              </TabsContent>

              <TabsContent value="history" className="space-y-4 mt-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <CycleHistoryChart />
                  <CycleCalendar />
                </motion.div>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4 mt-4">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <CycleModeSettings />
                  <PeriodRemindersSettings />
                  <CycleDataExport />
                </motion.div>
              </TabsContent>
            </AnimatePresence>
          </Tabs>
        </motion.div>
      </motion.div>

      {/* Sheets */}
      <PeriodLogSheet open={showPeriodLog} onOpenChange={setShowPeriodLog} />
      <PeriodSymptomSheet open={showSymptomLog} onOpenChange={setShowSymptomLog} />
      <OvulationLogSheet open={showOvulationLog} onOpenChange={setShowOvulationLog} />
    </PageContainer>
  );
}
