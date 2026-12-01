import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import bg from './locales/bg.json';
import en from './locales/en.json';

// Запазеният език (по подразбиране български)
const getSavedLang = () => {
  try {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'bg';
  } catch {
    return 'bg';
  }
};

i18n.use(initReactI18next).init({
  resources: {
    bg: { translation: bg },
    en: { translation: en },
  },
  lng: getSavedLang(),
  fallbackLng: 'bg',
  interpolation: { escapeValue: false }, // React вече екранира текста
});

document.documentElement.lang = i18n.language;

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem('lang', lng);
  } catch {
    /* localStorage може да е недостъпен */
  }
});

export default i18n;