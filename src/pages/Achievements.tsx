import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Flame, Droplets, Pill, Activity, Star,
  Medal, Crown, Target, Zap, Heart, Calendar,
  Lock, CheckCircle2, TrendingUp
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Progress } from '@/components/ui/progress';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  category: 'hydration' | 'medication' | 'vitals' | 'streak' | 'special';
  requirement: number;
  currentProgress: number;
  xpReward: number;
  unlocked: boolean;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  duration: string;
  progress: number;
  target: number;
  xpReward: number;
  active: boolean;
}

const tierColors = {
  bronze: { bg: 'bg-amber-700/20', text: 'text-amber-600', border: 'border-amber-600' },
  silver: { bg: 'bg-slate-400/20', text: 'text-slate-400', border: 'border-slate-400' },
  gold: { bg: 'bg-yellow-500/20', text: 'text-yellow-500', border: 'border-yellow-500' },
  platinum: { bg: 'bg-cyan-400/20', text: 'text-cyan-400', border: 'border-cyan-400' },
};

export default function Achievements() {
  const { state } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [xp, setXp] = useState(() => {
    const saved = localStorage.getItem('user-xp');
    return saved ? parseInt(saved) : 0;
  });

  // Calculate achievements based on state
  const getAchievements = (): Achievement[] => {
    const hydrationStreak = calculateHydrationStreak();
    const medStreak = calculateMedStreak();
    const totalWater = state.hydrationLogs.reduce((sum, log) => sum + log.amountMl, 0);
    const totalMedsTaken = state.medicationLogs.filter(l => l.status === 'taken').length;
    const totalVitals = state.vitalsLogs.length;

    return [
      // Hydration achievements
      {
        id: 'hydration-1',
        title: 'First Drop',
        description: 'Log your first glass of water',
        icon: Droplets,
        category: 'hydration',
        requirement: 1,
        currentProgress: state.hydrationLogs.length,
        xpReward: 10,
        unlocked: state.hydrationLogs.length >= 1,
        tier: 'bronze',
      },
      {
        id: 'hydration-2',
        title: 'Hydration Hero',
        description: 'Reach your daily water goal 7 days in a row',
        icon: Droplets,
        category: 'hydration',
        requirement: 7,
        currentProgress: hydrationStreak,
        xpReward: 100,
        unlocked: hydrationStreak >= 7,
        tier: 'silver',
      },
      {
        id: 'hydration-3',
        title: 'Water Warrior',
        description: 'Log 100 liters of water total',
        icon: Droplets,
        category: 'hydration',
        requirement: 100000,
        currentProgress: totalWater,
        xpReward: 500,
        unlocked: totalWater >= 100000,
        tier: 'gold',
      },
      // Medication achievements
      {
        id: 'med-1',
        title: 'First Dose',
        description: 'Take your first medication',
        icon: Pill,
        category: 'medication',
        requirement: 1,
        currentProgress: totalMedsTaken,
        xpReward: 10,
        unlocked: totalMedsTaken >= 1,
        tier: 'bronze',
      },
      {
        id: 'med-2',
        title: 'Consistent Care',
        description: 'Take all medications on time for 7 days',
        icon: Pill,
        category: 'medication',
        requirement: 7,
        currentProgress: medStreak,
        xpReward: 100,
        unlocked: medStreak >= 7,
        tier: 'silver',
      },
      {
        id: 'med-3',
        title: 'Perfect Month',
        description: 'Take all medications on time for 30 days',
        icon: Pill,
        category: 'medication',
        requirement: 30,
        currentProgress: medStreak,
        xpReward: 500,
        unlocked: medStreak >= 30,
        tier: 'gold',
      },
      // Vitals achievements
      {
        id: 'vitals-1',
        title: 'Health Tracker',
        description: 'Log your first vital sign',
        icon: Activity,
        category: 'vitals',
        requirement: 1,
        currentProgress: totalVitals,
        xpReward: 10,
        unlocked: totalVitals >= 1,
        tier: 'bronze',
      },
      {
        id: 'vitals-2',
        title: 'Data Driven',
        description: 'Log 50 vital readings',
        icon: Activity,
        category: 'vitals',
        requirement: 50,
        currentProgress: totalVitals,
        xpReward: 100,
        unlocked: totalVitals >= 50,
        tier: 'silver',
      },
      // Streak achievements
      {
        id: 'streak-1',
        title: '7-Day Streak',
        description: 'Use the app for 7 consecutive days',
        icon: Flame,
        category: 'streak',
        requirement: 7,
        currentProgress: Math.max(hydrationStreak, medStreak),
        xpReward: 50,
        unlocked: Math.max(hydrationStreak, medStreak) >= 7,
        tier: 'bronze',
      },
      {
        id: 'streak-2',
        title: '30-Day Streak',
        description: 'Use the app for 30 consecutive days',
        icon: Flame,
        category: 'streak',
        requirement: 30,
        currentProgress: Math.max(hydrationStreak, medStreak),
        xpReward: 200,
        unlocked: Math.max(hydrationStreak, medStreak) >= 30,
        tier: 'silver',
      },
      {
        id: 'streak-3',
        title: 'Century Club',
        description: 'Use the app for 100 consecutive days',
        icon: Crown,
        category: 'streak',
        requirement: 100,
        currentProgress: Math.max(hydrationStreak, medStreak),
        xpReward: 1000,
        unlocked: Math.max(hydrationStreak, medStreak) >= 100,
        tier: 'platinum',
      },
    ];
  };

  const calculateHydrationStreak = () => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const dayTotal = state.hydrationLogs
        .filter((log) => new Date(log.loggedAt).toDateString() === dateStr)
        .reduce((sum, log) => sum + log.amountMl, 0);
      if (dayTotal >= state.hydrationGoal.dailyGoalMl * 0.8) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  };

  const calculateMedStreak = () => {
    let streak = 0;
    const activeMeds = state.medications.filter(m => m.isActive);
    if (activeMeds.length === 0) return 0;
    
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      const dayLogs = state.medicationLogs.filter(
        l => new Date(l.scheduledTime).toDateString() === dateStr && l.status === 'taken'
      );
      if (dayLogs.length >= activeMeds.length) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  };

  const achievements = getAchievements();
  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);
  
  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalXP = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.xpReward, 0);
  
  // Calculate level
  const level = Math.floor(totalXP / 100) + 1;
  const xpToNextLevel = (level * 100) - totalXP;

  const categories = [
    { id: 'all', label: 'All', icon: Trophy },
    { id: 'hydration', label: 'Hydration', icon: Droplets },
    { id: 'medication', label: 'Medication', icon: Pill },
    { id: 'vitals', label: 'Vitals', icon: Activity },
    { id: 'streak', label: 'Streaks', icon: Flame },
  ];

  const challenges: Challenge[] = [
    {
      id: 'challenge-1',
      title: '10-Day Hydration Challenge',
      description: 'Hit your water goal for 10 days straight',
      duration: '10 days',
      progress: calculateHydrationStreak(),
      target: 10,
      xpReward: 150,
      active: true,
    },
    {
      id: 'challenge-2',
      title: 'Vital Signs Week',
      description: 'Log at least one vital every day for a week',
      duration: '7 days',
      progress: Math.min(7, state.vitalsLogs.filter(v => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(v.loggedAt) > weekAgo;
      }).length),
      target: 7,
      xpReward: 100,
      active: true,
    },
  ];

  return (
    <PageContainer
      header={
        <h1 className="text-xl font-bold text-foreground">Achievements</h1>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Level Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden gradient-primary rounded-2xl p-5 text-primary-foreground"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
              <Crown className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <p className="text-sm opacity-80">Level {level}</p>
              <h2 className="text-2xl font-bold">{totalXP} XP</h2>
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>{xpToNextLevel} XP to next level</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-white rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${((totalXP % 100) / 100) * 100}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Trophy className="h-5 w-5 mx-auto mb-1 text-yellow-500" />
            <p className="text-lg font-bold text-foreground">{unlockedCount}</p>
            <p className="text-xs text-muted-foreground">Unlocked</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Flame className="h-5 w-5 mx-auto mb-1 text-orange-500" />
            <p className="text-lg font-bold text-foreground">
              {Math.max(calculateHydrationStreak(), calculateMedStreak())}
            </p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Star className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className="text-lg font-bold text-foreground">{achievements.length}</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </motion.div>
        </div>

        {/* Active Challenges */}
        <section>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
            <Target className="h-4 w-4" />
            Active Challenges
          </h3>
          <div className="space-y-3">
            {challenges.map((challenge) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-card rounded-2xl p-4 shadow-card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold text-foreground">{challenge.title}</h4>
                    <p className="text-sm text-muted-foreground">{challenge.description}</p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                    +{challenge.xpReward} XP
                  </span>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{challenge.progress}/{challenge.target}</span>
                    <span>{challenge.duration}</span>
                  </div>
                  <Progress 
                    value={(challenge.progress / challenge.target) * 100} 
                    className="h-2"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                  selectedCategory === cat.id
                    ? 'gradient-primary text-primary-foreground shadow-button'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                )}
              >
                <Icon className="h-4 w-4" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 gap-3">
          <AnimatePresence mode="popLayout">
            {filteredAchievements.map((achievement, index) => {
              const Icon = achievement.icon;
              const tier = tierColors[achievement.tier];
              
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.03 }}
                  className={cn(
                    'bg-card rounded-2xl p-4 shadow-card transition-all',
                    !achievement.unlocked && 'opacity-60'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      'w-14 h-14 rounded-xl flex items-center justify-center border-2',
                      tier.bg,
                      tier.border
                    )}>
                      {achievement.unlocked ? (
                        <Icon className={cn('h-7 w-7', tier.text)} />
                      ) : (
                        <Lock className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-foreground">{achievement.title}</h4>
                        {achievement.unlocked && (
                          <CheckCircle2 className="h-4 w-4 text-secondary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      {!achievement.unlocked && (
                        <div className="mt-2">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>
                              {achievement.currentProgress >= 1000 
                                ? `${(achievement.currentProgress / 1000).toFixed(1)}k` 
                                : achievement.currentProgress}
                              /
                              {achievement.requirement >= 1000 
                                ? `${(achievement.requirement / 1000).toFixed(0)}k` 
                                : achievement.requirement}
                            </span>
                            <span>+{achievement.xpReward} XP</span>
                          </div>
                          <Progress 
                            value={Math.min((achievement.currentProgress / achievement.requirement) * 100, 100)} 
                            className="h-1.5"
                          />
                        </div>
                      )}
                    </div>
                    
                    {achievement.unlocked && (
                      <span className={cn(
                        'text-xs px-2 py-1 rounded-full font-medium capitalize',
                        tier.bg,
                        tier.text
                      )}>
                        {achievement.tier}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </PageContainer>
  );
}
