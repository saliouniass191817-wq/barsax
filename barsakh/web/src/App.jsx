import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LANGS } from './i18n'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Temoignages from './pages/Temoignages'
import Admin from './pages/Admin'

function preferredLang() {
  try {
    const saved = localStorage.getItem('lang')
    if (LANGS.includes(saved)) return saved
  } catch { /* stockage indisponible */ }
  return 'fr'
}

// Synchronise la langue avec l'URL (/fr/... ou /wo/...)
function LangLayout() {
  const { lang } = useParams()
  const { i18n } = useTranslation()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!LANGS.includes(lang)) return
    i18n.changeLanguage(lang)
    document.documentElement.lang = lang
    try { localStorage.setItem('lang', lang) } catch { /* ignore */ }
  }, [lang, i18n])

  // Remonte en haut à chaque changement de page (sauf ancre #section)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  if (!LANGS.includes(lang)) return <Navigate to={`/${preferredLang()}`} replace />

  return (
    <>
      <Navbar />
      <main><Outlet /></main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${preferredLang()}`} replace />} />
      <Route path="/:lang" element={<LangLayout />}>
        <Route index element={<Home />} />
        <Route path="temoignages" element={<Temoignages />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  )
}
