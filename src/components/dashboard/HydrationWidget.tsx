import { motion } from 'framer-motion';
import { Droplets, Plus, Target, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { WaterGlass } from '@/components/ui/water-glass';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function HydrationWidget() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const progress = Math.min((state.todayHydration / state.hydrationGoal.dailyGoalMl) * 100, 100);
  const remaining = Math.max(0, state.hydrationGoal.dailyGoalMl - state.todayHydration);
  const isGoalReached = remaining <= 0;

  const handleQuickAdd = (ml: number) => {
    dispatch({
      type: 'ADD_HYDRATION',
      payload: {
        id: crypto.randomUUID(),
        userId: 'default',
        amountMl: ml,
        drinkType: 'water',
        loggedAt: new Date(),
      },
    });
    
    const newTotal = state.todayHydration + ml;
    const newProgress = (newTotal / state.hydrationGoal.dailyGoalMl) * 100;
    
    toast({
      title: `+${ml}ml added 💧`,
      description: newProgress >= 100 
        ? "🎉 You've reached your daily goal!" 
        : `${(newTotal / 1000).toFixed(1)}L logged today`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-primary rounded-3xl p-5 shadow-button text-primary-foreground relative overflow-hidden"
    >
      {/* Animated background bubbles */}
      <motion.div 
        className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full"
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.15, 0.1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full"
        animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />
      <motion.div 
        className="absolute top-1/2 right-1/4 w-8 h-8 bg-white/10 rounded-full"
        animate={{ y: [-10, 10, -10], opacity: [0.1, 0.2, 0.1] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      />
      
      <div className="relative flex items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-1.5 mb-1">
            <Droplets className="w-4 h-4 opacity-80" />
            <p className="text-sm font-medium opacity-90">Hydration</p>
          </div>
          <h3 className="text-3xl font-bold tracking-tight">
            {(state.todayHydration / 1000).toFixed(1)}
            <span className="text-lg font-medium opacity-70">L</span>
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-1">
              <Target className="w-3 h-3 opacity-70" />
              <span className="text-xs opacity-80">
                {(state.hydrationGoal.dailyGoalMl / 1000).toFixed(1)}L goal
              </span>
            </div>
            {isGoalReached ? (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
              >
                <Zap className="w-3 h-3" /> Done!
              </motion.span>
            ) : (
              <span className="text-xs opacity-70">
                {(remaining / 1000).toFixed(1)}L left
              </span>
            )}
          </div>
          
          {/* Progress bar */}
          <div className="mt-3 h-2 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
              className="h-full bg-white/80 rounded-full"
            />
          </div>
        </div>
        
        <motion.div
          animate={{ 
            y: [0, -6, 0],
            rotate: [0, 2, -2, 0],
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <WaterGlass progress={progress} size="sm" className="opacity-95" />
        </motion.div>
      </div>
      
      <div className="relative flex items-center gap-2 mt-4">
        <motion.div className="flex-1" whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.02 }}>
          <Button
            onClick={() => handleQuickAdd(250)}
            variant="ghost"
            size="sm"
            className="w-full bg-white/25 hover:bg-white/35 text-white rounded-xl font-semibold h-10 shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            250ml
          </Button>
        </motion.div>
        <Link to="/hydration" className="flex-1">
          <motion.div whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.02 }}>
            <Button
              variant="ghost"
              size="sm"
              className="w-full bg-white/25 hover:bg-white/35 text-white rounded-xl font-semibold h-10 shadow-sm"
            >
              <Droplets className="w-4 h-4 mr-1.5" />
              Log More
            </Button>
          </motion.div>
        </Link>
      </div>
    </motion.div>
  );
}
