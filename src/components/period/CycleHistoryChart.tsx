import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays, format } from 'date-fns';

export function CycleHistoryChart() {
  const { state } = useApp();

  const chartData = useMemo(() => {
    const { periodLogs } = state;
    if (periodLogs.length < 2) return { cycles: [], periods: [], avgCycle: 0, avgPeriod: 0, trend: 'stable' as const };

    const sortedLogs = [...periodLogs].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    const cycles: { month: string; length: number }[] = [];
    const periods: { month: string; length: number }[] = [];

    for (let i = 0; i < sortedLogs.length; i++) {
      const log = sortedLogs[i];
      const start = new Date(log.startDate);
      const end = log.endDate ? new Date(log.endDate) : null;
      
      // Period length
      if (end) {
        const periodLength = differenceInDays(end, start) + 1;
        periods.push({
          month: format(start, 'MMM'),
          length: periodLength,
        });
      }

      // Cycle length (from this period to next)
      if (i < sortedLogs.length - 1) {
        const nextStart = new Date(sortedLogs[i + 1].startDate);
        const cycleLength = differenceInDays(nextStart, start);
        if (cycleLength > 0 && cycleLength < 60) { // Valid cycle range
          cycles.push({
            month: format(start, 'MMM'),
            length: cycleLength,
          });
        }
      }
    }

    const avgCycle = cycles.length > 0 
      ? Math.round(cycles.reduce((a, b) => a + b.length, 0) / cycles.length)
      : 0;
    const avgPeriod = periods.length > 0
      ? Math.round((periods.reduce((a, b) => a + b.length, 0) / periods.length) * 10) / 10
      : 0;

    // Calculate trend
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (cycles.length >= 3) {
      const recentAvg = cycles.slice(-2).reduce((a, b) => a + b.length, 0) / 2;
      const olderAvg = cycles.slice(0, -2).reduce((a, b) => a + b.length, 0) / (cycles.length - 2);
      if (recentAvg - olderAvg > 2) trend = 'increasing';
      else if (olderAvg - recentAvg > 2) trend = 'decreasing';
    }

    return { 
      cycles: cycles.slice(-6), 
      periods: periods.slice(-6), 
      avgCycle, 
      avgPeriod, 
      trend 
    };
  }, [state.periodLogs]);

  const maxCycleLength = Math.max(...chartData.cycles.map(c => c.length), 35);
  const maxPeriodLength = Math.max(...chartData.periods.map(p => p.length), 7);

  if (chartData.cycles.length === 0 && chartData.periods.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-rose-500" />
            Cycle History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              Log at least 2 periods to see history
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-rose-500" />
          Cycle History
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Cycle Length Chart */}
        {chartData.cycles.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">Cycle Length</span>
              <div className="flex items-center gap-1 text-xs">
                {chartData.trend === 'increasing' && <TrendingUp className="h-3 w-3 text-amber-500" />}
                {chartData.trend === 'decreasing' && <TrendingDown className="h-3 w-3 text-emerald-500" />}
                {chartData.trend === 'stable' && <Minus className="h-3 w-3 text-muted-foreground" />}
                <span className="text-muted-foreground">Avg: {chartData.avgCycle} days</span>
              </div>
            </div>
            <div className="flex items-end gap-1 h-20">
              {chartData.cycles.map((cycle, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${(cycle.length / maxCycleLength) * 100}%` }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="flex-1 relative group"
                >
                  <div 
                    className={`w-full rounded-t-sm ${
                      Math.abs(cycle.length - chartData.avgCycle) <= 2 
                        ? 'bg-emerald-500' 
                        : Math.abs(cycle.length - chartData.avgCycle) <= 5
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ height: '100%' }}
                  />
                  <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground">
                    {cycle.month}
                  </span>
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {cycle.length}d
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Period Length Chart */}
        {chartData.periods.length > 0 && (
          <div className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">Period Length</span>
              <span className="text-xs text-muted-foreground">Avg: {chartData.avgPeriod} days</span>
            </div>
            <div className="flex items-end gap-1 h-16">
              {chartData.periods.map((period, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${(period.length / maxPeriodLength) * 100}%` }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="flex-1 relative group"
                >
                  <div 
                    className="w-full rounded-t-sm bg-rose-400"
                    style={{ height: '100%' }}
                  />
                  <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground">
                    {period.month}
                  </span>
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {period.length}d
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex gap-4 pt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Regular</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Slight variation</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Irregular</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}