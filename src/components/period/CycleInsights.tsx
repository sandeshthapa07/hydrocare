import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Clock, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays } from 'date-fns';

export function CycleInsights() {
  const { state } = useApp();
  const { cycleData, periodLogs, periodSymptoms } = state;

  const insights = useMemo(() => {
    // Calculate average cycle length from history
    let avgCycleLength = cycleData.averageCycleLength || 28;
    if (periodLogs.length >= 2) {
      const sortedLogs = [...periodLogs].sort(
        (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      );
      const cycleLengths: number[] = [];
      for (let i = 0; i < sortedLogs.length - 1; i++) {
        const length = differenceInDays(
          new Date(sortedLogs[i].startDate),
          new Date(sortedLogs[i + 1].startDate)
        );
        if (length > 0 && length < 60) {
          cycleLengths.push(length);
        }
      }
      if (cycleLengths.length > 0) {
        avgCycleLength = Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length);
      }
    }

    // Calculate average period length
    let avgPeriodLength = cycleData.averagePeriodLength || 5;
    const completedPeriods = periodLogs.filter(log => log.endDate);
    if (completedPeriods.length > 0) {
      const periodLengths = completedPeriods.map(log => 
        differenceInDays(new Date(log.endDate!), new Date(log.startDate)) + 1
      );
      avgPeriodLength = Math.round(periodLengths.reduce((a, b) => a + b, 0) / periodLengths.length);
    }

    // Calculate regularity (standard deviation)
    let regularity = 100;
    if (periodLogs.length >= 3) {
      const sortedLogs = [...periodLogs].sort(
        (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
      );
      const cycleLengths: number[] = [];
      for (let i = 0; i < sortedLogs.length - 1; i++) {
        const length = differenceInDays(
          new Date(sortedLogs[i].startDate),
          new Date(sortedLogs[i + 1].startDate)
        );
        if (length > 0 && length < 60) {
          cycleLengths.push(length);
        }
      }
      if (cycleLengths.length >= 2) {
        const mean = cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length;
        const variance = cycleLengths.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / cycleLengths.length;
        const stdDev = Math.sqrt(variance);
        // Convert to regularity score (lower std dev = higher regularity)
        regularity = Math.max(0, Math.min(100, Math.round(100 - (stdDev * 10))));
      }
    }

    // Most common symptoms
    const symptomCounts: Record<string, number> = {};
    periodSymptoms.forEach(s => {
      symptomCounts[s.type] = (symptomCounts[s.type] || 0) + 1;
    });
    const topSymptoms = Object.entries(symptomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type]) => type.replace('_', ' '));

    return {
      avgCycleLength,
      avgPeriodLength,
      regularity,
      topSymptoms,
      totalCycles: periodLogs.length,
    };
  }, [cycleData, periodLogs, periodSymptoms]);

  if (periodLogs.length === 0) {
    return (
      <Card className="bg-muted/50">
        <CardContent className="py-8 text-center">
          <Calendar className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h3 className="font-medium text-foreground mb-1">Start Tracking</h3>
          <p className="text-sm text-muted-foreground">
            Log your first period to see cycle insights and predictions
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Cycle Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-3 text-center"
          >
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {insights.avgCycleLength}
            </p>
            <p className="text-xs text-muted-foreground">Avg Cycle</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 text-center"
          >
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {insights.avgPeriodLength}
            </p>
            <p className="text-xs text-muted-foreground">Avg Period</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3 text-center"
          >
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {insights.regularity}%
            </p>
            <p className="text-xs text-muted-foreground">Regularity</p>
          </motion.div>
        </div>

        {/* Top Symptoms */}
        {insights.topSymptoms.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="bg-muted/50 rounded-xl p-3"
          >
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-medium">Common Symptoms</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {insights.topSymptoms.map((symptom, i) => (
                <span
                  key={symptom}
                  className="px-2.5 py-1 bg-card rounded-full text-xs font-medium capitalize"
                >
                  {symptom}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Cycles Logged */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between text-sm"
        >
          <span className="text-muted-foreground">Cycles Logged</span>
          <span className="font-medium">{insights.totalCycles}</span>
        </motion.div>
      </CardContent>
    </Card>
  );
}
