import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Pill, Clock, Calendar, AlertTriangle, Utensils, Plus, Trash2 } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { Medication, MedicationForm, MedicationSchedule } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface AddMedicationSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const medicationColors = [
  '#3ABEFF', '#2EC4B6', '#FF6B6B', '#FFE66D', '#95E1D3', '#A8E6CF', '#DDA0DD', '#F0E68C',
];

const medicationForms: { value: MedicationForm; label: string }[] = [
  { value: 'tablet', label: 'Tablet' },
  { value: 'capsule', label: 'Capsule' },
  { value: 'liquid', label: 'Liquid' },
  { value: 'injection', label: 'Injection' },
  { value: 'cream', label: 'Cream' },
  { value: 'drops', label: 'Drops' },
  { value: 'inhaler', label: 'Inhaler' },
  { value: 'patch', label: 'Patch' },
];

const scheduleTypes: { value: MedicationSchedule['type']; label: string; description: string }[] = [
  { value: 'fixed', label: 'Fixed Time', description: 'Same time every day' },
  { value: 'interval', label: 'Interval', description: 'Every X hours' },
  { value: 'weekdays', label: 'Specific Days', description: 'Mon, Wed, Fri...' },
  { value: 'alternate', label: 'Alternate Days', description: 'Every other day' },
  { value: 'weekly', label: 'Weekly', description: 'Once a week' },
  { value: 'as_needed', label: 'As Needed', description: 'When required' },
];

const mealOptions = [
  { value: 'none', label: 'No restriction' },
  { value: 'before', label: 'Before meals' },
  { value: 'with', label: 'With meals' },
  { value: 'after', label: 'After meals' },
];

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const commonSideEffects = [
  'Drowsiness', 'Nausea', 'Dizziness', 'Headache', 'Dry mouth',
  'Stomach upset', 'Fatigue', 'Constipation', 'Diarrhea', 'Insomnia'
];

const commonFoodInteractions = [
  'Alcohol', 'Grapefruit', 'Dairy', 'Caffeine', 'High-sodium foods',
  'High-fat foods', 'Green leafy vegetables', 'Antacids'
];

