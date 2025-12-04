import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Phone, MapPin, ChevronDown, ChevronUp, Heart, Brain, Pill } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SideEffect {
  id: string;
  name: string;
  severity: 'mild' | 'moderate' | 'severe' | 'emergency';
  description: string;
  action: string;
  symptoms: string[];
}

const emergencySideEffects: SideEffect[] = [
  {
    id: 'allergic_reaction',
    name: 'Severe Allergic Reaction',
    severity: 'emergency',
    description: 'Anaphylaxis can be life-threatening',
    action: 'Call emergency services (112/911) immediately',
    symptoms: ['Difficulty breathing', 'Swelling of face/throat', 'Rapid heartbeat', 'Dizziness/fainting', 'Severe rash/hives'],
  },
  {
    id: 'chest_pain',
    name: 'Chest Pain / Heart Issues',
    severity: 'emergency',
    description: 'Could indicate serious cardiac events',
    action: 'Seek immediate emergency care',
    symptoms: ['Chest pain or pressure', 'Pain radiating to arm/jaw', 'Shortness of breath', 'Cold sweats', 'Nausea'],
  },
  {
    id: 'seizures',
    name: 'Seizures',
    severity: 'emergency',
    description: 'Some medications can lower seizure threshold',
    action: 'Call emergency services immediately',
    symptoms: ['Uncontrolled shaking', 'Loss of consciousness', 'Confusion', 'Staring spells'],
  },
  {
    id: 'severe_bleeding',
    name: 'Severe Bleeding',
    severity: 'emergency',
    description: 'Common with blood thinners',
    action: 'Apply pressure and seek emergency care',
    symptoms: ['Uncontrolled bleeding', 'Blood in stool/urine', 'Coughing blood', 'Severe bruising'],
  },
  {
    id: 'liver_issues',
    name: 'Liver Problems',
    severity: 'severe',
    description: 'Some medications can affect liver function',
    action: 'Contact your doctor immediately',
    symptoms: ['Yellowing of skin/eyes', 'Dark urine', 'Severe stomach pain', 'Extreme fatigue', 'Loss of appetite'],
  },
  {
    id: 'serotonin_syndrome',
    name: 'Serotonin Syndrome',
    severity: 'severe',
    description: 'Can occur with certain antidepressants',
    action: 'Seek urgent medical attention',
    symptoms: ['Agitation/restlessness', 'Rapid heartbeat', 'High fever', 'Muscle rigidity', 'Dilated pupils'],
  },
  {
    id: 'severe_dizziness',
    name: 'Severe Dizziness/Fainting',
    severity: 'moderate',
    description: 'May indicate blood pressure changes',
    action: 'Stop activity, sit/lie down, contact doctor',
    symptoms: ['Room spinning', 'Near-fainting', 'Unsteady gait', 'Blurred vision'],
  },
  {
    id: 'skin_reaction',
    name: 'Severe Skin Reaction',
    severity: 'severe',
    description: 'Stevens-Johnson syndrome is rare but serious',
    action: 'Stop medication and seek emergency care',
    symptoms: ['Painful skin rash', 'Blistering', 'Peeling skin', 'Mouth sores', 'Fever'],
  },
];

const severityConfig = {
  emergency: { bg: 'bg-destructive/10', border: 'border-destructive', text: 'text-destructive', label: '🚨 EMERGENCY' },
  severe: { bg: 'bg-orange-500/10', border: 'border-orange-500', text: 'text-orange-500', label: '⚠️ Severe' },
  moderate: { bg: 'bg-amber-500/10', border: 'border-amber-500', text: 'text-amber-500', label: '⚡ Moderate' },
  mild: { bg: 'bg-primary/10', border: 'border-primary', text: 'text-primary', label: 'ℹ️ Mild' },
};

export function SideEffectGuidance() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleEmergencyCall = () => {
    window.open('tel:112', '_self');
  };

  return (
    <div className="space-y-4">
      {/* Emergency Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-destructive rounded-2xl p-4 text-destructive-foreground"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded-xl bg-white/20">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold">Side-Effect Emergency Guide</h3>
            <p className="text-sm opacity-90">Know when to seek help</p>
          </div>
        </div>
        <Button
          onClick={handleEmergencyCall}
          className="w-full bg-white text-destructive hover:bg-white/90 rounded-xl"
        >
          <Phone className="h-4 w-4 mr-2" />
          Call Emergency (112)
        </Button>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => window.open('tel:112')}
          className="flex flex-col items-center gap-1 p-3 bg-destructive/10 rounded-xl"
        >
          <Phone className="h-5 w-5 text-destructive" />
          <span className="text-xs font-medium">Emergency</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => window.open('https://www.google.com/maps/search/hospital+near+me')}
          className="flex flex-col items-center gap-1 p-3 bg-primary/10 rounded-xl"
        >
          <MapPin className="h-5 w-5 text-primary" />
          <span className="text-xs font-medium">Hospitals</span>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => window.open('https://www.google.com/maps/search/pharmacy+near+me')}
          className="flex flex-col items-center gap-1 p-3 bg-secondary/10 rounded-xl"
        >
          <Pill className="h-5 w-5 text-secondary" />
          <span className="text-xs font-medium">Pharmacy</span>
        </motion.button>
      </div>

      {/* Side Effects List */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground px-1">
          Common Emergency Side Effects
        </h3>
        {emergencySideEffects.map((effect, index) => {
          const config = severityConfig[effect.severity];
          const isExpanded = expandedId === effect.id;

          return (
            <motion.div
              key={effect.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "rounded-xl border overflow-hidden",
                config.bg,
                config.border
              )}
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : effect.id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn("p-2 rounded-lg bg-background/50", config.text)}>
                      {effect.severity === 'emergency' ? (
                        <Heart className="h-4 w-4" />
                      ) : effect.severity === 'severe' ? (
                        <Brain className="h-4 w-4" />
                      ) : (
                        <AlertTriangle className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{effect.name}</p>
                      <p className={cn("text-xs", config.text)}>{config.label}</p>
                    </div>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-0 space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {effect.description}
                      </p>

                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">SYMPTOMS:</p>
                        <div className="flex flex-wrap gap-1">
                          {effect.symptoms.map((symptom) => (
                            <span
                              key={symptom}
                              className="text-xs px-2 py-1 bg-background/50 rounded-full text-foreground"
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className={cn("p-3 rounded-lg bg-background/50 border", config.border)}>
                        <p className="text-xs font-medium text-muted-foreground mb-1">WHAT TO DO:</p>
                        <p className={cn("text-sm font-semibold", config.text)}>
                          {effect.action}
                        </p>
                      </div>

                      {effect.severity === 'emergency' && (
                        <Button
                          onClick={handleEmergencyCall}
                          className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-xl"
                        >
                          <Phone className="h-4 w-4 mr-2" />
                          Call Emergency Now
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="p-4 bg-muted/50 rounded-xl">
        <p className="text-xs text-muted-foreground text-center">
          This guide is for informational purposes only and does not replace professional medical advice. 
          When in doubt, always contact emergency services or your healthcare provider.
        </p>
      </div>
    </div>
  );
}
