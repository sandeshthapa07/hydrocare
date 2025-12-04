import { motion } from 'framer-motion';
import { Settings2, Target, Eye, MoreHorizontal, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/contexts/AppContext';
import { CycleMode } from '@/types';

const modes: { value: CycleMode; label: string; description: string; icon: typeof Target }[] = [
  {
    value: 'tracking_only',
    label: 'Tracking Only',
    description: 'Simply track your cycle and symptoms',
    icon: Eye,
  },
  {
    value: 'trying_to_conceive',
    label: 'Trying to Conceive',
    description: 'Enhanced fertility tracking & tips',
    icon: Target,
  },
  {
    value: 'other',
    label: 'Other',
    description: 'General health tracking',
    icon: MoreHorizontal,
  },
];

export function CycleModeSettings() {
  const { state, dispatch } = useApp();
  const currentMode = state.cycleData.mode || 'tracking_only';

  const handleModeChange = (mode: CycleMode) => {
    dispatch({
      type: 'UPDATE_CYCLE_DATA',
      payload: { mode },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Card className="border-0 shadow-card overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 90 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Settings2 className="h-5 w-5 text-period-pink" />
            </motion.div>
            <span>Tracking Mode</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {modes.map((mode, index) => {
            const Icon = mode.icon;
            const isSelected = currentMode === mode.value;
            const isTTC = mode.value === 'trying_to_conceive';
            
            return (
              <motion.button
                key={mode.value}
                initial={{ opacity: 0, x: -20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ delay: index * 0.1, type: "spring", stiffness: 400, damping: 20 }}
                whileHover={{ x: 4, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleModeChange(mode.value)}
                className={`w-full flex items-center gap-3 p-4 rounded-2xl transition-all duration-200 ${
                  isSelected
                    ? isTTC
                      ? 'bg-wellness-green/15 border-2 border-wellness-green shadow-md'
                      : 'bg-period-pink/15 border-2 border-period-pink shadow-md'
                    : 'bg-muted/30 border-2 border-transparent hover:bg-muted/50 hover:border-border/50'
                }`}
              >
                <motion.div 
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    isSelected
                      ? isTTC
                        ? 'bg-wellness-green/20'
                        : 'bg-period-pink/20'
                      : 'bg-muted'
                  }`}
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.4 }}
                >
                  <Icon className={`h-5 w-5 ${
                    isSelected
                      ? isTTC
                        ? 'text-wellness-green'
                        : 'text-period-pink'
                      : 'text-muted-foreground'
                  }`} />
                </motion.div>
                <div className="flex-1 text-left">
                  <p className={`text-sm font-semibold ${
                    isSelected ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {mode.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{mode.description}</p>
                </div>
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm ${
                      isTTC ? 'bg-wellness-green' : 'bg-period-pink'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </CardContent>
      </Card>
    </motion.div>
  );
}