export function AddMedicationSheet({ open, onOpenChange }: AddMedicationSheetProps) {
  const { dispatch } = useApp();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [dosage, setDosage] = useState('');
  const [unit, setUnit] = useState('mg');
  const [form, setForm] = useState<MedicationForm>('tablet');
  const [purpose, setPurpose] = useState('');
  const [instructions, setInstructions] = useState('');
  
  // Schedule
  const [scheduleType, setScheduleType] = useState<MedicationSchedule['type']>('fixed');
  const [times, setTimes] = useState(['08:00']);
  const [intervalHours, setIntervalHours] = useState('8');
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([1, 3, 5]); // Mon, Wed, Fri
  const [weeklyDay, setWeeklyDay] = useState(1); // Monday
  const [withMeal, setWithMeal] = useState<'before' | 'after' | 'with' | 'none'>('none');
  const [courseDuration, setCourseDuration] = useState('');
  
  // Additional
  const [pillCount, setPillCount] = useState('');
  const [refillThreshold, setRefillThreshold] = useState('10');
  const [color, setColor] = useState(medicationColors[0]);
  
  // Side effects & interactions
  const [sideEffects, setSideEffects] = useState<string[]>([]);
  const [foodInteractions, setFoodInteractions] = useState<string[]>([]);
  const [customSideEffect, setCustomSideEffect] = useState('');
  const [customInteraction, setCustomInteraction] = useState('');

  const addTime = () => setTimes([...times, '12:00']);
  const removeTime = (index: number) => setTimes(times.filter((_, i) => i !== index));

  const toggleWeekday = (day: number) => {
    if (selectedWeekdays.includes(day)) {
      setSelectedWeekdays(selectedWeekdays.filter(d => d !== day));
    } else {
      setSelectedWeekdays([...selectedWeekdays, day].sort());
    }
  };

  const toggleSideEffect = (effect: string) => {
    if (sideEffects.includes(effect)) {
      setSideEffects(sideEffects.filter(e => e !== effect));
    } else {
      setSideEffects([...sideEffects, effect]);
    }
  };

  const toggleFoodInteraction = (interaction: string) => {
    if (foodInteractions.includes(interaction)) {
      setFoodInteractions(foodInteractions.filter(i => i !== interaction));
    } else {
      setFoodInteractions([...foodInteractions, interaction]);
    }
  };

  const addCustomSideEffect = () => {
    if (customSideEffect.trim() && !sideEffects.includes(customSideEffect.trim())) {
      setSideEffects([...sideEffects, customSideEffect.trim()]);
      setCustomSideEffect('');
    }
  };

  const addCustomInteraction = () => {
    if (customInteraction.trim() && !foodInteractions.includes(customInteraction.trim())) {
      setFoodInteractions([...foodInteractions, customInteraction.trim()]);
      setCustomInteraction('');
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a medication name',
        variant: 'destructive',
      });
      return;
    }

    const schedule: MedicationSchedule = {
      type: scheduleType,
      withMeal,
    };

    if (scheduleType === 'fixed') {
      schedule.times = times;
    } else if (scheduleType === 'interval') {
      schedule.intervalHours = parseInt(intervalHours);
    } else if (scheduleType === 'weekdays') {
      schedule.weekdays = selectedWeekdays;
      schedule.times = times;
    } else if (scheduleType === 'weekly') {
      schedule.weeklyDay = weeklyDay;
      schedule.times = times;
    } else if (scheduleType === 'alternate') {
      schedule.times = times;
    }

    const newMed: Medication = {
      id: crypto.randomUUID(),
      userId: 'default',
      name: name.trim(),
      genericName: genericName.trim() || undefined,
      dosage,
      unit,
      form,
      purpose: purpose.trim() || undefined,
      instructions: instructions.trim() || undefined,
      sideEffects: sideEffects.length > 0 ? sideEffects : undefined,
      foodInteractions: foodInteractions.length > 0 ? foodInteractions : undefined,
      schedule,
      pillCount: pillCount ? parseInt(pillCount) : undefined,
      refillThreshold: refillThreshold ? parseInt(refillThreshold) : undefined,
      courseDuration: courseDuration ? parseInt(courseDuration) : undefined,
      isActive: true,
      color,
      icon: form,
      createdAt: new Date(),
      startDate: new Date(),
      endDate: courseDuration ? new Date(Date.now() + parseInt(courseDuration) * 24 * 60 * 60 * 1000) : undefined,
    };

    dispatch({ type: 'ADD_MEDICATION', payload: newMed });
    
    toast({
      title: 'Medication added',
      description: `${name} has been added to your list`,
    });

    // Reset form
    setName('');
    setGenericName('');
    setDosage('');
    setPurpose('');
    setInstructions('');
    setTimes(['08:00']);
    setPillCount('');
    setSideEffects([]);
    setFoodInteractions([]);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="text-xl">Add Medication</SheetTitle>
        </SheetHeader>
        
        <div className="space-y-5 pb-8">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Medication Name *</Label>
              <Input
                placeholder="e.g., Aspirin, Metformin..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label>Generic Name (optional)</Label>
              <Input
                placeholder="e.g., Acetylsalicylic acid..."
                value={genericName}
                onChange={(e) => setGenericName(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {/* Dosage & Form */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Dosage</Label>
                <Input
                  placeholder="500"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mg">mg</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                    <SelectItem value="units">units</SelectItem>
                    <SelectItem value="puffs">puffs</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Form</Label>
                <Select value={form} onValueChange={(v) => setForm(v as MedicationForm)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {medicationForms.map((f) => (
                      <SelectItem key={f.value} value={f.value}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Schedule Type */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Schedule Type
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {scheduleTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setScheduleType(type.value)}
                  className={cn(
                    'p-3 rounded-xl text-left transition-all border',
                    scheduleType === type.value
                      ? 'bg-primary/10 border-primary text-foreground'
                      : 'bg-muted border-transparent text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  <p className="font-medium text-sm">{type.label}</p>
                  <p className="text-xs opacity-70">{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Time Settings based on schedule type */}
          {scheduleType === 'fixed' && (
            <div className="space-y-2">
              <Label>Reminder Times</Label>
              {times.map((time, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => {
                      const newTimes = [...times];
                      newTimes[index] = e.target.value;
                      setTimes(newTimes);
                    }}
                    className="rounded-xl flex-1"
                  />
                  {times.length > 1 && (
                    <Button variant="ghost" size="icon" onClick={() => removeTime(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addTime} className="w-full rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                Add Time
              </Button>
            </div>
          )}

          {scheduleType === 'interval' && (
            <div className="space-y-2">
              <Label>Interval (hours)</Label>
              <Select value={intervalHours} onValueChange={setIntervalHours}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[4, 6, 8, 12, 24].map((h) => (
                    <SelectItem key={h} value={h.toString()}>Every {h} hours</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {scheduleType === 'weekdays' && (
            <div className="space-y-3">
              <Label>Select Days</Label>
              <div className="flex gap-1 flex-wrap">
                {weekdays.map((day, index) => (
                  <button
                    key={day}
                    onClick={() => toggleWeekday(index)}
                    className={cn(
                      'w-10 h-10 rounded-lg text-sm font-medium transition-all',
                      selectedWeekdays.includes(index)
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={times[0]}
                  onChange={(e) => setTimes([e.target.value])}
                  className="rounded-xl"
                />
              </div>
            </div>
          )}

          {scheduleType === 'weekly' && (
            <div className="space-y-3">
              <Label>Select Day</Label>
              <div className="flex gap-1 flex-wrap">
                {weekdays.map((day, index) => (
                  <button
                    key={day}
                    onClick={() => setWeeklyDay(index)}
                    className={cn(
                      'w-10 h-10 rounded-lg text-sm font-medium transition-all',
                      weeklyDay === index
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={times[0]}
                  onChange={(e) => setTimes([e.target.value])}
                  className="rounded-xl"
                />
              </div>
            </div>
          )}

          {scheduleType === 'alternate' && (
            <div className="space-y-2">
              <Label>Time</Label>
              <Input
                type="time"
                value={times[0]}
                onChange={(e) => setTimes([e.target.value])}
                className="rounded-xl"
              />
              <p className="text-xs text-muted-foreground">
                Will remind every other day starting from today
              </p>
            </div>
          )}

          {/* Meal timing */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Take with meals
            </Label>
            <div className="flex gap-2 flex-wrap">
              {mealOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setWithMeal(option.value as any)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                    withMeal === option.value
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Course Duration */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Course Duration (optional)
            </Label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="e.g., 7, 14, 30..."
                value={courseDuration}
                onChange={(e) => setCourseDuration(e.target.value)}
                className="rounded-xl"
              />
              <span className="text-sm text-muted-foreground">days</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Leave empty for ongoing medication
            </p>
          </div>

          {/* Pill Count & Refill */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Pills in bottle</Label>
              <Input
                type="number"
                placeholder="30"
                value={pillCount}
                onChange={(e) => setPillCount(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Refill alert at</Label>
              <Input
                type="number"
                placeholder="10"
                value={refillThreshold}
                onChange={(e) => setRefillThreshold(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>

          {/* Side Effects */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Known Side Effects
            </Label>
            <div className="flex gap-2 flex-wrap">
              {commonSideEffects.map((effect) => (
                <button
                  key={effect}
                  onClick={() => toggleSideEffect(effect)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                    sideEffects.includes(effect)
                      ? 'bg-yellow-500/20 text-yellow-700 border border-yellow-500/30'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {effect}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add custom..."
                value={customSideEffect}
                onChange={(e) => setCustomSideEffect(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomSideEffect()}
                className="rounded-xl"
              />
              <Button onClick={addCustomSideEffect} size="icon" className="rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Food Interactions */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Food Interactions (Avoid)
            </Label>
            <div className="flex gap-2 flex-wrap">
              {commonFoodInteractions.map((interaction) => (
                <button
                  key={interaction}
                  onClick={() => toggleFoodInteraction(interaction)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
                    foodInteractions.includes(interaction)
                      ? 'bg-orange-500/20 text-orange-700 border border-orange-500/30'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                >
                  {interaction}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add custom..."
                value={customInteraction}
                onChange={(e) => setCustomInteraction(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomInteraction()}
                className="rounded-xl"
              />
              <Button onClick={addCustomInteraction} size="icon" className="rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {medicationColors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    color === c ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            className="w-full gradient-primary shadow-button rounded-full h-12 text-base font-semibold"
          >
            <Pill className="h-5 w-5 mr-2" />
            Add Medication
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
