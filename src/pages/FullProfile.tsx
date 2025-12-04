import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Save, Scale, Ruler, Calendar, Heart, AlertTriangle,
  Plus, Trash2, ChevronRight, Camera, Baby
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { PregnancyStatus } from '@/types';

interface UserProfile {
  name: string;
  age: number | null;
  gender: 'male' | 'female' | 'other' | '';
  weight: number | null;
  height: number | null;
  allergies: string[];
  conditions: string[];
  bloodGroup: string;
  pregnancyStatus: PregnancyStatus;
  avatar: string;
}

const pregnancyOptions: { value: PregnancyStatus; label: string }[] = [
  { value: 'not_applicable', label: 'Not Applicable' },
  { value: 'trying_to_conceive', label: 'Trying to Conceive' },
  { value: 'pregnant_first', label: 'Pregnant (1st Trimester)' },
  { value: 'pregnant_second', label: 'Pregnant (2nd Trimester)' },
  { value: 'pregnant_third', label: 'Pregnant (3rd Trimester)' },
  { value: 'breastfeeding', label: 'Breastfeeding' },
];

export default function FullProfile() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('user-profile');
    return saved ? JSON.parse(saved) : {
      name: state.userName || '',
      age: null,
      gender: '',
      weight: null,
      height: null,
      allergies: [],
      conditions: [],
      bloodGroup: '',
      pregnancyStatus: 'not_applicable',
      avatar: '',
    };
  });

  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');

  const saveProfile = (updated: UserProfile) => {
    setProfile(updated);
    localStorage.setItem('user-profile', JSON.stringify(updated));
    if (updated.name !== state.userName) {
      dispatch({ type: 'SET_USER_NAME', payload: updated.name });
    }
  };

  const handleSave = () => {
    saveProfile(profile);
    toast({ title: 'Profile saved', description: 'Your information has been updated' });
  };

  const handleAddAllergy = () => {
    if (!newAllergy.trim()) return;
    const updated = { ...profile, allergies: [...profile.allergies, newAllergy.trim()] };
    saveProfile(updated);
    setNewAllergy('');
  };

  const handleRemoveAllergy = (allergy: string) => {
    const updated = { ...profile, allergies: profile.allergies.filter(a => a !== allergy) };
    saveProfile(updated);
  };

  const handleAddCondition = () => {
    if (!newCondition.trim()) return;
    const updated = { ...profile, conditions: [...profile.conditions, newCondition.trim()] };
    saveProfile(updated);
    setNewCondition('');
  };

  const handleRemoveCondition = (condition: string) => {
    const updated = { ...profile, conditions: profile.conditions.filter(c => c !== condition) };
    saveProfile(updated);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const updated = { ...profile, avatar: reader.result as string };
      saveProfile(updated);
    };
    reader.readAsDataURL(file);
  };

  // Calculate BMI
  const calculateBMI = () => {
    if (!profile.weight || !profile.height) return null;
    const heightM = profile.height / 100;
    return (profile.weight / (heightM * heightM)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-yellow-500' };
    if (bmi < 25) return { label: 'Normal', color: 'text-secondary' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-orange-500' };
    return { label: 'Obese', color: 'text-destructive' };
  };

  const bmi = calculateBMI();
  const bmiCategory = bmi ? getBMICategory(parseFloat(bmi)) : null;

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const genders = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ];

  const showPregnancyStatus = profile.gender === 'female';

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">My Profile</h1>
          <Button
            onClick={handleSave}
            size="sm"
            className="gradient-primary shadow-button rounded-full"
          >
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
        </div>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Avatar & Name */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 bg-card rounded-2xl p-4 shadow-card"
        >
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-2xl text-primary-foreground cursor-pointer overflow-hidden relative group"
            >
              {profile.avatar ? (
                <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                profile.name ? profile.name.charAt(0).toUpperCase() : '👤'
              )}
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          <div className="flex-1">
            <Label className="text-xs text-muted-foreground">Full Name</Label>
            <Input
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              placeholder="Enter your name"
              className="rounded-xl mt-1"
            />
          </div>
        </motion.div>

        {/* Basic Info */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">Basic Information</h3>
          <div className="bg-card rounded-2xl p-4 shadow-card space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Age</Label>
                <Input
                  type="number"
                  value={profile.age || ''}
                  onChange={(e) => setProfile({ ...profile, age: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="Years"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Gender</Label>
                <select
                  value={profile.gender}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value as any })}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                >
                  <option value="">Select...</option>
                  {genders.map((g) => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Weight (kg)</Label>
                <Input
                  type="number"
                  value={profile.weight || ''}
                  onChange={(e) => setProfile({ ...profile, weight: e.target.value ? parseFloat(e.target.value) : null })}
                  placeholder="kg"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Height (cm)</Label>
                <Input
                  type="number"
                  value={profile.height || ''}
                  onChange={(e) => setProfile({ ...profile, height: e.target.value ? parseFloat(e.target.value) : null })}
                  placeholder="cm"
                  className="rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Blood Group</Label>
              <div className="flex gap-2 flex-wrap">
                {bloodGroups.map((bg) => (
                  <button
                    key={bg}
                    onClick={() => setProfile({ ...profile, bloodGroup: bg })}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                      profile.bloodGroup === bg
                        ? 'bg-destructive text-destructive-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {bg}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Pregnancy/Breastfeeding Status */}
        {showPregnancyStatus && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
              <Baby className="h-4 w-4" />
              Pregnancy / Breastfeeding Status
            </h3>
            <div className="bg-card rounded-2xl p-4 shadow-card">
              <div className="flex gap-2 flex-wrap">
                {pregnancyOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setProfile({ ...profile, pregnancyStatus: option.value })}
                    className={cn(
                      'px-3 py-2 rounded-xl text-sm font-medium transition-all',
                      profile.pregnancyStatus === option.value
                        ? 'bg-pink-500 text-white'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {profile.pregnancyStatus !== 'not_applicable' && (
                <p className="text-xs text-muted-foreground mt-3">
                  This information helps us show medication safety warnings relevant to your status.
                </p>
              )}
            </div>
          </motion.section>
        )}

        {/* BMI Card */}
        {bmi && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-4 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Scale className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Body Mass Index</p>
                  <p className="text-2xl font-bold text-foreground">{bmi}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={cn('text-lg font-semibold', bmiCategory?.color)}>
                  {bmiCategory?.label}
                </span>
                <p className="text-xs text-muted-foreground">kg/m²</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Allergies */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Allergies
          </h3>
          <div className="bg-card rounded-2xl p-4 shadow-card">
            <div className="flex gap-2 flex-wrap mb-3">
              {profile.allergies.map((allergy) => (
                <span
                  key={allergy}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-destructive/10 text-destructive rounded-full text-sm"
                >
                  {allergy}
                  <button onClick={() => handleRemoveAllergy(allergy)}>
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {profile.allergies.length === 0 && (
                <p className="text-sm text-muted-foreground">No allergies added</p>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add allergy..."
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddAllergy()}
                className="rounded-xl"
              />
              <Button onClick={handleAddAllergy} size="icon" className="rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.section>

        {/* Medical Conditions */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1 flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Medical Conditions
          </h3>
          <div className="bg-card rounded-2xl p-4 shadow-card">
            <div className="flex gap-2 flex-wrap mb-3">
              {profile.conditions.map((condition) => (
                <span
                  key={condition}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm"
                >
                  {condition}
                  <button onClick={() => handleRemoveCondition(condition)}>
                    <Trash2 className="h-3 w-3" />
                  </button>
                </span>
              ))}
              {profile.conditions.length === 0 && (
                <p className="text-sm text-muted-foreground">No conditions added</p>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add condition..."
                value={newCondition}
                onChange={(e) => setNewCondition(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCondition()}
                className="rounded-xl"
              />
              <Button onClick={handleAddCondition} size="icon" className="rounded-xl">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.section>

        {/* Health Goals Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-4 border border-primary/20"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-primary/20">
              <Heart className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">Health Goals</h4>
              <p className="text-sm text-muted-foreground">
                Connect to Lovable Cloud to set personalized health goals and get AI-powered recommendations.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </PageContainer>
  );
}
