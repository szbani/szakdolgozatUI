import i18n from "i18next";
import {initReactI18next} from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        debug: true,
        interpolation: {
            escapeValue: false, // React already does escaping
        },
        supportedLngs: ['en', 'hu'],
        react: {
            useSuspense: false, // Disable suspense for better compatibility with React Router
        },
        ns: ['common', 'auth', 'dashboard', 'clientLayout', 'scheduleModal', 'clients', 'client', 'accounts'], // Add your namespaces here
        defaultNS: 'common', // Set the default namespace
    });

export default i18n;