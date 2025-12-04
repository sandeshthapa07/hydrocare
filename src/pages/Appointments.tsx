import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Calendar, Clock, MapPin, User, ChevronRight, 
  Check, X, Stethoscope, CalendarDays, Repeat, Image, Trash2
} from 'lucide-react';
import { format, isToday, isTomorrow, isPast, addDays } from 'date-fns';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Appointment, AppointmentRepeat } from '@/types';
import { cn } from '@/lib/utils';

const specialties = [
  'General Practitioner', 'Cardiologist', 'Dermatologist', 'Dentist',
  'Ophthalmologist', 'Orthopedic', 'Pediatrician', 'Psychiatrist',
  'Neurologist', 'Gynecologist', 'Other'
];

const repeatOptions: { value: AppointmentRepeat['type']; label: string }[] = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export default function Appointments() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [notes, setNotes] = useState('');
  const [repeatType, setRepeatType] = useState<AppointmentRepeat['type']>('none');
  const [prescriptionImages, setPrescriptionImages] = useState<string[]>([]);

  const resetForm = () => {
    setTitle('');
    setDoctorName('');
    setSpecialty('');
    setLocation('');
    setDateTime('');
    setNotes('');
    setRepeatType('none');
    setPrescriptionImages([]);
  };

  const handleAddAppointment = () => {
    if (!title.trim() || !dateTime) {
      toast({
        title: 'Required fields missing',
        description: 'Please enter a title and date/time',
        variant: 'destructive',
      });
      return;
    }

    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      userId: 'default',
      title: title.trim(),
      doctorName: doctorName.trim(),
      specialty,
      location: location.trim(),
      dateTime: new Date(dateTime),
      notes: notes.trim(),
      reminderMinutes: [1440, 180, 30], // 1 day, 3 hours, 30 mins
      isCompleted: false,
      repeat: repeatType !== 'none' ? { type: repeatType } : undefined,
      prescriptionImages: prescriptionImages.length > 0 ? prescriptionImages : undefined,
      createdAt: new Date(),
    };

    dispatch({ type: 'ADD_APPOINTMENT', payload: newAppointment });
    
    toast({
      title: 'Appointment scheduled',
      description: `${title} on ${format(new Date(dateTime), 'MMM d, h:mm a')}`,
    });

    resetForm();
    setShowAddSheet(false);
  };

  const handleComplete = (id: string) => {
    const appointment = state.appointments.find(a => a.id === id);
    if (appointment) {
      dispatch({
        type: 'UPDATE_APPOINTMENT',
        payload: { ...appointment, isCompleted: true },
      });
      toast({ title: 'Appointment completed' });
    }
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_APPOINTMENT', payload: id });
    toast({ title: 'Appointment removed' });
    setSelectedAppointment(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPrescriptionImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setPrescriptionImages(prev => prev.filter((_, i) => i !== index));
  };

  // Group appointments
  const upcomingAppointments = state.appointments
    .filter(a => !a.isCompleted && !isPast(new Date(a.dateTime)))
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const pastAppointments = state.appointments
    .filter(a => a.isCompleted || isPast(new Date(a.dateTime)))
    .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEE, MMM d');
  };

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Appointments</h1>
          <Button
            onClick={() => setShowAddSheet(true)}
            size="sm"
            className="gradient-primary shadow-button rounded-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            New
          </Button>
        </div>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Upcoming */}
        <section>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">
            Upcoming ({upcomingAppointments.length})
          </h2>
          
          {upcomingAppointments.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center bg-card rounded-2xl shadow-card"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <CalendarDays className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">No upcoming appointments</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Schedule your next doctor visit
              </p>
              <Button
                onClick={() => setShowAddSheet(true)}
                className="gradient-primary shadow-button rounded-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Schedule Appointment
              </Button>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-3">
                {upcomingAppointments.map((apt, index) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedAppointment(apt)}
                    className="bg-card rounded-2xl p-4 shadow-card cursor-pointer hover:shadow-soft transition-all"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl gradient-primary flex flex-col items-center justify-center text-primary-foreground">
                        <span className="text-lg font-bold leading-none">
                          {format(new Date(apt.dateTime), 'd')}
                        </span>
                        <span className="text-[10px] uppercase">
                          {format(new Date(apt.dateTime), 'MMM')}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-foreground">{apt.title}</h3>
                              {apt.repeat && apt.repeat.type !== 'none' && (
                                <Badge variant="secondary" className="text-xs">
                                  <Repeat className="h-3 w-3 mr-1" />
                                  {apt.repeat.type}
                                </Badge>
                              )}
                            </div>
                            {apt.doctorName && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {apt.doctorName}
                              </p>
                            )}
                          </div>
                          <span className={cn(
                            'text-xs px-2 py-1 rounded-full',
                            isToday(new Date(apt.dateTime))
                              ? 'bg-primary/10 text-primary font-medium'
                              : 'bg-muted text-muted-foreground'
                          )}>
                            {getDateLabel(new Date(apt.dateTime))}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {format(new Date(apt.dateTime), 'h:mm a')}
                          </span>
                          {apt.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {apt.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </section>

        {/* Past */}
        {pastAppointments.length > 0 && (
          <section>
            <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">
              Past ({pastAppointments.length})
            </h2>
            <div className="space-y-2">
              {pastAppointments.slice(0, 5).map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-xl opacity-60"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Check className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">{apt.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(apt.dateTime), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Add Appointment Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
          <SheetHeader className="text-left pb-4">
            <SheetTitle className="text-xl">Schedule Appointment</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4 pb-8">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input
                placeholder="e.g., Annual checkup, Follow-up..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label>Date & Time *</Label>
              <Input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="rounded-xl"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Doctor Name</Label>
                <Input
                  placeholder="Dr. Smith"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Specialty</Label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                >
                  <option value="">Select...</option>
                  {specialties.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                placeholder="Clinic name or address"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-xl"
              />
            </div>

            {/* Repeat Options */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Repeat className="h-4 w-4" />
                Repeat
              </Label>
              <div className="flex gap-2 flex-wrap">
                {repeatOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setRepeatType(option.value)}
                    className={cn(
                      'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                      repeatType === option.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Any notes or things to discuss..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl resize-none"
                rows={3}
              />
            </div>

            {/* Prescription Images */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Attach Prescriptions
              </Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="flex gap-2 flex-wrap">
                {prescriptionImages.map((img, i) => (
                  <div key={i} className="relative w-16 h-16">
                    <img 
                      src={img} 
                      alt={`Prescription ${i + 1}`} 
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center hover:bg-muted/50 transition-colors"
                >
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>
            </div>

            <Button
              onClick={handleAddAppointment}
              className="w-full gradient-primary shadow-button rounded-full h-12 text-base font-semibold"
            >
              <Calendar className="h-5 w-5 mr-2" />
              Schedule Appointment
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Appointment Detail Sheet */}
      <Sheet open={!!selectedAppointment} onOpenChange={() => setSelectedAppointment(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
          {selectedAppointment && (
            <>
              <SheetHeader className="text-left pb-4">
                <div className="flex items-center gap-2">
                  <SheetTitle className="text-xl">{selectedAppointment.title}</SheetTitle>
                  {selectedAppointment.repeat && selectedAppointment.repeat.type !== 'none' && (
                    <Badge variant="secondary">
                      <Repeat className="h-3 w-3 mr-1" />
                      {selectedAppointment.repeat.type}
                    </Badge>
                  )}
                </div>
              </SheetHeader>
              
              <div className="space-y-4 pb-8">
                <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <span>{format(new Date(selectedAppointment.dateTime), 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-primary" />
                    <span>{format(new Date(selectedAppointment.dateTime), 'h:mm a')}</span>
                  </div>
                  {selectedAppointment.doctorName && (
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-primary" />
                      <span>{selectedAppointment.doctorName}</span>
                    </div>
                  )}
                  {selectedAppointment.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-primary" />
                      <span>{selectedAppointment.location}</span>
                    </div>
                  )}
                </div>

                {selectedAppointment.notes && (
                  <div className="bg-muted/50 rounded-xl p-4">
                    <p className="text-sm text-muted-foreground">{selectedAppointment.notes}</p>
                  </div>
                )}

                {/* Prescription Images */}
                {selectedAppointment.prescriptionImages && selectedAppointment.prescriptionImages.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Attached Prescriptions</p>
                    <div className="flex gap-2 flex-wrap">
                      {selectedAppointment.prescriptionImages.map((img, i) => (
                        <img 
                          key={i}
                          src={img} 
                          alt={`Prescription ${i + 1}`} 
                          className="w-20 h-20 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => window.open(img, '_blank')}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 rounded-full"
                    onClick={() => handleDelete(selectedAppointment.id)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 gradient-primary shadow-button rounded-full"
                    onClick={() => {
                      handleComplete(selectedAppointment.id);
                      setSelectedAppointment(null);
                    }}
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Complete
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
