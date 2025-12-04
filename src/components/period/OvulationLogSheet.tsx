import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Check, Thermometer } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { CervicalMucusType, OvulationLog } from '@/types';
import { format, subDays } from 'date-fns';

interface OvulationLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const mucusOptions: { value: CervicalMucusType; label: string; description: string }[] = [
  { value: 'dry', label: 'Dry', description: 'No mucus' },
  { value: 'sticky', label: 'Sticky', description: 'Thick, tacky' },
  { value: 'creamy', label: 'Creamy', description: 'Lotiony' },
  { value: 'watery', label: 'Watery', description: 'Clear, wet' },
  { value: 'egg_white', label: 'Egg White', description: 'Stretchy' },
];

export function OvulationLogSheet({ open, onOpenChange }: OvulationLogSheetProps) {
  const { dispatch } = useApp();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [basalTemp, setBasalTemp] = useState<string>('');
  const [cervicalMucus, setCervicalMucus] = useState<CervicalMucusType | null>(null);
  const [ovulationTest, setOvulationTest] = useState<'positive' | 'negative' | null>(null);
  const [notes, setNotes] = useState('');

  const handleLog = () => {
    if (!basalTemp && !cervicalMucus && !ovulationTest) {
      toast({
        title: 'Add data',
        description: 'Please log at least one fertility sign',
        variant: 'destructive',
      });
      return;
    }

    const log: OvulationLog = {
      id: crypto.randomUUID(),
      date: selectedDate,
      basalBodyTemp: basalTemp ? parseFloat(basalTemp) : undefined,
      cervicalMucus: cervicalMucus || undefined,
      ovulationTestResult: ovulationTest || undefined,
      notes: notes || undefined,
    };

    dispatch({ type: 'ADD_OVULATION_LOG', payload: log });
    
    toast({
      title: 'Fertility data logged',
      description: `Data logged for ${format(selectedDate, 'MMM d')}`,
    });
    
    // Reset form
    setBasalTemp('');
    setCervicalMucus(null);
    setOvulationTest(null);
    setNotes('');
    onOpenChange(false);
  };

  const recentDates = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh] overflow-y-auto">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            Log Fertility Signs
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
                        ? 'bg-emerald-500 text-white border-emerald-500' 
                        : 'bg-card border-border hover:border-emerald-300'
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

          {/* Basal Body Temperature */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Thermometer className="h-4 w-4" />
              Basal Body Temperature (°C)
            </Label>
            <Input
              type="number"
              step="0.1"
              placeholder="36.5"
              value={basalTemp}
              onChange={(e) => setBasalTemp(e.target.value)}
              className="rounded-xl"
            />
            <p className="text-xs text-muted-foreground">
              Take temperature first thing in the morning before getting up
            </p>
          </div>

          {/* Cervical Mucus */}
          <div className="space-y-2">
            <Label>Cervical Mucus</Label>
            <div className="grid grid-cols-5 gap-2">
              {mucusOptions.map((option) => {
                const isSelected = cervicalMucus === option.value;
                return (
                  <motion.button
                    key={option.value}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCervicalMucus(isSelected ? null : option.value)}
                    className={`
                      flex flex-col items-center gap-0.5 p-2 rounded-xl border transition-all
                      ${isSelected 
                        ? 'bg-emerald-500 text-white border-emerald-500' 
                        : 'bg-card border-border hover:border-emerald-300'
                      }
                    `}
                  >
                    <span className={`text-xs font-medium ${isSelected ? '' : 'text-foreground'}`}>
                      {option.label}
                    </span>
                    <span className={`text-[9px] ${isSelected ? 'text-emerald-100' : 'text-muted-foreground'}`}>
                      {option.description}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Ovulation Test */}
          <div className="space-y-2">
            <Label>Ovulation Test Result</Label>
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setOvulationTest(ovulationTest === 'positive' ? null : 'positive')}
                className={`
                  flex items-center justify-center gap-2 p-3 rounded-xl border transition-all
                  ${ovulationTest === 'positive'
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-card border-border hover:border-emerald-300'
                  }
                `}
              >
                <span className="text-lg">✓</span>
                <span className="font-medium">Positive</span>
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setOvulationTest(ovulationTest === 'negative' ? null : 'negative')}
                className={`
                  flex items-center justify-center gap-2 p-3 rounded-xl border transition-all
                  ${ovulationTest === 'negative'
                    ? 'bg-gray-500 text-white border-gray-500'
                    : 'bg-card border-border hover:border-gray-300'
                  }
                `}
              >
                <span className="text-lg">✗</span>
                <span className="font-medium">Negative</span>
              </motion.button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea
              placeholder="Any additional observations..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-xl resize-none"
              rows={2}
            />
          </div>

          {/* Action Button */}
          <Button
            onClick={handleLog}
            className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full"
          >
            <Check className="h-5 w-5 mr-2" />
            Log Fertility Data
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
