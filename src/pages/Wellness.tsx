import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, Sun, Moon, Battery, Coffee, Utensils, 
  Smile, Frown, Meh, BedDouble, Activity, Target,
  CheckCircle2, Circle, Sparkles, TrendingUp
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface DailyCheckIn {
  mood: number;
  energy: number;
  sleep: number;
  meals: number;
  date: string;
}

const moodOptions = [
  { value: 1, icon: Frown, label: 'Bad', color: '#FF6B6B' },
  { value: 2, icon: Meh, label: 'Okay', color: '#FFE66D' },
  { value: 3, icon: Smile, label: 'Good', color: '#2EC4B6' },
];

const energyLevels = [
  { value: 1, label: 'Low', icon: Battery },
  { value: 2, label: 'Medium', icon: Battery },
  { value: 3, label: 'High', icon: Battery },
];

const sleepOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const healthTips = [
  {
    title: 'Morning Sunlight',
    description: 'Get 10-15 minutes of morning sunlight to regulate your circadian rhythm and boost mood.',
    icon: Sun,
    category: 'Energy',
  },
  {
    title: 'Stay Hydrated',
    description: 'Drink water first thing in the morning to kickstart your metabolism.',
    icon: Coffee,
    category: 'Hydration',
  },
  {
    title: 'Move Every Hour',
    description: 'Take a short walk or stretch every hour to improve circulation and focus.',
    icon: Activity,
    category: 'Activity',
  },
  {
    title: 'Quality Sleep',
    description: 'Avoid screens 30 minutes before bed for better sleep quality.',
    icon: Moon,
    category: 'Sleep',
  },
  {
    title: 'Mindful Eating',
    description: 'Eat slowly and without distractions to improve digestion.',
    icon: Utensils,
    category: 'Nutrition',
  },
  {
    title: 'Deep Breathing',
    description: 'Practice 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s.',
    icon: Heart,
    category: 'Stress',
  },
];

