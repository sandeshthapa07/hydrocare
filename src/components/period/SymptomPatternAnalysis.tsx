import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Lightbulb, AlertTriangle, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays, format } from 'date-fns';
import { PeriodSymptomType } from '@/types';

interface SymptomPattern {
  symptom: PeriodSymptomType;
  label: string;
  cycleDays: number[];
  avgSeverity: number;
  frequency: number; // percentage of cycles
}

const symptomLabels: Record<PeriodSymptomType, string> = {
  cramps: 'Cramps',
  bloating: 'Bloating',
  headache: 'Headaches',
  backache: 'Backache',
  breast_tenderness: 'Breast tenderness',
  mood_swings: 'Mood swings',
  fatigue: 'Fatigue',
  acne: 'Acne',
  nausea: 'Nausea',
  cravings: 'Cravings',
  insomnia: 'Insomnia',
};

export function SymptomPatternAnalysis() {
  const { state } = useApp();

  const patterns = useMemo(() => {
    const { periodSymptoms, periodLogs, cycleData } = state;
    if (periodSymptoms.length < 3 || periodLogs.length === 0) return [];

    const avgCycle = cycleData.averageCycleLength || 28;
    const symptomPatterns: Map<PeriodSymptomType, { days: number[]; severities: number[]; cycles: Set<string> }> = new Map();

    periodSymptoms.forEach(symptom => {
      const symptomDate = new Date(symptom.date);
      
      // Find which cycle this symptom belongs to
      const relevantLog = periodLogs.find(log => {
        const start = new Date(log.startDate);
        const daysSince = differenceInDays(symptomDate, start);
        return daysSince >= 0 && daysSince < avgCycle;
      });

      if (relevantLog) {
        const cycleDay = differenceInDays(symptomDate, new Date(relevantLog.startDate)) + 1;
        
        if (!symptomPatterns.has(symptom.type)) {
          symptomPatterns.set(symptom.type, { days: [], severities: [], cycles: new Set() });
        }
        
        const pattern = symptomPatterns.get(symptom.type)!;
        pattern.days.push(cycleDay);
        pattern.severities.push(symptom.severity);
        pattern.cycles.add(relevantLog.id);
      }
    });

    const results: SymptomPattern[] = [];
    const totalCycles = periodLogs.length;

    symptomPatterns.forEach((data, symptomType) => {
      if (data.days.length >= 2) {
        const avgDay = Math.round(data.days.reduce((a, b) => a + b, 0) / data.days.length);
        const avgSeverity = data.severities.reduce((a, b) => a + b, 0) / data.severities.length;
        const frequency = (data.cycles.size / totalCycles) * 100;

        results.push({
          symptom: symptomType,
          label: symptomLabels[symptomType],
          cycleDays: [...new Set(data.days)].sort((a, b) => a - b),
          avgSeverity,
          frequency,
        });
      }
    });

    return results.sort((a, b) => b.frequency - a.frequency).slice(0, 5);
  }, [state.periodSymptoms, state.periodLogs, state.cycleData]);

  const insights = useMemo(() => {
    const results: string[] = [];
    
    patterns.forEach(pattern => {
      const mostCommonDay = pattern.cycleDays[Math.floor(pattern.cycleDays.length / 2)];
      const dayDescription = mostCommonDay <= 0 ? `${Math.abs(mostCommonDay) + 1} days before your period` :
                            mostCommonDay <= 5 ? `during your period (day ${mostCommonDay})` :
                            mostCommonDay <= 14 ? `mid-cycle (day ${mostCommonDay})` :
                            `${28 - mostCommonDay} days before your period`;
      
      results.push(`You often experience ${pattern.label.toLowerCase()} ${dayDescription}`);
    });

    return results;
  }, [patterns]);

  if (patterns.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-500" />
            Symptom Patterns
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              Log symptoms for a few cycles to see patterns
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
          <TrendingUp className="h-5 w-5 text-purple-500" />
          Symptom Patterns
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Pattern Cards */}
        <div className="space-y-2">
          {patterns.map((pattern, index) => (
            <motion.div
              key={pattern.symptom}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
            >
              <div className="flex-1">
                <p className="text-sm font-medium">{pattern.label}</p>
                <p className="text-xs text-muted-foreground">
                  Day {pattern.cycleDays.join(', ')} • {Math.round(pattern.frequency)}% of cycles
                </p>
              </div>
              <div className="flex gap-0.5">
                {[1, 2, 3].map(level => (
                  <div
                    key={level}
                    className={`w-2 h-2 rounded-full ${
                      level <= Math.round(pattern.avgSeverity)
                        ? 'bg-purple-500'
                        : 'bg-purple-200 dark:bg-purple-900'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Insights */}
        {insights.length > 0 && (
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <Lightbulb className="h-4 w-4" />
              <span className="text-xs font-medium">Insights</span>
            </div>
            {insights.slice(0, 3).map((insight, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="text-sm text-muted-foreground"
              >
                • {insight}
              </motion.p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}