import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Medication, MedicationLog, HydrationLog, HydrationGoal, VitalsLog, Appointment, FamilyMember, HealthInsight, Doctor, PeriodLog, PeriodSymptom, OvulationLog, CycleData, DailyFlow } from '@/types';
import { addDays, differenceInDays } from 'date-fns';

interface AppState {
  medications: Medication[];
  medicationLogs: MedicationLog[];
  hydrationLogs: HydrationLog[];
  hydrationGoal: HydrationGoal;
  vitalsLogs: VitalsLog[];
  appointments: Appointment[];
  familyMembers: FamilyMember[];
  healthInsights: HealthInsight[];
  doctors: Doctor[];
  todayHydration: number;
  userName: string;
  activeFamilyMemberId: string | null;
  weightUnit: 'kg' | 'lbs';
  // Period tracking
  periodLogs: PeriodLog[];
  periodSymptoms: PeriodSymptom[];
  ovulationLogs: OvulationLog[];
  cycleData: CycleData;
}

type Action =
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'UPDATE_MEDICATION'; payload: Medication }
  | { type: 'DELETE_MEDICATION'; payload: string }
  | { type: 'LOG_MEDICATION'; payload: MedicationLog }
  | { type: 'ADD_HYDRATION'; payload: HydrationLog }
  | { type: 'SET_HYDRATION_GOAL'; payload: HydrationGoal }
  | { type: 'ADD_VITALS'; payload: VitalsLog }
  | { type: 'ADD_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT'; payload: Appointment }
  | { type: 'DELETE_APPOINTMENT'; payload: string }
  | { type: 'ADD_FAMILY_MEMBER'; payload: FamilyMember }
  | { type: 'UPDATE_FAMILY_MEMBER'; payload: FamilyMember }
  | { type: 'DELETE_FAMILY_MEMBER'; payload: string }
  | { type: 'SET_ACTIVE_FAMILY_MEMBER'; payload: string | null }
  | { type: 'ADD_INSIGHT'; payload: HealthInsight }
  | { type: 'MARK_INSIGHT_READ'; payload: string }
  | { type: 'SET_USER_NAME'; payload: string }
  | { type: 'ADD_DOCTOR'; payload: Doctor }
  | { type: 'UPDATE_DOCTOR'; payload: Doctor }
  | { type: 'DELETE_DOCTOR'; payload: string }
  | { type: 'SET_WEIGHT_UNIT'; payload: 'kg' | 'lbs' }
  | { type: 'ADD_PERIOD_LOG'; payload: PeriodLog }
  | { type: 'END_PERIOD'; payload: { periodId: string; endDate: Date } }
  | { type: 'LOG_FLOW_INTENSITY'; payload: { periodId: string; date: Date; intensity: DailyFlow['intensity'] } }
  | { type: 'ADD_PERIOD_SYMPTOMS'; payload: PeriodSymptom[] }
  | { type: 'ADD_OVULATION_LOG'; payload: OvulationLog }
  | { type: 'UPDATE_CYCLE_DATA'; payload: Partial<CycleData> }
  | { type: 'LOAD_STATE'; payload: Partial<AppState> };

const initialCycleData: CycleData = {
  userId: 'default',
  averageCycleLength: 28,
  averagePeriodLength: 5,
  periodHistory: [],
  mode: 'tracking_only',
  reminders: {
    periodReminder: true,
    periodReminderDays: 2,
    fertileReminder: false,
    ovulationReminder: false,
  },
};

