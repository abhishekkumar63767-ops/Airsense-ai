import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'hi';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: Translations = {
  appName: { en: 'AirSense AI', hi: 'एयरसेंस AI' },
  tagline: { en: 'Breathe Smarter. Live Healthier.', hi: 'स्मार्ट सांस लें। स्वस्थ जिएं।' },
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  citySearch: { en: 'City Comparison', hi: 'शहर तुलना' },
  map: { en: 'Pollution Map', hi: 'प्रदूषण नक्शा' },
  forecast: { en: 'Forecast & Activity', hi: 'पूर्वानुमान व गतिविधियाँ' },
  assistant: { en: 'AirSense Assistant', hi: 'एयरसेंस सहायक' },
  health: { en: 'Health Advisory', hi: 'स्वास्थ्य सलाह' },
  alerts: { en: 'Smart Alerts', hi: 'स्मार्ट अलर्ट' },
  about: { en: 'About Project', hi: 'परियोजना विवरण' },
  getStarted: { en: 'Launch Dashboard', hi: 'डैशबोर्ड खोलें' },
  liveAQI: { en: 'Real-Time Air Quality', hi: 'वास्तविक समय वायु गुणवत्ता' },
  dominantPollutant: { en: 'Dominant Pollutant', hi: 'प्रमुख प्रदूषक' },
  cleanAirScore: { en: 'Clean Air Score', hi: 'स्वच्छ वायु स्कोर' },
  cpcbStandard: { en: 'Indian CPCB Standard', hi: 'भारतीय CPCB मानक' },
  usEpaStandard: { en: 'US EPA Standard', hi: 'यूएस EPA मानक' },
  searchPlaceholder: { en: 'Search city (e.g. Bengaluru, Delhi, Mumbai)...', hi: 'शहर खोजें (जैसे बेंगलुरु, दिल्ली, मुंबई)...' },
  detectLocation: { en: 'Detect My Location', hi: 'मेरा स्थान पहचानें' },
  outdoorPlannerTitle: { en: 'Smart Outdoor Activity Planner', hi: 'स्मार्ट आउटडोर गतिविधि योजनाकार' },
  exportReport: { en: 'Export Report', hi: 'रिपोर्ट डाउनलोड करें' },
  sampleModeNotice: { en: 'Demonstration Mode: Using authentic cached environmental sample data.', hi: 'प्रदर्शन मोड: प्रामाणिक पर्यावरण डेटा का उपयोग।' },
  lastUpdated: { en: 'Last Updated', hi: 'अंतिम अपडेट' },
  safetyAdvice: { en: 'Actionable Safety Guidance', hi: 'सुरक्षा मार्गदर्शन' },
  switchLanguage: { en: 'हिंदी', hi: 'English' }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('airsense_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('airsense_lang', lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][language] || translations[key].en;
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};
