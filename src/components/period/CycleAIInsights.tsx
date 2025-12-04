import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Brain, AlertTriangle, Lightbulb, TrendingUp, Heart, Stethoscope } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/contexts/AppContext';
import { differenceInDays } from 'date-fns';

interface AIInsight {
  id: string;
  type: 'warning' | 'tip' | 'pattern' | 'achievement';
  icon: typeof AlertTriangle;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export function CycleAIInsights() {
  const { state } = useApp();

  const insights = useMemo(() => {
    const results: AIInsight[] = [];
    const { periodLogs, periodSymptoms, cycleData } = state;

    if (periodLogs.length < 2) {
      return [{
        id: 'start',
        type: 'tip' as const,
        icon: Lightbulb,
        title: 'Start Tracking',
        description: 'Log at least 2-3 cycles to receive personalized AI insights about your menstrual health.',
        priority: 'low' as const,
      }];
    }

    // Calculate cycle lengths
    const sortedLogs = [...periodLogs].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
    
    const cycleLengths: number[] = [];
    for (let i = 0; i < sortedLogs.length - 1; i++) {
      const length = differenceInDays(
        new Date(sortedLogs[i + 1].startDate),
        new Date(sortedLogs[i].startDate)
      );
      if (length > 0 && length < 60) cycleLengths.push(length);
    }

    // Check for irregularity
    if (cycleLengths.length >= 3) {
      const avg = cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length;
      const variance = cycleLengths.reduce((sum, len) => sum + Math.pow(len - avg, 2), 0) / cycleLengths.length;
      const stdDev = Math.sqrt(variance);

      if (stdDev > 7) {
        results.push({
          id: 'irregular',
          type: 'warning',
          icon: AlertTriangle,
          title: 'Irregular Cycles Detected',
          description: `Your cycle varies by ${Math.round(stdDev)} days on average. This could be normal, but consider consulting a doctor if this is new or concerning.`,
          priority: 'high',
        });
      } else if (stdDev <= 3) {
        results.push({
          id: 'regular',
          type: 'achievement',
          icon: TrendingUp,
          title: 'Regular Cycles',
          description: 'Your cycles are very consistent! This is a good sign of hormonal balance.',
          priority: 'low',
        });
      }

      // Short or long cycles
      if (avg < 21) {
        results.push({
          id: 'short-cycle',
          type: 'warning',
          icon: Stethoscope,
          title: 'Short Cycles',
          description: 'Your average cycle is shorter than 21 days. Consider discussing this with your healthcare provider.',
          priority: 'high',
        });
      } else if (avg > 35) {
        results.push({
          id: 'long-cycle',
          type: 'warning',
          icon: Stethoscope,
          title: 'Long Cycles',
          description: 'Your average cycle is longer than 35 days. This might be worth discussing with a doctor if persistent.',
          priority: 'medium',
        });
      }
    }

    // Check for severe symptoms
    const severeSymptoms = periodSymptoms.filter(s => s.severity === 3);
    const severeTypes = [...new Set(severeSymptoms.map(s => s.type))];
    
    if (severeTypes.includes('cramps') && severeSymptoms.filter(s => s.type === 'cramps').length >= 3) {
      results.push({
        id: 'severe-cramps',
        type: 'warning',
        icon: AlertTriangle,
        title: 'Recurring Severe Cramps',
        description: 'You\'ve logged severe cramps multiple times. If pain significantly impacts daily life, consider speaking with a healthcare provider about pain management options.',
        priority: 'high',
      });
    }

    // TTC-specific insights
    if (cycleData.mode === 'trying_to_conceive') {
      results.push({
        id: 'ttc-tip',
        type: 'tip',
        icon: Heart,
        title: 'Fertility Tip',
        description: 'Your fertile window is typically 5 days before ovulation through 1 day after. Log ovulation tests and basal body temperature for more accurate predictions.',
        priority: 'medium',
      });
    }

    // General health tip
    if (results.length < 3) {
      results.push({
        id: 'general-tip',
        type: 'tip',
        icon: Lightbulb,
        title: 'Health Tip',
        description: 'Regular exercise, adequate sleep, and stress management can help regulate your menstrual cycle and reduce symptoms.',
        priority: 'low',
      });
    }

    return results.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }).slice(0, 4);
  }, [state.periodLogs, state.periodSymptoms, state.cycleData]);

  const typeStyles = {
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-200 dark:border-amber-800',
      iconBg: 'bg-amber-500/20',
      iconColor: 'text-amber-600 dark:text-amber-400',
    },
    tip: {
      bg: 'bg-sky-500/10',
      border: 'border-sky-200 dark:border-sky-800',
      iconBg: 'bg-sky-500/20',
      iconColor: 'text-sky-600 dark:text-sky-400',
    },
    pattern: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-200 dark:border-purple-800',
      iconBg: 'bg-purple-500/20',
      iconColor: 'text-purple-600 dark:text-purple-400',
    },
    achievement: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-200 dark:border-emerald-800',
      iconBg: 'bg-emerald-500/20',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
    },
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Insights
          </CardTitle>
          <Badge variant="secondary" className="text-[10px] bg-purple-500/20 text-purple-700 dark:text-purple-300">
            Premium
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          const style = typeStyles[insight.type];
          
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-3 rounded-xl ${style.bg} border ${style.border}`}
            >
              <div className="flex gap-3">
                <div className={`w-8 h-8 rounded-lg ${style.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-4 w-4 ${style.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{insight.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{insight.description}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}