import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Heart, Thermometer, Scale, Droplet, Wind, Plus, AlertTriangle, AlertCircle
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { VitalsType, VitalsLog } from '@/types';
import { cn } from '@/lib/utils';

const vitalTypes = [
  { type: 'blood_pressure' as VitalsType, label: 'Blood Pressure', icon: Heart, unit: 'mmHg', color: '#FF6B6B', hasSecondary: true },
  { type: 'heart_rate' as VitalsType, label: 'Heart Rate', icon: Activity, unit: 'bpm', color: '#FF8E8E' },
  { type: 'blood_glucose' as VitalsType, label: 'Blood Glucose', icon: Droplet, unit: 'mg/dL', color: '#FFE66D' },
  { type: 'weight' as VitalsType, label: 'Weight', icon: Scale, unit: 'kg', color: '#95E1D3' },
  { type: 'temperature' as VitalsType, label: 'Temperature', icon: Thermometer, unit: '°C', color: '#F9A826' },
  { type: 'oxygen_saturation' as VitalsType, label: 'SpO₂', icon: Wind, unit: '%', color: '#3ABEFF' },
];

export default function Vitals() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [selectedType, setSelectedType] = useState<VitalsType | null>(null);
  const [value, setValue] = useState('');
  const [secondaryValue, setSecondaryValue] = useState('');
  const [glucoseType, setGlucoseType] = useState<'fasting' | 'post_meal'>('fasting');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>(state.weightUnit || 'kg');

  const getLatestVital = (type: VitalsType) => {
    return state.vitalsLogs
      .filter((v) => v.type === type)
      .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())[0];
  };

  const handleOpenAdd = (type: VitalsType) => {
    setSelectedType(type);
    setValue('');
    setSecondaryValue('');
    setShowAddSheet(true);
  };

  const convertWeight = (val: number, from: 'kg' | 'lbs', to: 'kg' | 'lbs') => {
    if (from === to) return val;
    return from === 'kg' ? val * 2.20462 : val / 2.20462;
  };

  const handleAddVital = () => {
    if (!selectedType || !value) return;

    const vitalConfig = vitalTypes.find((v) => v.type === selectedType);
    let finalValue = parseFloat(value);
    
    // Convert weight if needed
    if (selectedType === 'weight' && weightUnit === 'lbs') {
      finalValue = convertWeight(finalValue, 'lbs', 'kg');
    }

    const newVital: VitalsLog = {
      id: crypto.randomUUID(),
      userId: 'default',
      type: selectedType,
      value: finalValue,
      secondaryValue: secondaryValue ? parseFloat(secondaryValue) : undefined,
      unit: selectedType === 'weight' ? 'kg' : (vitalConfig?.unit || ''),
      loggedAt: new Date(),
      metadata: selectedType === 'blood_glucose' 
        ? { glucoseType } 
        : selectedType === 'weight' 
          ? { weightUnit } 
          : undefined,
    };

    dispatch({ type: 'ADD_VITALS', payload: newVital });
    
    toast({
      title: 'Vital logged',
      description: `${vitalConfig?.label} has been recorded`,
    });

    setShowAddSheet(false);
  };

  // Check for abnormal values
  const getVitalWarning = (type: VitalsType, val: number, secondVal?: number) => {
    if (type === 'blood_pressure') {
      if (val >= 140 || (secondVal && secondVal >= 90)) {
        return { type: 'high', message: 'High Blood Pressure' };
      }
      if (val < 90 || (secondVal && secondVal < 60)) {
        return { type: 'low', message: 'Low Blood Pressure' };
      }
    }
    if (type === 'blood_glucose') {
      // Assuming fasting glucose
      if (val >= 126) return { type: 'high', message: 'High Blood Glucose' };
      if (val < 70) return { type: 'low', message: 'Low Blood Glucose' };
    }
    if (type === 'oxygen_saturation') {
      if (val < 95) return { type: 'low', message: 'Low Oxygen Saturation' };
    }
    if (type === 'heart_rate') {
      if (val > 100) return { type: 'high', message: 'High Heart Rate' };
      if (val < 60) return { type: 'low', message: 'Low Heart Rate' };
    }
    return null;
  };

  const selectedVitalConfig = vitalTypes.find((v) => v.type === selectedType);
  const displayUnit = selectedType === 'weight' ? weightUnit : selectedVitalConfig?.unit;

  // Get abnormal readings for warning banner
  const latestBP = getLatestVital('blood_pressure');
  const latestGlucose = getLatestVital('blood_glucose');
  const bpWarning = latestBP ? getVitalWarning('blood_pressure', latestBP.value, latestBP.secondaryValue) : null;
  const glucoseWarning = latestGlucose ? getVitalWarning('blood_glucose', latestGlucose.value) : null;

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Health Vitals</h1>
          <Button
            size="sm"
            className="gradient-primary shadow-button rounded-full"
            onClick={() => handleOpenAdd('blood_pressure')}
          >
            <Plus className="h-4 w-4 mr-1" />
            Log
          </Button>
        </div>
      }
    >
      <div className="space-y-4 mt-4">
        {/* Warning Banners */}
        <AnimatePresence>
          {bpWarning && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl",
                bpWarning.type === 'high' ? "bg-destructive/10 border border-destructive/20" : "bg-yellow-500/10 border border-yellow-500/20"
              )}
            >
              <AlertTriangle className={cn("h-5 w-5", bpWarning.type === 'high' ? "text-destructive" : "text-yellow-600")} />
              <div>
                <p className={cn("font-medium text-sm", bpWarning.type === 'high' ? "text-destructive" : "text-yellow-700")}>
                  {bpWarning.message}
                </p>
                <p className="text-xs text-muted-foreground">
                  Last reading: {latestBP.value}/{latestBP.secondaryValue} mmHg
                </p>
              </div>
            </motion.div>
          )}
          
          {glucoseWarning && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl",
                glucoseWarning.type === 'high' ? "bg-destructive/10 border border-destructive/20" : "bg-yellow-500/10 border border-yellow-500/20"
              )}
            >
              <AlertCircle className={cn("h-5 w-5", glucoseWarning.type === 'high' ? "text-destructive" : "text-yellow-600")} />
              <div>
                <p className={cn("font-medium text-sm", glucoseWarning.type === 'high' ? "text-destructive" : "text-yellow-700")}>
                  {glucoseWarning.message}
                </p>
                <p className="text-xs text-muted-foreground">
                  Last reading: {latestGlucose.value} mg/dL
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vital Cards Grid */}
        <div className="grid grid-cols-2 gap-3">
          {vitalTypes.map((vital, index) => {
            const Icon = vital.icon;
            const latest = getLatestVital(vital.type);
            const warning = latest ? getVitalWarning(vital.type, latest.value, latest.secondaryValue) : null;
            
            // Display weight in preferred unit
            let displayValue = latest?.value;
            let displayUnitText = vital.unit;
            if (vital.type === 'weight' && latest) {
              if (state.weightUnit === 'lbs') {
                displayValue = convertWeight(latest.value, 'kg', 'lbs');
                displayUnitText = 'lbs';
              }
              displayValue = Math.round(displayValue * 10) / 10;
            }
            
            return (
              <motion.div
                key={vital.type}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleOpenAdd(vital.type)}
                className={cn(
                  "bg-card rounded-2xl p-4 shadow-card cursor-pointer hover:shadow-soft transition-all",
                  warning && "ring-2 ring-offset-2",
                  warning?.type === 'high' && "ring-destructive",
                  warning?.type === 'low' && "ring-yellow-500"
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="p-2 rounded-xl"
                    style={{ backgroundColor: `${vital.color}20` }}
                  >
                    <Icon className="h-5 w-5" style={{ color: vital.color }} />
                  </div>
                  {warning && (
                    <AlertTriangle className={cn(
                      "h-4 w-4",
                      warning.type === 'high' ? "text-destructive" : "text-yellow-500"
                    )} />
                  )}
                </div>
                
                <p className="text-xs text-muted-foreground mb-1">{vital.label}</p>
                {latest ? (
                  <p className="text-xl font-bold text-foreground">
                    {vital.hasSecondary
                      ? `${latest.value}/${latest.secondaryValue}`
                      : displayValue}
                    <span className="text-sm font-normal text-muted-foreground ml-1">
                      {displayUnitText}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">Tap to log</p>
                )}
                {latest && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(latest.loggedAt).toLocaleDateString()}
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Recent Logs */}
        <div className="space-y-3 mt-6">
          <h3 className="text-sm font-medium text-muted-foreground px-1">Recent Logs</h3>
          <AnimatePresence mode="popLayout">
            {state.vitalsLogs
              .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
              .slice(0, 10)
              .map((log, index) => {
                const vitalConfig = vitalTypes.find((v) => v.type === log.type);
                const Icon = vitalConfig?.icon || Activity;
                const warning = getVitalWarning(log.type, log.value, log.secondaryValue);
                
                let displayValue = log.value;
                let displayUnitText = vitalConfig?.unit || log.unit;
                if (log.type === 'weight' && state.weightUnit === 'lbs') {
                  displayValue = Math.round(convertWeight(log.value, 'kg', 'lbs') * 10) / 10;
                  displayUnitText = 'lbs';
                }
                
                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.03 }}
                    className={cn(
                      "flex items-center justify-between p-3 bg-card rounded-xl shadow-card",
                      warning && "border-l-4",
                      warning?.type === 'high' && "border-l-destructive",
                      warning?.type === 'low' && "border-l-yellow-500"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${vitalConfig?.color}20` }}
                      >
                        <Icon
                          className="h-5 w-5"
                          style={{ color: vitalConfig?.color }}
                        />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {vitalConfig?.label}
                          {log.metadata?.glucoseType && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({log.metadata.glucoseType === 'fasting' ? 'Fasting' : 'Post-meal'})
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(log.loggedAt).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "font-semibold",
                        warning?.type === 'high' && "text-destructive",
                        warning?.type === 'low' && "text-yellow-600",
                        !warning && "text-foreground"
                      )}>
                        {vitalConfig?.hasSecondary
                          ? `${log.value}/${log.secondaryValue}`
                          : displayValue}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {displayUnitText}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
          </AnimatePresence>
          
          {state.vitalsLogs.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Activity className="h-8 w-8 text-primary" />
              </div>
              <p className="text-muted-foreground">No vitals logged yet</p>
              <p className="text-sm text-muted-foreground">Tap any card above to start tracking</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Vital Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader className="text-left pb-4">
            <SheetTitle>Log {selectedVitalConfig?.label}</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4 pb-8">
            {/* Vital Type Selection */}
            <div className="flex gap-2 flex-wrap">
              {vitalTypes.map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.type}
                    onClick={() => setSelectedType(v.type)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-full text-sm transition-all',
                      selectedType === v.type
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {v.label}
                  </button>
                );
              })}
            </div>

            {/* Glucose Type Toggle */}
            {selectedType === 'blood_glucose' && (
              <div className="space-y-2">
                <Label>Reading Type</Label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setGlucoseType('fasting')}
                    className={cn(
                      'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                      glucoseType === 'fasting'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    Fasting
                  </button>
                  <button
                    onClick={() => setGlucoseType('post_meal')}
                    className={cn(
                      'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                      glucoseType === 'post_meal'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    Post-meal
                  </button>
                </div>
              </div>
            )}

            {/* Weight Unit Toggle */}
            {selectedType === 'weight' && (
              <div className="space-y-2">
                <Label>Unit</Label>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setWeightUnit('kg');
                      dispatch({ type: 'SET_WEIGHT_UNIT', payload: 'kg' });
                    }}
                    className={cn(
                      'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                      weightUnit === 'kg'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    Kilograms (kg)
                  </button>
                  <button
                    onClick={() => {
                      setWeightUnit('lbs');
                      dispatch({ type: 'SET_WEIGHT_UNIT', payload: 'lbs' });
                    }}
                    className={cn(
                      'flex-1 py-2 rounded-xl text-sm font-medium transition-all',
                      weightUnit === 'lbs'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    Pounds (lbs)
                  </button>
                </div>
              </div>
            )}

            {/* Value Input */}
            {selectedVitalConfig?.hasSecondary ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Systolic</Label>
                  <Input
                    type="number"
                    placeholder="120"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Diastolic</Label>
                  <Input
                    type="number"
                    placeholder="80"
                    value={secondaryValue}
                    onChange={(e) => setSecondaryValue(e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Value ({displayUnit})</Label>
                <Input
                  type="number"
                  placeholder="Enter value..."
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            )}

            <Button
              onClick={handleAddVital}
              disabled={!value}
              className="w-full gradient-primary shadow-button rounded-full h-12"
            >
              Log Vital
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
