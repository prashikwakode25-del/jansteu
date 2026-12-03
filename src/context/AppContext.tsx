import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type Translations } from '../i18n/translations';
import type { Language } from '../types';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  darkMode: boolean;
  toggleDarkMode: () => void;
  mapsQuotaExceeded: boolean;
  triggerMapsQuotaExceeded: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('jansetu_lang');
    return saved === 'hi' || saved === 'mr' || saved === 'en' ? saved : 'en';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('jansetu_theme');
    return saved === 'dark';
  });

  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('jansetu_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('jansetu_lang', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const triggerMapsQuotaExceeded = () => setMapsQuotaExceeded(true);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        darkMode,
        toggleDarkMode,
        mapsQuotaExceeded,
        triggerMapsQuotaExceeded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
