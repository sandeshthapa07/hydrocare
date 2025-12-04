import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Plus, Target, TrendingUp, Flame, Coffee, Wine } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { WaterGlass } from '@/components/ui/water-glass';
import { QuickAddWater } from '@/components/hydration/QuickAddWater';
import { HydrationReminders } from '@/components/hydration/HydrationReminders';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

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

const drinkTypes = [
  { id: 'water', label: 'Water', icon: '💧', color: 'from-primary/20 to-primary/5' },
  { id: 'tea', label: 'Tea', icon: '🍵', color: 'from-wellness-green/20 to-wellness-green/5' },
  { id: 'coffee', label: 'Coffee', icon: '☕', color: 'from-wellness-gold/20 to-wellness-gold/5' },
  { id: 'juice', label: 'Juice', icon: '🧃', color: 'from-wellness-gold/20 to-wellness-gold/5' },
  { id: 'milk', label: 'Milk', icon: '🥛', color: 'from-muted to-muted/50' },
  { id: 'smoothie', label: 'Smoothie', icon: '🥤', color: 'from-secondary/20 to-secondary/5' },
];

export default function Hydration() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [customAmount, setCustomAmount] = useState('');
  const [showGoalSheet, setShowGoalSheet] = useState(false);
  const [newGoal, setNewGoal] = useState(state.hydrationGoal.dailyGoalMl.toString());
  const [selectedDrinkType, setSelectedDrinkType] = useState('water');

  const progress = (state.todayHydration / state.hydrationGoal.dailyGoalMl) * 100;
  const remaining = Math.max(0, state.hydrationGoal.dailyGoalMl - state.todayHydration);

  // Calculate streak (simplified)
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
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

  const handleAddWater = (ml: number, drinkType: string = selectedDrinkType) => {
    const drink = drinkTypes.find(d => d.id === drinkType);
    dispatch({
      type: 'ADD_HYDRATION',
      payload: {
        id: crypto.randomUUID(),
        userId: 'default',
        amountMl: ml,
        drinkType: drinkType as 'water' | 'tea' | 'coffee' | 'juice' | 'milk' | 'sports_drink' | 'other',
        loggedAt: new Date(),
      },
    });

    toast({
      title: `+${ml}ml ${drink?.label || 'Water'} added ${drink?.icon || '💧'}`,
      description: `${((state.todayHydration + ml) / 1000).toFixed(1)}L today`,
    });
  };

  const handleCustomAdd = () => {
    const amount = parseInt(customAmount);
    if (amount > 0 && amount <= 5000) {
      handleAddWater(amount);
      setCustomAmount('');
    }
  };

  const handleUpdateGoal = () => {
    const goal = parseInt(newGoal);
    if (goal >= 500 && goal <= 10000) {
      dispatch({
        type: 'SET_HYDRATION_GOAL',
        payload: {
          userId: 'default',
          dailyGoalMl: goal,
          isAutoCalculated: false,
        },
      });
      setShowGoalSheet(false);
      toast({
        title: 'Goal updated',
        description: `Daily goal set to ${(goal / 1000).toFixed(1)}L`,
      });
    }
  };

  const streak = calculateStreak();

  // Get last log time for reminders
  const todayLogs = state.hydrationLogs.filter(
    (log) => new Date(log.loggedAt).toDateString() === new Date().toDateString()
  );
  const lastLogTime = todayLogs.length > 0 
    ? new Date(Math.max(...todayLogs.map(l => new Date(l.loggedAt).getTime())))
    : null;

  return (
    <PageContainer
      header={
        <motion.div 
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-xl font-bold text-foreground">Hydration</h1>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="soft"
              size="sm"
              onClick={() => setShowGoalSheet(true)}
            >
              <Target className="h-4 w-4 mr-1" />
              Goal
            </Button>
          </motion.div>
        </motion.div>
      }
    >
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-primary/10 blur-3xl"
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 20, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-1/3 -left-24 w-72 h-72 rounded-full bg-secondary/10 blur-3xl"
          animate={{ 
            x: [0, 30, 0], 
            y: [0, -20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-40 right-10 w-48 h-48 rounded-full bg-accent/8 blur-3xl"
          animate={{ 
            x: [0, -25, 0], 
            y: [0, 30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div 
        className="space-y-6 mt-4 relative"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Behavior-based Reminders */}
        <motion.div variants={itemVariants}>
          <HydrationReminders
            lastLogTime={lastLogTime}
            todayTotal={state.todayHydration}
            dailyGoal={state.hydrationGoal.dailyGoalMl}
            onAddWater={() => handleAddWater(250)}
          />
        </motion.div>

        {/* Hero Water Glass */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col items-center py-8"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <WaterGlass progress={progress} size="lg" />
          </motion.div>
          <motion.div 
            className="mt-6 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.h2 
              className="text-4xl font-bold text-foreground"
              key={state.todayHydration}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500 }}
            >
              {(state.todayHydration / 1000).toFixed(1)}L
            </motion.h2>
            <p className="text-muted-foreground">
              of {(state.hydrationGoal.dailyGoalMl / 1000).toFixed(1)}L daily goal
            </p>
            <AnimatePresence mode="wait">
              {remaining > 0 ? (
                <motion.p 
                  key="remaining"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-primary mt-1 font-medium"
                >
                  {(remaining / 1000).toFixed(1)}L to go
                </motion.p>
              ) : (
                <motion.p 
                  key="complete"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-sm text-wellness-green mt-1 font-semibold"
                >
                  🎉 Goal reached!
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3">
          <motion.div whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <StatCard
              icon={<Flame className="h-5 w-5" />}
              label="Streak"
              value={`${streak} days`}
              variant="secondary"
            />
          </motion.div>
          <motion.div whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <StatCard
              icon={<TrendingUp className="h-5 w-5" />}
              label="Weekly Avg"
              value={`${(
                state.hydrationLogs
                  .filter((log) => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(log.loggedAt) > weekAgo;
                  })
                  .reduce((sum, log) => sum + log.amountMl, 0) / 7 / 1000
              ).toFixed(1)}L`}
            />
          </motion.div>
        </motion.div>

        {/* Drink Type Selection */}
        <motion.div variants={itemVariants} className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground px-1 uppercase tracking-wide">Drink Type</h3>
          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide">
            {drinkTypes.map((drink, index) => (
              <motion.button
                key={drink.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedDrinkType(drink.id)}
                className={cn(
                  "flex flex-col items-center gap-1.5 p-3.5 rounded-2xl min-w-[75px] transition-all duration-200",
                  selectedDrinkType === drink.id
                    ? `bg-gradient-to-b ${drink.color} ring-2 ring-primary shadow-lg`
                    : "bg-card shadow-card border border-border/30"
                )}
              >
                <motion.span 
                  className="text-2xl"
                  animate={selectedDrinkType === drink.id ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {drink.icon}
                </motion.span>
                <span className="text-xs font-medium text-foreground">{drink.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Quick Add */}
        <motion.div variants={itemVariants}>
          <QuickAddWater onAdd={(ml) => handleAddWater(ml, selectedDrinkType)} />
        </motion.div>

        {/* Custom Amount */}
        <motion.div variants={itemVariants} className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground px-1 uppercase tracking-wide">Custom Amount</h3>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                type="number"
                placeholder="Enter ml..."
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="rounded-2xl pr-12 h-12 bg-card/80 backdrop-blur-sm"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ml
              </span>
            </div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleCustomAdd}
                disabled={!customAmount}
                className="gradient-primary shadow-button rounded-2xl h-12 w-12"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Today's Log */}
        <motion.div variants={itemVariants} className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground px-1 uppercase tracking-wide">Today's Log</h3>
          <div className="space-y-2.5">
            <AnimatePresence>
              {state.hydrationLogs
                .filter((log) => new Date(log.loggedAt).toDateString() === new Date().toDateString())
                .reverse()
                .slice(0, 5)
                .map((log, index) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 20, scale: 0.95 }}
                    transition={{ delay: index * 0.05, type: "spring", stiffness: 400, damping: 20 }}
                    whileHover={{ x: 4, scale: 1.01 }}
                    className="flex items-center justify-between p-3.5 bg-card/80 backdrop-blur-sm rounded-2xl shadow-card border border-border/30"
                  >
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl"
                        whileHover={{ rotate: 15, scale: 1.1 }}
                      >
                        {drinkTypes.find(d => d.id === log.drinkType)?.icon || '💧'}
                      </motion.div>
                      <div>
                        <span className="font-semibold text-foreground">{log.amountMl}ml</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          {drinkTypes.find(d => d.id === log.drinkType)?.label || 'Water'}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(log.loggedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </motion.div>
                ))}
            </AnimatePresence>
            {state.hydrationLogs.filter(
              (log) => new Date(log.loggedAt).toDateString() === new Date().toDateString()
            ).length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-10"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-4xl mb-3"
                >
                  💧
                </motion.div>
                <p className="text-muted-foreground">
                  No water logged today. Start hydrating!
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Goal Sheet */}
      <Sheet open={showGoalSheet} onOpenChange={setShowGoalSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader className="text-left pb-4">
            <SheetTitle>Set Daily Goal</SheetTitle>
          </SheetHeader>
          <motion.div 
            className="space-y-4 pb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="space-y-2">
              <Label>Daily Water Goal (ml)</Label>
              <Input
                type="number"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                className="rounded-2xl h-12"
              />
              <p className="text-sm text-muted-foreground">
                Recommended: 2000-3000ml for adults
              </p>
            </div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleUpdateGoal}
                className="w-full gradient-primary shadow-button rounded-full h-12"
              >
                Update Goal
              </Button>
            </motion.div>
          </motion.div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
