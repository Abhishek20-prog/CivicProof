import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en'
import hi from './locales/hi'

const STORAGE_KEY = 'civicproof_language'

const getInitialLanguage = (): string => {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'hi' || stored === 'en') return stored
  }
  if (typeof navigator !== 'undefined') {
    const nav = navigator.language?.toLowerCase() || ''
    if (nav.startsWith('hi')) return 'hi'
  }
  return 'en'
}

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
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  defaultNS: 'translation',
  fallbackNS: 'translation',
  initImmediate: false,
  interpolation: {
    escapeValue: false,
  },
})

i18n.on('languageChanged', (lng) => {
  if (typeof localStorage !== 'undefined') {
    const normalized = lng?.startsWith('hi') ? 'hi' : 'en'
    localStorage.setItem(STORAGE_KEY, normalized)
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng?.startsWith('hi') ? 'hi' : 'en'
  }
})

export default i18n
