import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, TrendingUp, AlertTriangle, Trophy, Lightbulb, 
  ChevronRight, Check, RefreshCw, Brain, Pill, Droplets, Activity
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { HealthInsight } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const insightIcons = {
  tip: Lightbulb,
  warning: AlertTriangle,
  achievement: Trophy,
  pattern: TrendingUp,
};

const insightColors = {
  tip: '#3ABEFF',
  warning: '#FF6B6B',
  achievement: '#2EC4B6',
  pattern: '#FFE66D',
};

const categoryIcons = {
  medication: Pill,
  hydration: Droplets,
  vitals: Activity,
  general: Sparkles,
};

// AI-generated health tips (static for now, would come from AI in production)
const healthTips = [
  {
    title: "Morning Hydration Boost",
    description: "Drinking water first thing in the morning helps activate internal organs and flush out toxins accumulated overnight.",
    category: 'hydration' as const,
  },
  {
    title: "Medication Timing Matters",
    description: "Taking medications at the same time every day improves absorption and effectiveness.",
    category: 'medication' as const,
  },
  {
    title: "Track Your Patterns",
    description: "Logging vitals regularly helps identify trends and catch potential health issues early.",
    category: 'vitals' as const,
  },
  {
    title: "Stay Consistent",
    description: "Building a routine around health habits makes them automatic and easier to maintain.",
    category: 'general' as const,
  },
];

