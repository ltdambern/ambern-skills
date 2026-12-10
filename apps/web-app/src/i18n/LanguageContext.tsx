import { createContext, useContext, useState, type ReactNode } from 'react';
import { type Language, translations } from './translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

function translate(language: Language, key: string, vars?: Record<string, string | number>) {
  let text = translations[language][key as keyof typeof translations.en] ?? key;
  for (const [name, value] of Object.entries(vars ?? {})) {
    text = text.split('{' + name + '}').join(String(value));
  }
  return text;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key, vars) => translate('en', key, vars),
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    // Get from localStorage or browser language
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('language') as Language | null;
      if (saved && (saved === 'en' || saved === 'pt')) return saved;
      const browserLang = navigator.language.split('-')[0];
      return browserLang === 'pt' ? 'pt' : 'en';
    }
    return 'en';
  });

  const setLanguageWithStorage = (lang: Language) => {
    setLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', lang);
    }
  };

  const t = (key: string, vars?: Record<string, string | number>): string => {
    return translate(language, key, vars);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: setLanguageWithStorage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
