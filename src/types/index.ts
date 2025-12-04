// User & Profile Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
}

export interface UserProfile {
  userId: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  weight?: number; // kg
  height?: number; // cm
  allergies: string[];
  conditions: string[];
  emergencyContacts: EmergencyContact[];
  language: 'en' | 'ne';
  theme: 'light' | 'dark' | 'system';
  pregnancyStatus?: PregnancyStatus;
  avatar?: string;
}

export type PregnancyStatus = 'not_applicable' | 'pregnant_first' | 'pregnant_second' | 'pregnant_third' | 'breastfeeding' | 'trying_to_conceive';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

// Family Profile Types
export interface FamilyMember {
  id: string;
  name: string;
  relationship: 'self' | 'spouse' | 'child' | 'parent' | 'grandparent' | 'pet' | 'other';
  age?: number;
  avatar?: string;
  color: string;
  isActive: boolean;
  petType?: 'dog' | 'cat' | 'bird' | 'other';
  createdAt: Date;
}

// Medication Types
export interface Medication {
  id: string;
  userId: string;
  familyMemberId?: string;
  name: string;
  genericName?: string;
  dosage: string;
  unit: string;
  form: MedicationForm;
  purpose?: string;
  instructions?: string;
  sideEffects?: string[];
  foodInteractions?: string[];
  lifestyleInteractions?: ('alcohol' | 'caffeine' | 'smoking')[];
  pregnancySafety?: string;
  schedule: MedicationSchedule;
  pillCount?: number;
  refillThreshold?: number;
  startDate: Date;
  endDate?: Date;
  courseDuration?: number; // days
  isActive: boolean;
  color: string;
  icon: string;
  createdAt: Date;
}

export type MedicationForm = 'tablet' | 'capsule' | 'liquid' | 'injection' | 'cream' | 'drops' | 'inhaler' | 'patch' | 'other';

export interface MedicationSchedule {
  type: 'fixed' | 'interval' | 'weekdays' | 'alternate' | 'weekly' | 'as_needed';
  times?: string[]; // HH:mm format
  intervalHours?: number;
  weekdays?: number[]; // 0-6, Sunday-Saturday
  weeklyDay?: number; // 0-6 for weekly dosing
  withMeal?: 'before' | 'after' | 'with' | 'none';
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  scheduledTime: Date;
  takenTime?: Date;
  status: 'pending' | 'taken' | 'missed' | 'skipped' | 'snoozed';
  notes?: string;
}

// Hydration Types
export interface HydrationGoal {
  userId: string;
  dailyGoalMl: number;
  isAutoCalculated: boolean;
}

export interface HydrationLog {
  id: string;
  userId: string;
  amountMl: number;
  drinkType: DrinkType;
  loggedAt: Date;
}

export type DrinkType = 'water' | 'tea' | 'coffee' | 'juice' | 'milk' | 'smoothie' | 'sports_drink' | 'other';

// Vitals Types
export interface VitalsLog {
  id: string;
  userId: string;
  type: VitalsType;
  value: number;
  secondaryValue?: number; // For BP: diastolic
  unit: string;
  loggedAt: Date;
  notes?: string;
  metadata?: VitalsMetadata;
}

export interface VitalsMetadata {
  glucoseType?: 'fasting' | 'post_meal';
  weightUnit?: 'kg' | 'lbs';
}

export type VitalsType = 'blood_pressure' | 'blood_glucose' | 'weight' | 'temperature' | 'oxygen_saturation' | 'heart_rate';

// Doctor Types
export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialty?: string;
  phone?: string;
  email?: string;
  clinicName?: string;
  clinicAddress?: string;
  mapsUrl?: string;
  prescriptionImages?: string[]; // base64 images
  notes?: string;
  createdAt: Date;
}

// Appointment Types
export interface Appointment {
  id: string;
  userId: string;
  familyMemberId?: string;
  doctorId?: string;
  title: string;
  doctorName: string;
  specialty?: string;
  location?: string;
  dateTime: Date;
  duration?: number; // minutes
  notes?: string;
  reminderMinutes: number[];
  isCompleted: boolean;
  repeat?: AppointmentRepeat;
  prescriptionImages?: string[];
  createdAt: Date;
}

export interface AppointmentRepeat {
  type: 'none' | 'daily' | 'weekly' | 'monthly';
  endDate?: Date;
}

// AI Insights Types
export interface HealthInsight {
  id: string;
  type: 'tip' | 'warning' | 'achievement' | 'pattern';
  title: string;
  description: string;
  category: 'medication' | 'hydration' | 'vitals' | 'general';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  isRead: boolean;
}

// Dashboard Types
export interface DailyStats {
  date: Date;
  medicationAdherence: number;
  hydrationProgress: number;
  vitalsLogged: number;
}

// Notification Types
export interface AppNotification {
  id: string;
  type: 'medication' | 'hydration' | 'vitals' | 'appointment' | 'refill' | 'system';
  title: string;
  body: string;
  scheduledAt: Date;
  isRead: boolean;
  data?: Record<string, unknown>;
}

// Period & Cycle Types
export interface PeriodLog {
  id: string;
  userId: string;
  startDate: Date;
  endDate?: Date;
  flowIntensity: DailyFlow[];
  symptoms: PeriodSymptom[];
  notes?: string;
}

export interface DailyFlow {
  date: Date;
  intensity: FlowIntensity;
}

export type FlowIntensity = 'spotting' | 'light' | 'medium' | 'heavy' | 'very_heavy';

export interface PeriodSymptom {
  id: string;
  date: Date;
  type: PeriodSymptomType;
  severity: 1 | 2 | 3;
}

export type PeriodSymptomType = 
  | 'cramps' | 'bloating' | 'headache' | 'backache' 
  | 'breast_tenderness' | 'mood_swings' | 'fatigue' 
  | 'acne' | 'nausea' | 'cravings' | 'insomnia';

export type CycleMode = 'tracking_only' | 'trying_to_conceive' | 'other';

export interface CycleReminders {
  periodReminder: boolean;
  periodReminderDays: number; // days before
  fertileReminder: boolean;
  ovulationReminder: boolean;
}

export interface CycleData {
  userId: string;
  averageCycleLength: number;
  averagePeriodLength: number;
  lastPeriodStart?: Date;
  periodHistory: PeriodLog[];
  fertileWindowStart?: Date;
  fertileWindowEnd?: Date;
  predictedOvulationDate?: Date;
  predictedNextPeriod?: Date;
  mode: CycleMode;
  reminders: CycleReminders;
}

export interface OvulationLog {
  id: string;
  date: Date;
  basalBodyTemp?: number;
  cervicalMucus?: CervicalMucusType;
  ovulationTestResult?: 'positive' | 'negative';
  notes?: string;
}

export type CervicalMucusType = 'dry' | 'sticky' | 'creamy' | 'watery' | 'egg_white';
