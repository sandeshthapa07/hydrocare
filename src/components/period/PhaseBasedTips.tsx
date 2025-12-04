import { motion } from 'framer-motion';
import { 
  Droplet, Moon, Sun, Sparkles, Heart, Coffee, 
  Dumbbell, Bed, Apple, Brain, Pill
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PhaseBasedTipsProps {
  phase: 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'unknown';
  cycleDay: number | null;
}

const phaseTips = {
  menstrual: {
    title: 'Period Phase',
    subtitle: 'Focus on rest & recovery',
    color: 'text-period-pink',
    bgColor: 'bg-period-pink/10',
    borderColor: 'border-period-pink/20',
    tips: [
      { icon: Bed, text: 'Get extra rest', detail: 'Your body is working hard' },
      { icon: Droplet, text: 'Stay hydrated', detail: 'Helps reduce cramps' },
      { icon: Apple, text: 'Iron-rich foods', detail: 'Spinach, red meat, beans' },
      { icon: Coffee, text: 'Limit caffeine', detail: 'Can worsen cramps' },
    ]
  },
  follicular: {
    title: 'Follicular Phase',
    subtitle: 'Energy is building up',
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    borderColor: 'border-primary/20',
    tips: [
      { icon: Dumbbell, text: 'Great for workouts', detail: 'Energy levels rising' },
      { icon: Brain, text: 'Start new projects', detail: 'Creativity peaks' },
      { icon: Sun, text: 'Social activities', detail: 'Mood is improving' },
      { icon: Apple, text: 'Fresh foods', detail: 'Light, energizing meals' },
    ]
  },
  ovulation: {
    title: 'Ovulation Phase',
    subtitle: 'Peak energy & fertility',
    color: 'text-wellness-green',
    bgColor: 'bg-wellness-green/10',
    borderColor: 'border-wellness-green/20',
    tips: [
      { icon: Sparkles, text: 'Peak fertility', detail: 'Best time to conceive' },
      { icon: Dumbbell, text: 'High-intensity OK', detail: 'Energy at maximum' },
      { icon: Heart, text: 'Communication', detail: 'Social skills enhanced' },
      { icon: Sun, text: 'Confidence boost', detail: 'Natural glow effect' },
    ]
  },
  luteal: {
    title: 'Luteal Phase',
    subtitle: 'Time for self-care',
    color: 'text-wellness-gold',
    bgColor: 'bg-wellness-gold/10',
    borderColor: 'border-wellness-gold/20',
    tips: [
      { icon: Moon, text: 'Gentle exercise', detail: 'Yoga, walking preferred' },
      { icon: Apple, text: 'Complex carbs', detail: 'Helps with cravings' },
      { icon: Pill, text: 'Magnesium helps', detail: 'Reduces PMS symptoms' },
      { icon: Bed, text: 'Prioritize sleep', detail: 'May feel more tired' },
    ]
  },
  unknown: {
    title: 'Start Tracking',
    subtitle: 'Log your period to get insights',
    color: 'text-muted-foreground',
    bgColor: 'bg-muted',
    borderColor: 'border-border',
    tips: []
  }
};

export function PhaseBasedTips({ phase, cycleDay }: PhaseBasedTipsProps) {
  const currentPhase = phaseTips[phase];

  if (phase === 'unknown') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Card className={`border-0 shadow-card overflow-hidden ${currentPhase.bgColor} bg-opacity-50`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <motion.span 
                  className={currentPhase.color}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {currentPhase.title}
                </motion.span>
              </CardTitle>
              <motion.p 
                className="text-xs text-muted-foreground mt-0.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {currentPhase.subtitle}
              </motion.p>
            </div>
            {cycleDay && (
              <motion.div 
                className={`${currentPhase.bgColor} px-3 py-1.5 rounded-full border ${currentPhase.borderColor}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                whileHover={{ scale: 1.05 }}
              >
                <span className={`text-xs font-bold ${currentPhase.color}`}>
                  Day {cycleDay}
                </span>
              </motion.div>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 gap-2.5">
            {currentPhase.tips.map((tip, index) => (
              <motion.div
                key={tip.text}
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.08, type: "spring", stiffness: 400, damping: 20 }}
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="bg-card/80 backdrop-blur-sm rounded-xl p-3 shadow-sm border border-border/30"
              >
                <div className="flex items-start gap-2.5">
                  <motion.div 
                    className={`p-1.5 rounded-lg ${currentPhase.bgColor}`}
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <tip.icon className={`h-4 w-4 ${currentPhase.color}`} />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground">{tip.text}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{tip.detail}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
