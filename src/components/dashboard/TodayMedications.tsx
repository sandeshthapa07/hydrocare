import { motion } from 'framer-motion';
import { Pill, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/contexts/AppContext';
import { MedicationCard } from '@/components/medications/MedicationCard';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export function TodayMedications() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const activeMeds = state.medications.filter((m) => m.isActive);

  if (activeMeds.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-card via-card to-primary/5 rounded-2xl p-6 shadow-sm text-center border border-border/50"
      >
        <motion.div 
          className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center shadow-sm"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Pill className="w-8 h-8 text-primary" />
        </motion.div>
        <h3 className="font-semibold text-foreground mb-1">No Medications Yet</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Add your first medication to start tracking
        </p>
        <Link to="/medications">
          <motion.div whileTap={{ scale: 0.95 }} whileHover={{ scale: 1.02 }}>
            <Button size="sm" className="rounded-xl shadow-button">
              <Plus className="w-4 h-4 mr-1.5" />
              Add Medication
            </Button>
          </motion.div>
        </Link>
      </motion.div>
    );
  }

  const handleTake = (med: { id: string; name: string }) => {
    dispatch({
      type: 'LOG_MEDICATION',
      payload: {
        id: crypto.randomUUID(),
        medicationId: med.id,
        scheduledTime: new Date(),
        takenTime: new Date(),
        status: 'taken',
      },
    });
    
    toast({
      title: `${med.name} taken ✓`,
      description: 'Great job staying on track!',
    });
  };

  const handleSkip = (med: { id: string; name: string }) => {
    dispatch({
      type: 'LOG_MEDICATION',
      payload: {
        id: crypto.randomUUID(),
        medicationId: med.id,
        scheduledTime: new Date(),
        status: 'skipped',
      },
    });
    
    toast({
      title: `${med.name} skipped`,
      description: 'Remember to take it later if needed',
      variant: 'destructive',
    });
  };

  // Calculate taken status for each med today
  const getMedStatus = (medId: string) => {
    const todayLog = state.medicationLogs.find(
      (log) => 
        log.medicationId === medId && 
        new Date(log.scheduledTime).toDateString() === new Date().toDateString()
    );
    return todayLog?.status || 'pending';
  };

  // Calculate progress
  const totalMeds = activeMeds.length;
  const takenMeds = activeMeds.filter(med => getMedStatus(med.id) === 'taken').length;
  const progressPercent = totalMeds > 0 ? Math.round((takenMeds / totalMeds) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground">Today's Medications</h3>
          {progressPercent === 100 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full font-medium"
            >
              <Sparkles className="w-3 h-3" /> All done!
            </motion.div>
          )}
        </div>
        <Link to="/medications" className="flex items-center text-sm text-primary font-medium hover:text-primary/80 transition-colors">
          See all <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
      
      <div className="space-y-2.5">
        {activeMeds.slice(0, 3).map((med, index) => {
          const status = getMedStatus(med.id);
          return (
            <motion.div
              key={med.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08, type: 'spring' as const, stiffness: 300 }}
            >
              <MedicationCard
                medication={med}
                nextDoseTime={med.schedule.times?.[0] || 'As needed'}
                status={status as 'pending' | 'taken' | 'missed'}
                onTake={status === 'pending' ? () => handleTake(med) : undefined}
                onSkip={status === 'pending' ? () => handleSkip(med) : undefined}
              />
            </motion.div>
          );
        })}
      </div>

      {activeMeds.length > 3 && (
        <Link to="/medications">
          <motion.div 
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            className="text-center py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            +{activeMeds.length - 3} more medications
          </motion.div>
        </Link>
      )}
    </motion.div>
  );
}
