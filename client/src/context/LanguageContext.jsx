// context/LanguageContext.jsx - Global language state: English, Hindi, Marathi
import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext(null);

export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'Hindi',   nativeLabel: 'हिंदी',   flag: '🇮🇳' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी',   flag: '🟠' },
];

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(
    localStorage.getItem('aashray_lang') || 'en'
  );

  const changeLang = (code) => {
    setLang(code);
    localStorage.setItem('aashray_lang', code);
  };

  return (
    <LanguageContext.Provider value={{ lang, changeLang }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
};
