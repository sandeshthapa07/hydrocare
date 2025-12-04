import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'ne';

interface Translations {
  [key: string]: {
    en: string;
    ne: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.home': { en: 'Home', ne: 'गृहपृष्ठ' },
  'nav.medications': { en: 'Medications', ne: 'औषधि' },
  'nav.hydration': { en: 'Hydration', ne: 'हाइड्रेशन' },
  'nav.profile': { en: 'Profile', ne: 'प्रोफाइल' },
  
  // Common
  'common.save': { en: 'Save', ne: 'सेभ गर्नुहोस्' },
  'common.cancel': { en: 'Cancel', ne: 'रद्द गर्नुहोस्' },
  'common.add': { en: 'Add', ne: 'थप्नुहोस्' },
  'common.delete': { en: 'Delete', ne: 'मेट्नुहोस्' },
  'common.edit': { en: 'Edit', ne: 'सम्पादन' },
  'common.search': { en: 'Search', ne: 'खोज्नुहोस्' },
  'common.today': { en: 'Today', ne: 'आज' },
  'common.settings': { en: 'Settings', ne: 'सेटिङ' },
  'common.back': { en: 'Back', ne: 'पछाडि' },
  'common.next': { en: 'Next', ne: 'अर्को' },
  'common.done': { en: 'Done', ne: 'सकियो' },
  'common.loading': { en: 'Loading...', ne: 'लोड हुँदैछ...' },
  
  // Dashboard
  'dashboard.greeting': { en: 'Good morning', ne: 'शुभ प्रभात' },
  'dashboard.greeting_afternoon': { en: 'Good afternoon', ne: 'शुभ दिउँसो' },
  'dashboard.greeting_evening': { en: 'Good evening', ne: 'शुभ साँझ' },
  'dashboard.todays_meds': { en: "Today's Medications", ne: 'आजको औषधि' },
  'dashboard.hydration': { en: 'Hydration', ne: 'पानी' },
  'dashboard.vitals': { en: 'Vitals', ne: 'भाइटल्स' },
  
  // Medications
  'meds.title': { en: 'Medications', ne: 'औषधिहरू' },
  'meds.add': { en: 'Add Medication', ne: 'औषधि थप्नुहोस्' },
  'meds.take': { en: 'Take', ne: 'लिनुहोस्' },
  'meds.skip': { en: 'Skip', ne: 'छोड्नुहोस्' },
  'meds.taken': { en: 'Taken', ne: 'लिइसकेको' },
  'meds.missed': { en: 'Missed', ne: 'छुटेको' },
  'meds.snooze': { en: 'Snooze', ne: 'स्नुज' },
  'meds.low_stock': { en: 'Low Stock', ne: 'कम स्टक' },
  'meds.refill': { en: 'Refill Soon', ne: 'चाँडै भर्नुहोस्' },
  'meds.dosage': { en: 'Dosage', ne: 'मात्रा' },
  'meds.frequency': { en: 'Frequency', ne: 'आवृत्ति' },
  'meds.side_effects': { en: 'Side Effects', ne: 'साइड इफेक्ट्स' },
  'meds.usually_late': { en: 'You usually take this late', ne: 'तपाईं प्रायः ढिलो लिनुहुन्छ' },
  'meds.lifestyle_warning': { en: 'Lifestyle Warning', ne: 'जीवनशैली चेतावनी' },
  
  // Hydration
  'hydration.title': { en: 'Hydration', ne: 'हाइड्रेशन' },
  'hydration.goal': { en: 'Daily Goal', ne: 'दैनिक लक्ष्य' },
  'hydration.logged': { en: 'Logged', ne: 'लग गरियो' },
  'hydration.reminder': { en: 'Reminder', ne: 'रिमाइन्डर' },
  'hydration.no_log_3h': { en: "You haven't logged water for 3 hours", ne: '३ घण्टादेखि पानी लग गर्नुभएको छैन' },
  'hydration.morning_boost': { en: 'Start your day with water!', ne: 'पानीले दिन सुरु गर्नुहोस्!' },
  'hydration.bedtime_reminder': { en: 'Drink water before bed', ne: 'सुत्नु अघि पानी पिउनुहोस्' },
  'hydration.streak': { en: 'Streak', ne: 'स्ट्रिक' },
  
  // Profile
  'profile.title': { en: 'Profile', ne: 'प्रोफाइल' },
  'profile.name': { en: 'Name', ne: 'नाम' },
  'profile.age': { en: 'Age', ne: 'उमेर' },
  'profile.weight': { en: 'Weight', ne: 'तौल' },
  'profile.height': { en: 'Height', ne: 'उचाइ' },
  'profile.allergies': { en: 'Allergies', ne: 'एलर्जी' },
  'profile.conditions': { en: 'Medical Conditions', ne: 'स्वास्थ्य अवस्था' },
  
  // Family
  'family.title': { en: 'Family Care', ne: 'परिवार हेरचाह' },
  'family.add_member': { en: 'Add Family Member', ne: 'परिवारको सदस्य थप्नुहोस्' },
  'family.self': { en: 'Myself', ne: 'म' },
  'family.spouse': { en: 'Spouse/Partner', ne: 'पति/पत्नी' },
  'family.child': { en: 'Child', ne: 'बच्चा' },
  'family.parent': { en: 'Parent', ne: 'अभिभावक' },
  'family.grandparent': { en: 'Grandparent', ne: 'बाजे/बज्यै' },
  'family.pet': { en: 'Pet', ne: 'पाल्तु जनावर' },
  'family.other': { en: 'Other', ne: 'अन्य' },
  
  // Emergency
  'emergency.title': { en: 'Emergency Info', ne: 'आपतकालीन जानकारी' },
  'emergency.card': { en: 'Emergency Card', ne: 'आपतकालीन कार्ड' },
  'emergency.blood_group': { en: 'Blood Group', ne: 'रक्त समूह' },
  'emergency.contacts': { en: 'Emergency Contacts', ne: 'आपतकालीन सम्पर्क' },
  'emergency.guidance': { en: 'Side-Effect Guidance', ne: 'साइड इफेक्ट मार्गदर्शन' },
  'emergency.seek_help': { en: 'Seek immediate medical attention', ne: 'तुरुन्त चिकित्सा सहायता लिनुहोस्' },
  
  // Vitals
  'vitals.title': { en: 'Vitals', ne: 'भाइटल्स' },
  'vitals.blood_pressure': { en: 'Blood Pressure', ne: 'रक्तचाप' },
  'vitals.blood_glucose': { en: 'Blood Glucose', ne: 'रक्त शर्करा' },
  'vitals.weight': { en: 'Weight', ne: 'तौल' },
  'vitals.temperature': { en: 'Temperature', ne: 'तापमान' },
  'vitals.oxygen': { en: 'Oxygen Saturation', ne: 'अक्सिजन' },
  'vitals.heart_rate': { en: 'Heart Rate', ne: 'मुटुको धड्कन' },
  
  // Appointments
  'appointments.title': { en: 'Appointments', ne: 'अपोइन्टमेन्ट' },
  'appointments.add': { en: 'Add Appointment', ne: 'अपोइन्टमेन्ट थप्नुहोस्' },
  'appointments.upcoming': { en: 'Upcoming', ne: 'आगामी' },
  
  // Wellness
  'wellness.title': { en: 'Wellness', ne: 'स्वास्थ्य' },
  'wellness.how_feeling': { en: 'How are you feeling today?', ne: 'आज कस्तो महसुस गर्दैहुनुहुन्छ?' },
  'wellness.mood': { en: 'Mood', ne: 'मुड' },
  'wellness.energy': { en: 'Energy', ne: 'ऊर्जा' },
  'wellness.sleep': { en: 'Sleep', ne: 'निद्रा' },
  
  // Settings
  'settings.title': { en: 'Settings', ne: 'सेटिङ' },
  'settings.language': { en: 'Language', ne: 'भाषा' },
  'settings.theme': { en: 'Theme', ne: 'थिम' },
  'settings.notifications': { en: 'Notifications', ne: 'सूचना' },
  'settings.dark_mode': { en: 'Dark Mode', ne: 'डार्क मोड' },
  'settings.export': { en: 'Export Data', ne: 'डाटा निर्यात' },
  
  // Period Tracker
  'period.title': { en: 'Period Tracker', ne: 'महिनावारी ट्र्याकर' },
  'period.log_period': { en: 'Log Period', ne: 'महिनावारी लग गर्नुहोस्' },
  'period.log_symptoms': { en: 'Log Symptoms', ne: 'लक्षण लग गर्नुहोस्' },
  'period.fertile_window': { en: 'Fertile Window', ne: 'प्रजनन अवधि' },
  'period.ovulation': { en: 'Ovulation', ne: 'डिम्ब स्राव' },
  'period.cycle_day': { en: 'Cycle Day', ne: 'चक्र दिन' },
  'period.period_phase': { en: 'Period Phase', ne: 'महिनावारी चरण' },
  'period.follicular': { en: 'Follicular', ne: 'फोलिकुलर' },
  'period.luteal': { en: 'Luteal', ne: 'ल्युटियल' },
  'period.cramps': { en: 'Cramps', ne: 'पेट दुख्ने' },
  'period.bloating': { en: 'Bloating', ne: 'पेट फुल्ने' },
  'period.headache': { en: 'Headache', ne: 'टाउको दुख्ने' },
  'period.mood_swings': { en: 'Mood Swings', ne: 'मुड परिवर्तन' },
  'period.fatigue': { en: 'Fatigue', ne: 'थकान' },
  'period.flow_light': { en: 'Light', ne: 'हल्का' },
  'period.flow_medium': { en: 'Medium', ne: 'मध्यम' },
  'period.flow_heavy': { en: 'Heavy', ne: 'भारी' },
  'period.next_period': { en: 'Next Period', ne: 'अर्को महिनावारी' },
  'period.avg_cycle': { en: 'Avg Cycle', ne: 'औसत चक्र' },
  'period.avg_period': { en: 'Avg Period', ne: 'औसत अवधि' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('hydromedi-language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('hydromedi-language', language);
  }, [language]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation[language] || translation.en;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
