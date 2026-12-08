import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import fr from './locales/fr.json'
import wo from './locales/wo.json'

export const LANGS = ['fr', 'wo']

i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr }, wo: { translation: wo } },
  lng: 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
})

export default i18n
