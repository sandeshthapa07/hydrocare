import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Pill, BarChart2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { MedicationCard } from '@/components/medications/MedicationCard';
import { MedicationDetailSheet } from '@/components/medications/MedicationDetailSheet';
import { MonthlyAdherenceChart } from '@/components/medications/MonthlyAdherenceChart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useApp } from '@/contexts/AppContext';
import { AddMedicationSheet } from '@/components/medications/AddMedicationSheet';
import { Medication } from '@/types';

export default function Medications() {
  const { state, dispatch } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [showChart, setShowChart] = useState(false);

  // Check for low stock medications
  const lowStockMeds = state.medications.filter(
    (med) => med.pillCount !== undefined && med.pillCount <= (med.refillThreshold || 10)
  );

  const filteredMeds = state.medications.filter((med) =>
    med.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTake = (medId: string) => {
    dispatch({
      type: 'LOG_MEDICATION',
      payload: {
        id: crypto.randomUUID(),
        medicationId: medId,
        scheduledTime: new Date(),
        takenTime: new Date(),
        status: 'taken',
      },
    });
  };

  return (
    <PageContainer
      header={
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-foreground">Medications</h1>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setShowChart(!showChart)}
                size="sm"
                variant="ghost"
                className="text-primary"
              >
                <BarChart2 className="h-4 w-4" />
              </Button>
              <Button
                onClick={() => setShowAddSheet(true)}
                size="sm"
                className="gradient-primary shadow-button rounded-full"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search medications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 rounded-full bg-muted border-0"
            />
          </div>
        </div>
      }
    >
      <div className="space-y-4 mt-4">
        {/* Low Stock Alert Banner */}
        {lowStockMeds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-destructive/10 border border-destructive/20 rounded-xl p-3"
          >
            <p className="text-sm font-medium text-destructive">
              ⚠️ {lowStockMeds.length} medication{lowStockMeds.length > 1 ? 's' : ''} running low
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {lowStockMeds.map(m => m.name).join(', ')}
            </p>
          </motion.div>
        )}

        {/* Monthly Adherence Chart */}
        {showChart && <MonthlyAdherenceChart />}

        {/* Medications List */}
        {filteredMeds.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-20 h-20 rounded-full gradient-primary opacity-20 flex items-center justify-center mb-4">
              <Pill className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {searchQuery ? 'No medications found' : 'No medications yet'}
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              {searchQuery
                ? 'Try adjusting your search'
                : 'Add your first medication to start tracking your health'}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => setShowAddSheet(true)}
                className="gradient-primary shadow-button rounded-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Medication
              </Button>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredMeds.map((med, index) => (
              <motion.div
                key={med.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
              >
                <MedicationCard
                  medication={med}
                  nextDoseTime={med.schedule.times?.[0] || 'As needed'}
                  onTake={() => handleTake(med.id)}
                  onClick={() => setSelectedMedication(med)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <AddMedicationSheet open={showAddSheet} onOpenChange={setShowAddSheet} />
      
      <MedicationDetailSheet
        medication={selectedMedication}
        open={!!selectedMedication}
        onOpenChange={(open) => !open && setSelectedMedication(null)}
      />
    </PageContainer>
  );
}
