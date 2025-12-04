import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Check } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { PeriodSymptomType, PeriodSymptom } from '@/types';
import { format, subDays } from 'date-fns';

interface PeriodSymptomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const symptomOptions: { type: PeriodSymptomType; label: string; icon: string }[] = [
  { type: 'cramps', label: 'Cramps', icon: '😣' },
  { type: 'bloating', label: 'Bloating', icon: '🎈' },
  { type: 'headache', label: 'Headache', icon: '🤕' },
  { type: 'backache', label: 'Backache', icon: '💆' },
  { type: 'breast_tenderness', label: 'Breast Pain', icon: '💔' },
  { type: 'mood_swings', label: 'Mood Swings', icon: '😤' },
  { type: 'fatigue', label: 'Fatigue', icon: '😴' },
  { type: 'acne', label: 'Acne', icon: '😓' },
  { type: 'nausea', label: 'Nausea', icon: '🤢' },
  { type: 'cravings', label: 'Cravings', icon: '🍫' },
  { type: 'insomnia', label: 'Insomnia', icon: '😵' },
];

export function PeriodSymptomSheet({ open, onOpenChange }: PeriodSymptomSheetProps) {
  const { dispatch } = useApp();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSymptoms, setSelectedSymptoms] = useState<Map<PeriodSymptomType, 1 | 2 | 3>>(new Map());

  const toggleSymptom = (type: PeriodSymptomType) => {
    const newSelected = new Map(selectedSymptoms);
    if (newSelected.has(type)) {
      const currentSeverity = newSelected.get(type)!;
      if (currentSeverity < 3) {
        newSelected.set(type, (currentSeverity + 1) as 1 | 2 | 3);
      } else {
        newSelected.delete(type);
      }
    } else {
      newSelected.set(type, 1);
    }
    setSelectedSymptoms(newSelected);
  };

  const handleLogSymptoms = () => {
    if (selectedSymptoms.size === 0) {
      toast({
        title: 'Select symptoms',
        description: 'Please select at least one symptom to log',
        variant: 'destructive',
      });
      return;
    }

    const symptoms: PeriodSymptom[] = Array.from(selectedSymptoms.entries()).map(([type, severity]) => ({
      id: crypto.randomUUID(),
      date: selectedDate,
      type,
      severity,
    }));

    dispatch({ type: 'ADD_PERIOD_SYMPTOMS', payload: symptoms });
    
    toast({
      title: 'Symptoms logged',
      description: `${symptoms.length} symptom${symptoms.length > 1 ? 's' : ''} logged for ${format(selectedDate, 'MMM d')}`,
    });
    
    setSelectedSymptoms(new Map());
    onOpenChange(false);
  };

  const recentDates = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i));

  const getSeverityLabel = (severity: 1 | 2 | 3) => {
    switch (severity) {
      case 1: return 'Mild';
      case 2: return 'Moderate';
      case 3: return 'Severe';
    }
  };

  const getSeverityColor = (severity: 1 | 2 | 3) => {
    switch (severity) {
      case 1: return 'bg-amber-100 text-amber-700 border-amber-300';
      case 2: return 'bg-orange-100 text-orange-700 border-orange-300';
      case 3: return 'bg-red-100 text-red-700 border-red-300';
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh] overflow-y-auto">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-500" />
            Log Symptoms
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-5 pb-8">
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
                        ? 'bg-purple-500 text-white border-purple-500' 
                        : 'bg-card border-border hover:border-purple-300'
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

          {/* Symptoms Grid */}
          <div className="space-y-2">
            <Label>Select Symptoms (tap to increase severity)</Label>
            <div className="grid grid-cols-3 gap-2">
              {symptomOptions.map((option) => {
                const severity = selectedSymptoms.get(option.type);
                const isSelected = severity !== undefined;
                
                return (
                  <motion.button
                    key={option.type}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => toggleSymptom(option.type)}
                    className={`
                      flex flex-col items-center gap-1 p-3 rounded-xl border transition-all
                      ${isSelected 
                        ? getSeverityColor(severity!) 
                        : 'bg-card border-border hover:border-purple-300'
                      }
                    `}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <span className={`text-xs font-medium ${isSelected ? '' : 'text-muted-foreground'}`}>
                      {option.label}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] font-semibold">
                        {getSeverityLabel(severity!)}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Selected Summary */}
          {selectedSymptoms.size > 0 && (
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-3 border border-purple-200 dark:border-purple-800">
              <p className="text-sm text-purple-700 dark:text-purple-300">
                {selectedSymptoms.size} symptom{selectedSymptoms.size > 1 ? 's' : ''} selected
              </p>
            </div>
          )}

          {/* Action Button */}
          <Button
            onClick={handleLogSymptoms}
            className="w-full h-12 bg-purple-500 hover:bg-purple-600 text-white rounded-full"
          >
            <Check className="h-5 w-5 mr-2" />
            Log Symptoms
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
