import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, User, Phone, MapPin, Stethoscope, Mail, 
  ChevronRight, Trash2, Image, ExternalLink, Building
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Doctor } from '@/types';
import { cn } from '@/lib/utils';

const specialties = [
  'General Practitioner', 'Cardiologist', 'Dermatologist', 'Dentist',
  'Ophthalmologist', 'Orthopedic', 'Pediatrician', 'Psychiatrist',
  'Neurologist', 'Gynecologist', 'ENT Specialist', 'Urologist', 'Other'
];

export default function Doctors() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [prescriptionImages, setPrescriptionImages] = useState<string[]>([]);

  const resetForm = () => {
    setName('');
    setSpecialty('');
    setPhone('');
    setEmail('');
    setClinicName('');
    setClinicAddress('');
    setNotes('');
    setPrescriptionImages([]);
  };

  const handleAddDoctor = () => {
    if (!name.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter doctor name',
        variant: 'destructive',
      });
      return;
    }

    const newDoctor: Doctor = {
      id: crypto.randomUUID(),
      userId: 'default',
      name: name.trim(),
      specialty,
      phone: phone.trim(),
      email: email.trim(),
      clinicName: clinicName.trim(),
      clinicAddress: clinicAddress.trim(),
      mapsUrl: clinicAddress ? `https://maps.google.com/?q=${encodeURIComponent(clinicAddress)}` : undefined,
      prescriptionImages,
      notes: notes.trim(),
      createdAt: new Date(),
    };

    dispatch({ type: 'ADD_DOCTOR', payload: newDoctor });
    
    toast({
      title: 'Doctor added',
      description: `Dr. ${name} has been added to your directory`,
    });

    resetForm();
    setShowAddSheet(false);
  };

  const handleDeleteDoctor = (id: string) => {
    dispatch({ type: 'DELETE_DOCTOR', payload: id });
    toast({ title: 'Doctor removed' });
    setSelectedDoctor(null);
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

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Doctor Directory</h1>
          <Button
            onClick={() => setShowAddSheet(true)}
            size="sm"
            className="gradient-primary shadow-button rounded-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>
      }
    >
      <div className="space-y-4 mt-4">
        {state.doctors.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Stethoscope className="h-10 w-10 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground text-lg mb-2">No doctors added</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Keep track of your healthcare providers and their contact information
            </p>
            <Button
              onClick={() => setShowAddSheet(true)}
              className="gradient-primary shadow-button rounded-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Doctor
            </Button>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {state.doctors.map((doctor, index) => (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedDoctor(doctor)}
                className="bg-card rounded-2xl p-4 shadow-card cursor-pointer hover:shadow-soft transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground">Dr. {doctor.name}</h3>
                    {doctor.specialty && (
                      <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                    )}
                    {doctor.clinicName && (
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Building className="h-3 w-3" />
                        {doctor.clinicName}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Add Doctor Sheet */}
      <Sheet open={showAddSheet} onOpenChange={setShowAddSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
          <SheetHeader className="text-left pb-4">
            <SheetTitle className="text-xl">Add Doctor</SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4 pb-8">
            <div className="space-y-2">
              <Label>Doctor Name *</Label>
              <Input
                placeholder="e.g., Smith, Johnson..."
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                <option value="">Select specialty...</option>
                {specialties.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  placeholder="doctor@clinic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Clinic Name</Label>
              <Input
                placeholder="e.g., City Medical Center"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label>Clinic Address</Label>
              <Textarea
                placeholder="Enter address for maps link..."
                value={clinicAddress}
                onChange={(e) => setClinicAddress(e.target.value)}
                className="rounded-xl resize-none"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                placeholder="Any additional notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl resize-none"
                rows={2}
              />
            </div>

            {/* Prescription Images */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Prescription Images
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
              onClick={handleAddDoctor}
              className="w-full gradient-primary shadow-button rounded-full h-12 text-base font-semibold"
            >
              <User className="h-5 w-5 mr-2" />
              Add Doctor
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Doctor Detail Sheet */}
      <Sheet open={!!selectedDoctor} onOpenChange={() => setSelectedDoctor(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto">
          {selectedDoctor && (
            <>
              <SheetHeader className="text-left pb-4">
                <SheetTitle className="text-xl">Dr. {selectedDoctor.name}</SheetTitle>
                {selectedDoctor.specialty && (
                  <p className="text-sm text-muted-foreground">{selectedDoctor.specialty}</p>
                )}
              </SheetHeader>
              
              <div className="space-y-4 pb-8">
                {/* Contact Info */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                  {selectedDoctor.phone && (
                    <a 
                      href={`tel:${selectedDoctor.phone}`}
                      className="flex items-center gap-3 text-foreground"
                    >
                      <Phone className="h-5 w-5 text-primary" />
                      <span>{selectedDoctor.phone}</span>
                    </a>
                  )}
                  {selectedDoctor.email && (
                    <a 
                      href={`mailto:${selectedDoctor.email}`}
                      className="flex items-center gap-3 text-foreground"
                    >
                      <Mail className="h-5 w-5 text-primary" />
                      <span>{selectedDoctor.email}</span>
                    </a>
                  )}
                  {selectedDoctor.clinicName && (
                    <div className="flex items-center gap-3">
                      <Building className="h-5 w-5 text-primary" />
                      <span>{selectedDoctor.clinicName}</span>
                    </div>
                  )}
                  {selectedDoctor.clinicAddress && (
                    <a 
                      href={selectedDoctor.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 text-foreground"
                    >
                      <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="flex-1">{selectedDoctor.clinicAddress}</span>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                  )}
                </div>

                {selectedDoctor.notes && (
                  <div className="bg-muted/50 rounded-xl p-4">
                    <p className="text-sm text-muted-foreground">{selectedDoctor.notes}</p>
                  </div>
                )}

                {/* Prescription Images */}
                {selectedDoctor.prescriptionImages && selectedDoctor.prescriptionImages.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">Prescriptions</p>
                    <div className="flex gap-2 flex-wrap">
                      {selectedDoctor.prescriptionImages.map((img, i) => (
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

                <Button
                  variant="destructive"
                  className="w-full rounded-full"
                  onClick={() => handleDeleteDoctor(selectedDoctor.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove Doctor
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