export default function Wellness() {
  const { state } = useApp();
  const { toast } = useToast();
  const today = new Date().toDateString();

  const [checkIn, setCheckIn] = useState<DailyCheckIn>(() => {
    const saved = localStorage.getItem(`wellness-${today}`);
    return saved ? JSON.parse(saved) : { mood: 0, energy: 0, sleep: 0, meals: 0, date: today };
  });

  const [showCheckInComplete, setShowCheckInComplete] = useState(false);

  const saveCheckIn = (updated: DailyCheckIn) => {
    setCheckIn(updated);
    localStorage.setItem(`wellness-${today}`, JSON.stringify(updated));
  };

  const handleMoodSelect = (mood: number) => {
    saveCheckIn({ ...checkIn, mood });
  };

  const handleEnergySelect = (energy: number) => {
    saveCheckIn({ ...checkIn, energy });
  };

  const handleSleepSelect = (sleep: number) => {
    saveCheckIn({ ...checkIn, sleep });
  };

  const handleMealsSelect = (meals: number) => {
    saveCheckIn({ ...checkIn, meals });
  };

  const isCheckInComplete = checkIn.mood > 0 && checkIn.energy > 0 && checkIn.sleep > 0;

  const calculateWellnessScore = () => {
    if (!isCheckInComplete) return 0;
    const moodScore = (checkIn.mood / 3) * 30;
    const energyScore = (checkIn.energy / 3) * 30;
    const sleepScore = Math.min(checkIn.sleep / 8, 1) * 40;
    return Math.round(moodScore + energyScore + sleepScore);
  };

  const wellnessScore = calculateWellnessScore();

  // Get current hour for tip rotation
  const currentHour = new Date().getHours();
  const tipIndex = currentHour % healthTips.length;
  const currentTip = healthTips[tipIndex];
  const TipIcon = currentTip.icon;

  return (
    <PageContainer
      header={
        <h1 className="text-xl font-bold text-foreground">Wellness</h1>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Daily Check-in Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden bg-card rounded-2xl p-5 shadow-card"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl gradient-primary">
                <Heart className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h2 className="font-semibold text-foreground">Daily Check-in</h2>
                <p className="text-xs text-muted-foreground">How are you feeling today?</p>
              </div>
            </div>
            {isCheckInComplete && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-medium">
                <CheckCircle2 className="h-3 w-3" />
                Complete
              </div>
            )}
          </div>

          {/* Mood */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Mood</p>
            <div className="flex gap-2">
              {moodOptions.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleMoodSelect(option.value)}
                    className={cn(
                      'flex-1 flex flex-col items-center gap-1 p-3 rounded-xl transition-all',
                      checkIn.mood === option.value
                        ? 'bg-primary/10 ring-2 ring-primary'
                        : 'bg-muted hover:bg-muted/80'
                    )}
                  >
                    <Icon 
                      className="h-6 w-6" 
                      style={{ color: checkIn.mood === option.value ? option.color : 'hsl(var(--muted-foreground))' }}
                    />
                    <span className="text-xs font-medium">{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Energy */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">Energy Level</p>
            <div className="flex gap-2">
              {energyLevels.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleEnergySelect(option.value)}
                  className={cn(
                    'flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all',
                    checkIn.energy === option.value
                      ? 'gradient-primary text-primary-foreground shadow-button'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sleep */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">
              Sleep: {checkIn.sleep > 0 ? `${checkIn.sleep} hours` : 'Select hours'}
            </p>
            <div className="flex gap-1 flex-wrap">
              {sleepOptions.map((hours) => (
                <button
                  key={hours}
                  onClick={() => handleSleepSelect(hours)}
                  className={cn(
                    'w-9 h-9 rounded-lg text-sm font-medium transition-all',
                    checkIn.sleep === hours
                      ? 'gradient-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {hours}
                </button>
              ))}
            </div>
          </div>

          {/* Meals */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">Meals eaten today</p>
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => handleMealsSelect(num)}
                  className={cn(
                    'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                    checkIn.meals >= num
                      ? 'bg-secondary/20 text-secondary'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Wellness Score */}
        {isCheckInComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="gradient-primary rounded-2xl p-5 text-primary-foreground"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80">Today's Wellness Score</p>
                <h2 className="text-3xl font-bold">{wellnessScore}/100</h2>
                <p className="text-sm opacity-70 mt-1">
                  {wellnessScore >= 80 ? 'Excellent! Keep it up! 🌟' : 
                   wellnessScore >= 60 ? 'Good progress today! 💪' : 
                   'Take care of yourself today 💙'}
                </p>
              </div>
              <div className="relative w-16 h-16">
                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="6"
                    fill="none"
                  />
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="white"
                    strokeWidth="6"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: '0 176' }}
                    animate={{ strokeDasharray: `${wellnessScore * 1.76} 176` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </svg>
              </div>
            </div>
          </motion.div>
        )}

        {/* Health Tips */}
        <section>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Health Tips
          </h3>
          
          {/* Featured Tip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4 border border-primary/20 mb-3"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-primary/20">
                <TipIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <span className="text-xs text-primary font-medium">{currentTip.category}</span>
                <h4 className="font-semibold text-foreground">{currentTip.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{currentTip.description}</p>
              </div>
            </div>
          </motion.div>

          {/* Other Tips Grid */}
          <div className="grid grid-cols-2 gap-3">
            {healthTips
              .filter((_, i) => i !== tipIndex)
              .slice(0, 4)
              .map((tip, index) => {
                const Icon = tip.icon;
                return (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + index * 0.05 }}
                    className="bg-card rounded-xl p-3 shadow-card"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="h-4 w-4 text-primary" />
                      <span className="text-xs text-muted-foreground">{tip.category}</span>
                    </div>
                    <h4 className="font-medium text-sm text-foreground">{tip.title}</h4>
                  </motion.div>
                );
              })}
          </div>
        </section>

        {/* Quick Stats */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">Today's Progress</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card rounded-xl p-3 shadow-card text-center">
              <Target className="h-5 w-5 mx-auto mb-1 text-primary" />
              <p className="text-lg font-bold text-foreground">
                {Math.round((state.todayHydration / state.hydrationGoal.dailyGoalMl) * 100)}%
              </p>
              <p className="text-xs text-muted-foreground">Hydration</p>
            </div>
            <div className="bg-card rounded-xl p-3 shadow-card text-center">
              <Activity className="h-5 w-5 mx-auto mb-1 text-secondary" />
              <p className="text-lg font-bold text-foreground">
                {state.vitalsLogs.filter(v => 
                  new Date(v.loggedAt).toDateString() === today
                ).length}
              </p>
              <p className="text-xs text-muted-foreground">Vitals</p>
            </div>
            <div className="bg-card rounded-xl p-3 shadow-card text-center">
              <CheckCircle2 className="h-5 w-5 mx-auto mb-1 text-wellness-aqua" />
              <p className="text-lg font-bold text-foreground">
                {state.medicationLogs.filter(l => 
                  new Date(l.scheduledTime).toDateString() === today && l.status === 'taken'
                ).length}
              </p>
              <p className="text-xs text-muted-foreground">Meds Taken</p>
            </div>
          </div>
        </motion.section>
      </div>
    </PageContainer>
  );
}