const initialState: AppState = {
  medications: [],
  medicationLogs: [],
  hydrationLogs: [],
  hydrationGoal: { userId: 'default', dailyGoalMl: 2500, isAutoCalculated: false },
  vitalsLogs: [],
  appointments: [],
  familyMembers: [],
  healthInsights: [],
  doctors: [],
  todayHydration: 0,
  userName: '',
  activeFamilyMemberId: null,
  weightUnit: 'kg',
  periodLogs: [],
  periodSymptoms: [],
  ovulationLogs: [],
  cycleData: initialCycleData,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_MEDICATION':
      return { ...state, medications: [...state.medications, action.payload] };
    case 'UPDATE_MEDICATION':
      return {
        ...state,
        medications: state.medications.map((m) =>
          m.id === action.payload.id ? action.payload : m
        ),
      };
    case 'DELETE_MEDICATION':
      return {
        ...state,
        medications: state.medications.filter((m) => m.id !== action.payload),
      };
    case 'LOG_MEDICATION':
      return { ...state, medicationLogs: [...state.medicationLogs, action.payload] };
    case 'ADD_HYDRATION':
      const newLogs = [...state.hydrationLogs, action.payload];
      const today = new Date().toDateString();
      const todayTotal = newLogs
        .filter((log) => new Date(log.loggedAt).toDateString() === today)
        .reduce((sum, log) => sum + log.amountMl, 0);
      return { ...state, hydrationLogs: newLogs, todayHydration: todayTotal };
    case 'SET_HYDRATION_GOAL':
      return { ...state, hydrationGoal: action.payload };
    case 'ADD_VITALS':
      return { ...state, vitalsLogs: [...state.vitalsLogs, action.payload] };
    case 'ADD_APPOINTMENT':
      return { ...state, appointments: [...state.appointments, action.payload] };
    case 'UPDATE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.map((a) =>
          a.id === action.payload.id ? action.payload : a
        ),
      };
    case 'DELETE_APPOINTMENT':
      return {
        ...state,
        appointments: state.appointments.filter((a) => a.id !== action.payload),
      };
    case 'ADD_FAMILY_MEMBER':
      return { ...state, familyMembers: [...state.familyMembers, action.payload] };
    case 'UPDATE_FAMILY_MEMBER':
      return {
        ...state,
        familyMembers: state.familyMembers.map((f) =>
          f.id === action.payload.id ? action.payload : f
        ),
      };
    case 'DELETE_FAMILY_MEMBER':
      return {
        ...state,
        familyMembers: state.familyMembers.filter((f) => f.id !== action.payload),
      };
    case 'SET_ACTIVE_FAMILY_MEMBER':
      return { ...state, activeFamilyMemberId: action.payload };
    case 'ADD_INSIGHT':
      return { ...state, healthInsights: [action.payload, ...state.healthInsights].slice(0, 50) };
    case 'MARK_INSIGHT_READ':
      return {
        ...state,
        healthInsights: state.healthInsights.map((i) =>
          i.id === action.payload ? { ...i, isRead: true } : i
        ),
      };
    case 'SET_USER_NAME':
      return { ...state, userName: action.payload };
    case 'ADD_DOCTOR':
      return { ...state, doctors: [...state.doctors, action.payload] };
    case 'UPDATE_DOCTOR':
      return {
        ...state,
        doctors: state.doctors.map((d) =>
          d.id === action.payload.id ? action.payload : d
        ),
      };
    case 'DELETE_DOCTOR':
      return {
        ...state,
        doctors: state.doctors.filter((d) => d.id !== action.payload),
      };
    case 'SET_WEIGHT_UNIT':
      return { ...state, weightUnit: action.payload };
    case 'ADD_PERIOD_LOG': {
      const newPeriodLogs = [...state.periodLogs, action.payload];
      const newCycleData = {
        ...state.cycleData,
        lastPeriodStart: action.payload.startDate,
        periodHistory: newPeriodLogs,
        predictedNextPeriod: addDays(new Date(action.payload.startDate), state.cycleData.averageCycleLength),
      };
      return { ...state, periodLogs: newPeriodLogs, cycleData: newCycleData };
    }
    case 'END_PERIOD': {
      const updatedPeriodLogs = state.periodLogs.map(log =>
        log.id === action.payload.periodId
          ? { ...log, endDate: action.payload.endDate }
          : log
      );
      // Calculate average period length
      const completedPeriods = updatedPeriodLogs.filter(log => log.endDate);
      let avgPeriodLength = state.cycleData.averagePeriodLength;
      if (completedPeriods.length > 0) {
        const lengths = completedPeriods.map(log =>
          differenceInDays(new Date(log.endDate!), new Date(log.startDate)) + 1
        );
        avgPeriodLength = Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length);
      }
      return {
        ...state,
        periodLogs: updatedPeriodLogs,
        cycleData: { ...state.cycleData, averagePeriodLength: avgPeriodLength },
      };
    }
    case 'LOG_FLOW_INTENSITY': {
      const updatedLogs = state.periodLogs.map(log =>
        log.id === action.payload.periodId
          ? {
              ...log,
              flowIntensity: [
                ...log.flowIntensity,
                { date: action.payload.date, intensity: action.payload.intensity },
              ],
            }
          : log
      );
      return { ...state, periodLogs: updatedLogs };
    }
    case 'ADD_PERIOD_SYMPTOMS':
      return { ...state, periodSymptoms: [...state.periodSymptoms, ...action.payload] };
    case 'ADD_OVULATION_LOG':
      return { ...state, ovulationLogs: [...state.ovulationLogs, action.payload] };
    case 'UPDATE_CYCLE_DATA':
      return { ...state, cycleData: { ...state.cycleData, ...action.payload } };
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('hydromedi-state');
    if (savedState) {
      try {
        const parsed = JSON.parse(savedState);
        // Calculate today's hydration
        const today = new Date().toDateString();
        const todayTotal = (parsed.hydrationLogs || [])
          .filter((log: HydrationLog) => new Date(log.loggedAt).toDateString() === today)
          .reduce((sum: number, log: HydrationLog) => sum + log.amountMl, 0);
        dispatch({ type: 'LOAD_STATE', payload: { ...parsed, todayHydration: todayTotal } });
      } catch (e) {
        console.error('Failed to load saved state:', e);
      }
    }
  }, []);

  // Save to localStorage on state change
  useEffect(() => {
    localStorage.setItem('hydromedi-state', JSON.stringify(state));
  }, [state]);

  // Generate AI insights periodically
  useEffect(() => {
    const generateInsights = () => {
      const insights: HealthInsight[] = [];
      
      // Hydration insight
      const hydrationProgress = state.todayHydration / state.hydrationGoal.dailyGoalMl;
      if (hydrationProgress < 0.3 && new Date().getHours() > 14) {
        insights.push({
          id: crypto.randomUUID(),
          type: 'warning',
          title: 'Stay Hydrated',
          description: "You're behind on your water goal today. Try to drink more water this afternoon.",
          category: 'hydration',
          priority: 'medium',
          createdAt: new Date(),
          isRead: false,
        });
      }
      
      // Medication adherence
      const activeMeds = state.medications.filter(m => m.isActive);
      const todayLogs = state.medicationLogs.filter(
        l => new Date(l.scheduledTime).toDateString() === new Date().toDateString() && l.status === 'taken'
      );
      if (activeMeds.length > 0 && todayLogs.length === activeMeds.length) {
        insights.push({
          id: crypto.randomUUID(),
          type: 'achievement',
          title: 'Great Job! 🎉',
          description: "You've taken all your medications today. Keep up the good work!",
          category: 'medication',
          priority: 'low',
          createdAt: new Date(),
          isRead: false,
        });
      }

      // Low stock warning
      const lowStockMeds = state.medications.filter(
        m => m.isActive && m.pillCount !== undefined && m.refillThreshold !== undefined && m.pillCount <= m.refillThreshold
      );
      if (lowStockMeds.length > 0) {
        insights.push({
          id: crypto.randomUUID(),
          type: 'warning',
          title: 'Low Medication Stock',
          description: `${lowStockMeds[0].name} is running low. Consider refilling soon.`,
          category: 'medication',
          priority: 'high',
          createdAt: new Date(),
          isRead: false,
        });
      }

      insights.forEach(insight => {
        const exists = state.healthInsights.some(
          i => i.title === insight.title && 
          new Date(i.createdAt).toDateString() === new Date().toDateString()
        );
        if (!exists) {
          dispatch({ type: 'ADD_INSIGHT', payload: insight });
        }
      });
    };

    const interval = setInterval(generateInsights, 60000); // Check every minute
    generateInsights(); // Initial check
    
    return () => clearInterval(interval);
  }, [state.todayHydration, state.hydrationGoal.dailyGoalMl, state.medications, state.medicationLogs, state.healthInsights]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
