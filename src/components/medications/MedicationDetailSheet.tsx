import { motion } from 'framer-motion';
import { 
  X, AlertTriangle, Utensils, Info, Clock, Calendar, Pill, 
  Edit2, Trash2, Baby, AlertCircle
} from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Medication } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface MedicationDetailSheetProps {
  medication: Medication | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formIcons: Record<string, string> = {
  tablet: '💊',
  capsule: '💊',
  liquid: '🧴',
  injection: '💉',
  cream: '🧴',
  drops: '💧',
  inhaler: '🌬️',
  patch: '🩹',
  other: '💊',
};

const scheduleLabels: Record<string, string> = {
  fixed: 'Fixed Time',
  interval: 'Every X Hours',
  weekdays: 'Specific Days',
  alternate: 'Alternate Days',
  weekly: 'Weekly',
  as_needed: 'As Needed',
};

const mealLabels: Record<string, string> = {
  before: 'Take before meals',
  after: 'Take after meals',
  with: 'Take with meals',
  none: 'No meal restriction',
};

export function MedicationDetailSheet({ medication, open, onOpenChange }: MedicationDetailSheetProps) {
  const { dispatch } = useApp();
  const { toast } = useToast();

  if (!medication) return null;

  const handleDelete = () => {
    dispatch({ type: 'DELETE_MEDICATION', payload: medication.id });
    toast({ title: 'Medication deleted' });
    onOpenChange(false);
  };

  const handleToggleActive = () => {
    dispatch({
      type: 'UPDATE_MEDICATION',
      payload: { ...medication, isActive: !medication.isActive },
    });
    toast({ 
      title: medication.isActive ? 'Medication paused' : 'Medication resumed' 
    });
  };

  const isLowStock = medication.pillCount !== undefined && 
    medication.refillThreshold !== undefined && 
    medication.pillCount <= medication.refillThreshold;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
        <SheetHeader className="text-left pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${medication.color}20` }}
              >
                {formIcons[medication.form] || '💊'}
              </div>
              <div>
                <SheetTitle className="text-xl">{medication.name}</SheetTitle>
                {medication.genericName && (
                  <p className="text-sm text-muted-foreground">{medication.genericName}</p>
                )}
              </div>
            </div>
            <Badge variant={medication.isActive ? 'default' : 'secondary'}>
              {medication.isActive ? 'Active' : 'Paused'}
            </Badge>
          </div>
        </SheetHeader>
        
        <div className="space-y-4 pb-8">
          {/* Low Stock Warning */}
          {isLowStock && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 flex items-center gap-3"
            >
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="font-medium text-destructive">Low Stock Alert</p>
                <p className="text-sm text-muted-foreground">
                  Only {medication.pillCount} {medication.form}s remaining
                </p>
              </div>
            </motion.div>
          )}

          {/* Dosage & Form */}
          <div className="bg-muted/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Dosage</p>
                <p className="text-lg font-semibold">{medication.dosage} {medication.unit}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Form</p>
                <p className="text-lg font-semibold capitalize">{medication.form}</p>
              </div>
            </div>
            {medication.pillCount !== undefined && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Pills Remaining</p>
                  <p className={cn(
                    "font-semibold",
                    isLowStock ? "text-destructive" : "text-foreground"
                  )}>
                    {medication.pillCount}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Schedule */}
          <div className="bg-muted/50 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="font-medium">Schedule</span>
            </div>
            <div className="space-y-2 text-sm">
              <p><span className="text-muted-foreground">Type:</span> {scheduleLabels[medication.schedule.type]}</p>
              {medication.schedule.times && medication.schedule.times.length > 0 && (
                <p><span className="text-muted-foreground">Times:</span> {medication.schedule.times.join(', ')}</p>
              )}
              {medication.schedule.weekdays && medication.schedule.weekdays.length > 0 && (
                <p><span className="text-muted-foreground">Days:</span> {medication.schedule.weekdays.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ')}</p>
              )}
              {medication.schedule.withMeal && medication.schedule.withMeal !== 'none' && (
                <p><span className="text-muted-foreground">Meal:</span> {mealLabels[medication.schedule.withMeal]}</p>
              )}
            </div>
          </div>

          {/* Purpose & Instructions */}
          {(medication.purpose || medication.instructions) && (
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                <span className="font-medium">Information</span>
              </div>
              {medication.purpose && (
                <div>
                  <p className="text-sm text-muted-foreground">Purpose</p>
                  <p className="text-sm">{medication.purpose}</p>
                </div>
              )}
              {medication.instructions && (
                <div>
                  <p className="text-sm text-muted-foreground">Instructions</p>
                  <p className="text-sm">{medication.instructions}</p>
                </div>
              )}
            </div>
          )}

          {/* Side Effects */}
          {medication.sideEffects && medication.sideEffects.length > 0 && (
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span className="font-medium">Side Effects</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {medication.sideEffects.map((effect, i) => (
                  <Badge key={i} variant="outline" className="bg-yellow-500/10 text-yellow-700 border-yellow-500/30">
                    {effect}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Food Interactions */}
          {medication.foodInteractions && medication.foodInteractions.length > 0 && (
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-orange-500" />
                <span className="font-medium">Food Interactions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {medication.foodInteractions.map((interaction, i) => (
                  <Badge key={i} variant="outline" className="bg-orange-500/10 text-orange-700 border-orange-500/30">
                    Avoid: {interaction}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Pregnancy Safety */}
          {medication.pregnancySafety && (
            <div className="bg-muted/50 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Baby className="h-4 w-4 text-pink-500" />
                <span className="font-medium">Pregnancy Safety</span>
              </div>
              <p className="text-sm">{medication.pregnancySafety}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={handleToggleActive}
            >
              {medication.isActive ? 'Pause' : 'Resume'}
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-full"
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
