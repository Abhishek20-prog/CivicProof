import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en'
import hi from './locales/hi'

const resources = {
  en: {
    translation: en,
    ...en,
  },
  hi: {
    translation: hi,
    ...hi,
  },
} as const

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'translation',
  fallbackNS: 'translation',
  initImmediate: false,
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