export default function Insights() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleMarkRead = (id: string) => {
    dispatch({ type: 'MARK_INSIGHT_READ', payload: id });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate new insights based on current data
    const newInsights: HealthInsight[] = [];
    
    // Hydration analysis
    const hydrationProgress = state.todayHydration / state.hydrationGoal.dailyGoalMl;
    if (hydrationProgress >= 1) {
      newInsights.push({
        id: crypto.randomUUID(),
        type: 'achievement',
        title: 'Hydration Goal Reached! 💧',
        description: "You've hit your daily water goal. Great job staying hydrated!",
        category: 'hydration',
        priority: 'low',
        createdAt: new Date(),
        isRead: false,
      });
    }

    // Medication analysis
    const activeMeds = state.medications.filter(m => m.isActive);
    if (activeMeds.length > 3) {
      newInsights.push({
        id: crypto.randomUUID(),
        type: 'tip',
        title: 'Multiple Medications',
        description: "You're managing several medications. Consider using a pill organizer and setting consistent reminder times.",
        category: 'medication',
        priority: 'medium',
        createdAt: new Date(),
        isRead: false,
      });
    }

    // Vitals analysis
    const recentBP = state.vitalsLogs
      .filter(v => v.type === 'blood_pressure')
      .slice(-5);
    
    if (recentBP.length >= 3) {
      const avgSystolic = recentBP.reduce((sum, v) => sum + v.value, 0) / recentBP.length;
      if (avgSystolic > 130) {
        newInsights.push({
          id: crypto.randomUUID(),
          type: 'warning',
          title: 'Elevated Blood Pressure Trend',
          description: "Your recent blood pressure readings have been elevated. Consider consulting your healthcare provider.",
          category: 'vitals',
          priority: 'high',
          createdAt: new Date(),
          isRead: false,
        });
      }
    }

    // Add random health tip
    const randomTip = healthTips[Math.floor(Math.random() * healthTips.length)];
    newInsights.push({
      id: crypto.randomUUID(),
      type: 'tip',
      title: randomTip.title,
      description: randomTip.description,
      category: randomTip.category,
      priority: 'low',
      createdAt: new Date(),
      isRead: false,
    });

    newInsights.forEach(insight => {
      dispatch({ type: 'ADD_INSIGHT', payload: insight });
    });

    setIsRefreshing(false);
    toast({
      title: 'Insights updated',
      description: `${newInsights.length} new insights generated`,
    });
  };

  const unreadCount = state.healthInsights.filter(i => !i.isRead).length;

  // Calculate health score
  const calculateHealthScore = () => {
    let score = 70; // Base score
    
    // Hydration bonus
    const hydrationProgress = state.todayHydration / state.hydrationGoal.dailyGoalMl;
    score += Math.min(hydrationProgress * 10, 10);
    
    // Medication adherence bonus
    const todayMedLogs = state.medicationLogs.filter(
      l => new Date(l.scheduledTime).toDateString() === new Date().toDateString() && l.status === 'taken'
    );
    const activeMeds = state.medications.filter(m => m.isActive);
    if (activeMeds.length > 0) {
      score += (todayMedLogs.length / activeMeds.length) * 10;
    }
    
    // Vitals tracking bonus
    const todayVitals = state.vitalsLogs.filter(
      v => new Date(v.loggedAt).toDateString() === new Date().toDateString()
    );
    score += Math.min(todayVitals.length * 2, 10);
    
    return Math.min(Math.round(score), 100);
  };

  const healthScore = calculateHealthScore();

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-foreground">AI Insights</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary text-primary-foreground">
                {unreadCount}
              </span>
            )}
          </div>
          <Button
            onClick={handleRefresh}
            size="sm"
            variant="outline"
            disabled={isRefreshing}
            className="rounded-full"
          >
            <RefreshCw className={cn('h-4 w-4 mr-1', isRefreshing && 'animate-spin')} />
            Analyze
          </Button>
        </div>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Health Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative overflow-hidden gradient-primary rounded-2xl p-6 text-primary-foreground"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative flex items-center gap-4">
            <div className="flex items-center justify-center">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="35"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="8"
                    fill="none"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="35"
                    stroke="white"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: '0 220' }}
                    animate={{ strokeDasharray: `${healthScore * 2.2} 220` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold">{healthScore}</span>
                </div>
              </div>
            </div>
            
            <div>
              <p className="text-sm opacity-80">Today's Health Score</p>
              <h2 className="text-xl font-bold">
                {healthScore >= 80 ? 'Excellent! 🌟' : healthScore >= 60 ? 'Good Progress' : 'Keep Going'}
              </h2>
              <p className="text-xs opacity-70 mt-1">
                Based on hydration, meds, and vitals
              </p>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Droplets className="h-5 w-5 mx-auto mb-1 text-primary" />
            <p className="text-lg font-bold text-foreground">
              {Math.round((state.todayHydration / state.hydrationGoal.dailyGoalMl) * 100)}%
            </p>
            <p className="text-xs text-muted-foreground">Hydration</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Pill className="h-5 w-5 mx-auto mb-1 text-secondary" />
            <p className="text-lg font-bold text-foreground">
              {state.medications.filter(m => m.isActive).length}
            </p>
            <p className="text-xs text-muted-foreground">Active Meds</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl p-3 shadow-card text-center"
          >
            <Activity className="h-5 w-5 mx-auto mb-1 text-wellness-aqua" />
            <p className="text-lg font-bold text-foreground">
              {state.vitalsLogs.filter(v => 
                new Date(v.loggedAt).toDateString() === new Date().toDateString()
              ).length}
            </p>
            <p className="text-xs text-muted-foreground">Vitals Today</p>
          </motion.div>
        </div>

        {/* Insights List */}
        <section>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Personalized Insights
          </h2>

          {state.healthInsights.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center bg-card rounded-2xl shadow-card"
            >
              <div className="w-16 h-16 rounded-full gradient-primary opacity-20 flex items-center justify-center mb-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">No insights yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Tap "Analyze" to generate personalized health insights
              </p>
              <Button
                onClick={handleRefresh}
                className="gradient-primary shadow-button rounded-full"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Insights
              </Button>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-3">
                {state.healthInsights.map((insight, index) => {
                  const TypeIcon = insightIcons[insight.type];
                  const CategoryIcon = categoryIcons[insight.category];
                  const color = insightColors[insight.type];
                  
                  return (
                    <motion.div
                      key={insight.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleMarkRead(insight.id)}
                      className={cn(
                        'bg-card rounded-2xl p-4 shadow-card cursor-pointer transition-all',
                        !insight.isRead && 'border-l-4',
                        insight.isRead && 'opacity-60'
                      )}
                      style={{ borderLeftColor: !insight.isRead ? color : 'transparent' }}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="p-2 rounded-xl"
                          style={{ backgroundColor: `${color}20` }}
                        >
                          <TypeIcon className="h-5 w-5" style={{ color }} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-foreground">{insight.title}</h3>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {format(new Date(insight.createdAt), 'h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {insight.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <CategoryIcon className="h-3 w-3" />
                              {insight.category}
                            </span>
                            {insight.isRead && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Check className="h-3 w-3" />
                                Read
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </section>

        {/* Connect Cloud CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4 border border-primary/20"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl gradient-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">Unlock AI Assistant</h4>
              <p className="text-sm text-muted-foreground">
                Connect to Lovable Cloud to enable the full AI health assistant with personalized advice, drug interactions, and more.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </PageContainer>
  );
}
