import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Users, Heart, ChevronRight, Check, Edit2, Trash2, 
  User, Baby, PersonStanding 
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { FamilyMember } from '@/types';
import { cn } from '@/lib/utils';

const relationships = [
  { value: 'self', label: 'Myself', icon: User },
  { value: 'spouse', label: 'Spouse/Partner', icon: Heart },
  { value: 'child', label: 'Child', icon: Baby },
  { value: 'parent', label: 'Parent', icon: PersonStanding },
  { value: 'grandparent', label: 'Grandparent', icon: PersonStanding },
  { value: 'pet', label: 'Pet', icon: Heart },
  { value: 'other', label: 'Other', icon: Users },
];

const petTypes = [
  { value: 'dog', label: 'Dog', emoji: '🐕' },
  { value: 'cat', label: 'Cat', emoji: '🐱' },
  { value: 'bird', label: 'Bird', emoji: '🐦' },
  { value: 'other', label: 'Other', emoji: '🐾' },
];

const memberColors = [
  '#3ABEFF', '#2EC4B6', '#FF6B6B', '#FFE66D', '#95E1D3', 
  '#A8E6CF', '#DDA0DD', '#F0E68C', '#FF8E8E', '#87CEEB'
];

const avatarEmojis = ['👤', '👨', '👩', '👴', '👵', '👦', '👧', '🧑', '👨‍⚕️', '👩‍⚕️'];
const petAvatarEmojis = ['🐕', '🐱', '🐦', '🐰', '🐹', '🐠', '🦜', '🐢', '🦎', '🐾'];

