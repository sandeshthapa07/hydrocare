import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, AlertTriangle, Thermometer, Brain, Heart, 
  Wind, Frown, Moon, Zap, Activity, Calendar,
  ChevronRight, Trash2
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface SymptomLog {
  id: string;
  symptom: string;
  severity: number;
  notes?: string;
  linkedMedication?: string;
  loggedAt: Date;
}

const commonSymptoms = [
  { id: 'headache', label: 'Headache', icon: Brain, color: '#FF6B6B' },
  { id: 'fever', label: 'Fever', icon: Thermometer, color: '#F9A826' },
  { id: 'fatigue', label: 'Fatigue', icon: Zap, color: '#FFE66D' },
  { id: 'nausea', label: 'Nausea', icon: Frown, color: '#95E1D3' },
  { id: 'dizziness', label: 'Dizziness', icon: Activity, color: '#3ABEFF' },
  { id: 'cough', label: 'Cough', icon: Wind, color: '#A8E6CF' },
  { id: 'chest_pain', label: 'Chest Pain', icon: Heart, color: '#FF8E8E' },
  { id: 'insomnia', label: 'Insomnia', icon: Moon, color: '#DDA0DD' },
];

export default function Symptoms() {
  const { toast } = useToast();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [logs, setLogs] = useState<SymptomLog[]>(() => {
    const saved = localStorage.getItem('symptom-logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Form state
  const [selectedSymptom, setSelectedSymptom] = useState('');
  const [customSymptom, setCustomSymptom] = useState('');
  const [severity, setSeverity] = useState([5]);
  const [notes, setNotes] = useState('');

  const saveLogs = (newLogs: SymptomLog[]) => {
    setLogs(newLogs);
    localStorage.setItem('symptom-logs', JSON.stringify(newLogs));
  };

  const handleAddSymptom = () => {
    const symptomName = selectedSymptom || customSymptom;
    if (!symptomName) {
      toast({ title: 'Please select or enter a symptom', variant: 'destructive' });
      return;
    }

    const newLog: SymptomLog = {
      id: crypto.randomUUID(),
      symptom: symptomName,
      severity: severity[0],
      notes: notes || undefined,
      loggedAt: new Date(),
    };

    saveLogs([newLog, ...logs]);
    
    toast({
      title: 'Symptom logged',
      description: `${symptomName} recorded with severity ${severity[0]}/10`,
    });

    // Reset form
    setSelectedSymptom('');
    setCustomSymptom('');
    setSeverity([5]);
    setNotes('');
    setShowAddSheet(false);
  };

  const handleDeleteLog = (id: string) => {
    saveLogs(logs.filter(l => l.id !== id));
    toast({ title: 'Symptom log deleted' });
  };

  const getSeverityColor = (sev: number) => {
    if (sev <= 3) return 'text-secondary';
    if (sev <= 6) return 'text-yellow-500';
    return 'text-destructive';
  };

  const getSeverityLabel = (sev: number) => {
    if (sev <= 3) return 'Mild';
    if (sev <= 6) return 'Moderate';
    return 'Severe';
  };

  // Group logs by date
  const groupedLogs = logs.reduce((groups, log) => {
    const date = new Date(log.loggedAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(log);
    return groups;
  }, {} as Record<string, SymptomLog[]>);

  const today = new Date().toDateString();
  const todayLogs = logs.filter(l => new Date(l.loggedAt).toDateString() === today);

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Symptoms</h1>
          <Button
            onClick={() => setShowAddSheet(true)}
            size="sm"
            className="gradient-primary shadow-button rounded-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            Log
          </Button>
        </div>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-card rounded-2xl p-4 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <span className="text-sm text-muted-foreground">Today</span>
            </div>
            <p className="text-2xl font-bold text-foreground">{todayLogs.length}</p>
            <p className="text-xs text-muted-foreground">symptoms logged</p>
          </div>
          <div className="bg-card rounded-2xl p-4 shadow-card">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-5 w-5 text-secondary" />
              <span className="text-sm text-muted-foreground">This Week</span>
            </div>
            <p className="text-2xl font-bold text-foreground">
              {logs.filter(l => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(l.loggedAt) > weekAgo;
              }).length}
            </p>
            <p className="text-xs text-muted-foreground">symptoms logged</p>
          </div>
        </motion.div>

        {/* Quick Add Symptoms */}
        <section>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">Quick Add</h3>
          <div className="grid grid-cols-4 gap-2">
            {commonSymptoms.slice(0, 8).map((symptom) => {
              const Icon = symptom.icon;
              return (
                <button
                  key={symptom.id}
                  onClick={() => {
                    setSelectedSymptom(symptom.label);
                    setShowAddSheet(true);
                  }}
                  className="flex flex-col items-center gap-1 p-3 bg-card rounded-xl shadow-card hover:shadow-soft transition-all"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${symptom.color}20` }}
                  >
                    <Icon className="h-5 w-5" style={{ color: symptom.color }} />
                  </div>
                  <span className="text-xs text-foreground">{symptom.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Symptom History */}
        <section>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">History</h3>
          
          {logs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center bg-card rounded-2xl shadow-card"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <AlertTriangle className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">No symptoms logged</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Track your symptoms to identify patterns
              </p>
              <Button
                onClick={() => setShowAddSheet(true)}
                className="gradient-primary shadow-button rounded-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Log Symptom
              </Button>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-4">
                {Object.entries(groupedLogs)
                  .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
                  .slice(0, 7)
                  .map(([date, dateLogs]) => (
                    <div key={date}>
                      <p className="text-xs font-medium text-muted-foreground mb-2 px-1">
                        {date === today ? 'Today' : format(new Date(date), 'EEEE, MMM d')}
                      </p>
                      <div className="space-y-2">
                        {dateLogs.map((log, index) => {
                          const symptomConfig = commonSymptoms.find(s => s.label === log.symptom);
                          const Icon = symptomConfig?.icon || AlertTriangle;
                          const color = symptomConfig?.color || '#FF6B6B';
                          
                          return (
                            <motion.div
                              key={log.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ delay: index * 0.03 }}
                              className="flex items-center justify-between p-4 bg-card rounded-xl shadow-card"
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                                  style={{ backgroundColor: `${color}20` }}
                                >
                                  <Icon className="h-5 w-5" style={{ color }} />
                                </div>
                                <div>
                                  <p className="font-medium text-foreground">{log.symptom}</p>
                                  <div className="flex items-center gap-2 text-sm">
                                    <span className={cn('font-medium', getSeverityColor(log.severity))}>
                                      {getSeverityLabel(log.severity)}
                                    </span>
                                    <span className="text-muted-foreground">
                                      ({log.severity}/10)
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(log.loggedAt), 'h:mm a')}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleDeleteLog(log.id)}
                                >
                                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>
            </AnimatePresence>
          )}
        </section>
      </div>

      {/* Add Symptom Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh] overflow-y-auto">
          <SheetHeader className="text-left pb-4">
            <SheetTitle className="text-xl">Log Symptom</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4 pb-8">
            {/* Symptom Selection */}
            <div className="space-y-2">
              <Label>Select Symptom</Label>
              <div className="grid grid-cols-4 gap-2">
                {commonSymptoms.map((symptom) => {
                  const Icon = symptom.icon;
                  return (
                    <button
                      key={symptom.id}
                      onClick={() => {
                        setSelectedSymptom(symptom.label);
                        setCustomSymptom('');
                      }}
                      className={cn(
                        'flex flex-col items-center gap-1 p-2 rounded-xl transition-all',
                        selectedSymptom === symptom.label
                          ? 'bg-primary/10 ring-2 ring-primary'
                          : 'bg-muted hover:bg-muted/80'
                      )}
                    >
                      <Icon 
                        className="h-5 w-5" 
                        style={{ color: selectedSymptom === symptom.label ? symptom.color : 'hsl(var(--muted-foreground))' }}
                      />
                      <span className="text-xs">{symptom.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Symptom */}
            <div className="space-y-2">
              <Label>Or enter custom</Label>
              <Input
                placeholder="e.g., Back pain, Rash..."
                value={customSymptom}
                onChange={(e) => {
                  setCustomSymptom(e.target.value);
                  setSelectedSymptom('');
                }}
                className="rounded-xl"
              />
            </div>

            {/* Severity */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Severity</Label>
                <span className={cn('text-sm font-medium', getSeverityColor(severity[0]))}>
                  {severity[0]}/10 - {getSeverityLabel(severity[0])}
                </span>
              </div>
              <Slider
                value={severity}
                onValueChange={setSeverity}
                min={1}
                max={10}
                step={1}
                className="py-4"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Any additional details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>

            <Button
              onClick={handleAddSymptom}
              disabled={!selectedSymptom && !customSymptom}
              className="w-full gradient-primary shadow-button rounded-full h-12 text-base font-semibold"
            >
              <AlertTriangle className="h-5 w-5 mr-2" />
              Log Symptom
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
