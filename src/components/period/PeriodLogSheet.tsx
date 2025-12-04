import { useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Calendar, Check } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { FlowIntensity, PeriodLog } from '@/types';
import { format, subDays } from 'date-fns';

interface PeriodLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const flowOptions: { value: FlowIntensity; label: string; icon: string; color: string }[] = [
  { value: 'spotting', label: 'Spotting', icon: '💧', color: 'bg-rose-200 text-rose-700' },
  { value: 'light', label: 'Light', icon: '🩸', color: 'bg-rose-300 text-rose-800' },
  { value: 'medium', label: 'Medium', icon: '🩸', color: 'bg-rose-400 text-white' },
  { value: 'heavy', label: 'Heavy', icon: '🩸', color: 'bg-rose-500 text-white' },
  { value: 'very_heavy', label: 'Very Heavy', icon: '🩸', color: 'bg-rose-600 text-white' },
];

export function PeriodLogSheet({ open, onOpenChange }: PeriodLogSheetProps) {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [flowIntensity, setFlowIntensity] = useState<FlowIntensity>('medium');
  const [isEndingPeriod, setIsEndingPeriod] = useState(false);

  // Check if there's an active period (started but not ended)
  const activePeriod = state.periodLogs.find(log => !log.endDate);

  const handleLogPeriod = () => {
    if (activePeriod && isEndingPeriod) {
      // End the current period
      dispatch({
        type: 'END_PERIOD',
        payload: {
          periodId: activePeriod.id,
          endDate: selectedDate,
        },
      });
      toast({
        title: 'Period ended',
        description: `Period logged from ${format(new Date(activePeriod.startDate), 'MMM d')} to ${format(selectedDate, 'MMM d')}`,
      });
    } else {
      // Start a new period
      const newPeriod: PeriodLog = {
        id: crypto.randomUUID(),
        userId: 'default',
        startDate: selectedDate,
        flowIntensity: [{ date: selectedDate, intensity: flowIntensity }],
        symptoms: [],
      };
      dispatch({ type: 'ADD_PERIOD_LOG', payload: newPeriod });
      toast({
        title: 'Period started',
        description: `Period logged starting ${format(selectedDate, 'MMM d')}`,
      });
    }
    onOpenChange(false);
  };

  const handleLogFlow = () => {
    if (activePeriod) {
      dispatch({
        type: 'LOG_FLOW_INTENSITY',
        payload: {
          periodId: activePeriod.id,
          date: selectedDate,
          intensity: flowIntensity,
        },
      });
      toast({
        title: 'Flow logged',
        description: `${flowIntensity.replace('_', ' ')} flow logged for ${format(selectedDate, 'MMM d')}`,
      });
      onOpenChange(false);
    }
  };

  // Generate last 7 days for quick selection
  const recentDates = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Droplet className="h-5 w-5 text-rose-500" />
            {activePeriod ? 'Log Period' : 'Start Period'}
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-5 pb-8">
          {/* Active Period Notice */}
          {activePeriod && (
            <div className="bg-rose-50 dark:bg-rose-900/20 rounded-xl p-3 border border-rose-200 dark:border-rose-800">
              <p className="text-sm text-rose-700 dark:text-rose-300">
                Period started on {format(new Date(activePeriod.startDate), 'MMMM d')}
              </p>
              <div className="flex gap-2 mt-2">
                <Button
                  variant={isEndingPeriod ? 'outline' : 'default'}
                  size="sm"
                  className={!isEndingPeriod ? 'bg-rose-500 hover:bg-rose-600' : ''}
                  onClick={() => setIsEndingPeriod(false)}
                >
                  Log Flow
                </Button>
                <Button
                  variant={isEndingPeriod ? 'default' : 'outline'}
                  size="sm"
                  className={isEndingPeriod ? 'bg-rose-500 hover:bg-rose-600' : ''}
                  onClick={() => setIsEndingPeriod(true)}
                >
                  End Period
                </Button>
              </div>
            </div>
          )}

          {/* Date Selection */}
          <div className="space-y-2">
            <Label>Select Date</Label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {recentDates.map((date) => {
                const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                return (
                  <motion.button
                    key={date.toISOString()}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedDate(date)}
                    className={`
                      flex-shrink-0 flex flex-col items-center p-2 rounded-xl min-w-[56px]
                      transition-colors border
                      ${isSelected 
                        ? 'bg-rose-500 text-white border-rose-500' 
                        : 'bg-card border-border hover:border-rose-300'
                      }
                    `}
                  >
                    <span className="text-xs opacity-80">{format(date, 'EEE')}</span>
                    <span className="text-lg font-semibold">{format(date, 'd')}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Flow Intensity */}
          {(!activePeriod || !isEndingPeriod) && (
            <div className="space-y-2">
              <Label>Flow Intensity</Label>
              <div className="grid grid-cols-5 gap-2">
                {flowOptions.map((option) => {
                  const isSelected = flowIntensity === option.value;
                  return (
                    <motion.button
                      key={option.value}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setFlowIntensity(option.value)}
                      className={`
                        flex flex-col items-center gap-1 p-2 rounded-xl border transition-all
                        ${isSelected 
                          ? `${option.color} border-transparent shadow-md` 
                          : 'bg-card border-border hover:border-rose-300'
                        }
                      `}
                    >
                      <span className="text-lg">{option.icon}</span>
                      <span className={`text-[10px] font-medium ${isSelected ? '' : 'text-muted-foreground'}`}>
                        {option.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Button */}
          <Button
            onClick={activePeriod ? (isEndingPeriod ? handleLogPeriod : handleLogFlow) : handleLogPeriod}
            className="w-full h-12 bg-rose-500 hover:bg-rose-600 text-white rounded-full"
          >
            <Check className="h-5 w-5 mr-2" />
            {activePeriod 
              ? (isEndingPeriod ? 'End Period' : 'Log Flow') 
              : 'Start Period'
            }
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