export default function Family() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState<FamilyMember['relationship']>('other');
  const [age, setAge] = useState('');
  const [color, setColor] = useState(memberColors[0]);
  const [avatar, setAvatar] = useState(avatarEmojis[0]);
  const [petType, setPetType] = useState<'dog' | 'cat' | 'bird' | 'other'>('dog');

  const resetForm = () => {
    setName('');
    setRelationship('other');
    setAge('');
    setColor(memberColors[Math.floor(Math.random() * memberColors.length)]);
    setAvatar(avatarEmojis[0]);
    setPetType('dog');
    setEditingMember(null);
  };

  const handleOpenEdit = (member: FamilyMember) => {
    setEditingMember(member);
    setName(member.name);
    setRelationship(member.relationship);
    setAge(member.age?.toString() || '');
    setColor(member.color);
    setAvatar(member.avatar || (member.relationship === 'pet' ? petAvatarEmojis[0] : avatarEmojis[0]));
    setPetType(member.petType || 'dog');
    setShowAddSheet(true);
  };

  const handleSave = () => {
    if (!name.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name',
        variant: 'destructive',
      });
      return;
    }

    const memberData: FamilyMember = {
      id: editingMember?.id || crypto.randomUUID(),
      name: name.trim(),
      relationship,
      age: age ? parseInt(age) : undefined,
      avatar,
      color,
      isActive: true,
      petType: relationship === 'pet' ? petType : undefined,
      createdAt: editingMember?.createdAt || new Date(),
    };

    if (editingMember) {
      dispatch({ type: 'UPDATE_FAMILY_MEMBER', payload: memberData });
      toast({ title: 'Profile updated' });
    } else {
      dispatch({ type: 'ADD_FAMILY_MEMBER', payload: memberData });
      toast({ title: 'Family member added', description: `${name} has been added` });
    }

    resetForm();
    setShowAddSheet(false);
  };

  const handleDelete = (id: string) => {
    dispatch({ type: 'DELETE_FAMILY_MEMBER', payload: id });
    toast({ title: 'Family member removed' });
  };

  const handleSetActive = (id: string | null) => {
    dispatch({ type: 'SET_ACTIVE_FAMILY_MEMBER', payload: id });
    const member = state.familyMembers.find(m => m.id === id);
    toast({ 
      title: id ? `Switched to ${member?.name}` : 'Switched to personal profile' 
    });
  };

  // Get medication count for family member
  const getMedCount = (memberId: string) => {
    return state.medications.filter(m => m.familyMemberId === memberId && m.isActive).length;
  };

  return (
    <PageContainer
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-foreground">Family Care</h1>
          <Button
            onClick={() => {
              resetForm();
              setShowAddSheet(true);
            }}
            size="sm"
            className="gradient-primary shadow-button rounded-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add
          </Button>
        </div>
      }
    >
      <div className="space-y-6 mt-4">
        {/* Current Profile Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-primary rounded-2xl p-4 text-primary-foreground"
        >
          <p className="text-sm opacity-80 mb-1">Currently managing</p>
          <h2 className="text-xl font-bold">
            {state.activeFamilyMemberId 
              ? state.familyMembers.find(m => m.id === state.activeFamilyMemberId)?.name 
              : state.userName || 'Personal Profile'}
          </h2>
          {state.activeFamilyMemberId && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 bg-white/20 hover:bg-white/30 text-white rounded-full"
              onClick={() => handleSetActive(null)}
            >
              Switch to Personal
            </Button>
          )}
        </motion.div>

        {/* Family Members */}
        <section>
          <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">
            Family Members ({state.familyMembers.length})
          </h2>

          {state.familyMembers.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center bg-card rounded-2xl shadow-card"
            >
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-1">No family members yet</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-xs">
                Add family members to manage their medications and health
              </p>
              <Button
                onClick={() => {
                  resetForm();
                  setShowAddSheet(true);
                }}
                className="gradient-primary shadow-button rounded-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Family Member
              </Button>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-3">
                {state.familyMembers.map((member, index) => {
                  const isActive = state.activeFamilyMemberId === member.id;
                  const RelIcon = relationships.find(r => r.value === member.relationship)?.icon || User;
                  
                  return (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        'bg-card rounded-2xl p-4 shadow-card transition-all border-2',
                        isActive ? 'border-primary shadow-soft' : 'border-transparent'
                      )}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                          style={{ backgroundColor: `${member.color}20` }}
                        >
                          {member.avatar || '👤'}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">{member.name}</h3>
                            {isActive && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {relationships.find(r => r.value === member.relationship)?.label}
                            {member.age && ` • ${member.age} years`}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {getMedCount(member.id)} medications
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleOpenEdit(member)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          {!isActive && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-primary"
                              onClick={() => handleSetActive(member.id)}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </section>

        {/* Caregiver Tips */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-secondary/10 rounded-2xl p-4 border border-secondary/20"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-secondary/20">
              <Heart className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-1">Caregiver Mode</h4>
              <p className="text-sm text-muted-foreground">
                Switch between profiles to manage medications, vitals, and health for each family member separately.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Add/Edit Sheet */}
      <Sheet open={showAddSheet} onOpenChange={(open) => {
        if (!open) resetForm();
        setShowAddSheet(open);
      }}>
        <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh] overflow-y-auto">
          <SheetHeader className="text-left pb-4">
            <SheetTitle className="text-xl">
              {editingMember ? 'Edit Profile' : 'Add Family Member'}
            </SheetTitle>
          </SheetHeader>
          
          <div className="space-y-4 pb-8">
            {/* Avatar Selection */}
            <div className="space-y-2">
              <Label>Avatar</Label>
              <div className="flex gap-2 flex-wrap">
                {(relationship === 'pet' ? petAvatarEmojis : avatarEmojis).map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setAvatar(emoji)}
                    className={cn(
                      'w-12 h-12 rounded-xl text-2xl transition-all',
                      avatar === emoji 
                        ? 'ring-2 ring-primary bg-primary/10 scale-110' 
                        : 'bg-muted hover:bg-muted/80'
                    )}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Name *</Label>
              <Input
                placeholder="Enter name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Relationship</Label>
                <select
                  value={relationship}
                  onChange={(e) => {
                    const val = e.target.value as FamilyMember['relationship'];
                    setRelationship(val);
                    if (val === 'pet') {
                      setAvatar(petAvatarEmojis[0]);
                    } else {
                      setAvatar(avatarEmojis[0]);
                    }
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm"
                >
                  {relationships.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>{relationship === 'pet' ? 'Age (years)' : 'Age'}</Label>
                <Input
                  type="number"
                  placeholder={relationship === 'pet' ? 'Pet age' : 'Age'}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Pet Type Selection */}
            {relationship === 'pet' && (
              <div className="space-y-2">
                <Label>Pet Type</Label>
                <div className="flex gap-2 flex-wrap">
                  {petTypes.map((pt) => (
                    <button
                      key={pt.value}
                      onClick={() => setPetType(pt.value as 'dog' | 'cat' | 'bird' | 'other')}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all',
                        petType === pt.value
                          ? 'ring-2 ring-primary bg-primary/10'
                          : 'bg-muted hover:bg-muted/80'
                      )}
                    >
                      <span>{pt.emoji}</span>
                      <span>{pt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Color Selection */}
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {memberColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      'w-8 h-8 rounded-full transition-all',
                      color === c ? 'ring-2 ring-offset-2 ring-primary scale-110' : ''
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {editingMember && (
                <Button
                  variant="outline"
                  className="flex-1 rounded-full text-destructive border-destructive/30"
                  onClick={() => {
                    handleDelete(editingMember.id);
                    resetForm();
                    setShowAddSheet(false);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </Button>
              )}
              <Button
                onClick={handleSave}
                className={cn(
                  'gradient-primary shadow-button rounded-full h-12 text-base font-semibold',
                  editingMember ? 'flex-1' : 'w-full'
                )}
              >
                <Users className="h-5 w-5 mr-2" />
                {editingMember ? 'Save Changes' : 'Add Member'}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}
