import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LANGS } from '../i18n'
import Icon from './Icon'

export default function Navbar() {
  const { t } = useTranslation()
  const { lang } = useParams()
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname, hash])

  const switchLang = (l) => navigate(pathname.replace(/^\/(fr|wo)/, `/${l}`) + hash)

  const links = [
    ['route', `/${lang}#route`],
    ['stats', `/${lang}#chiffres`],
    ['risks', `/${lang}#risques`],
    ['audience', `/${lang}#jeunes`],
    ['voices', `/${lang}/temoignages`],
  ]

  const solid = scrolled || open || pathname.includes('temoignages')

  return (
    <header className={`fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${solid ? 'bg-night/95 shadow-lg shadow-black/20 backdrop-blur' : 'bg-transparent'}`}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:px-8" aria-label="Navigation principale">
        <Link to={`/${lang}`} className="mr-auto font-display text-2xl font-black tracking-tight">
          Barça <span className="text-jaune">ou</span> Barsakh
        </Link>

        <ul className="hidden items-center gap-6 lg:flex">
          {links.map(([k, to]) => (
            <li key={k}><Link to={to} className="py-2 font-semibold text-white/80 transition hover:text-white">{t(`nav.${k}`)}</Link></li>
          ))}
        </ul>

        <div className="flex rounded-full border border-white/30 p-1" role="group" aria-label="Langue / Làkk">
          {LANGS.map((l) => (
            <button key={l} type="button" onClick={() => switchLang(l)} aria-pressed={lang === l}
              className={`min-h-9 min-w-12 cursor-pointer rounded-full px-3 text-sm font-bold uppercase transition ${lang === l ? 'bg-jaune text-ink' : 'text-white hover:bg-white/10'}`}>
              {l}
            </button>
          ))}
        </div>

        <Link to={`/${lang}/temoignages#formulaire`}
          className="hidden rounded-full bg-white px-4 py-2 text-sm font-bold text-night transition hover:bg-jaune sm:inline-block">
          {t('nav.share')}
        </Link>

        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu-mobile"
          className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/10 lg:hidden"
          aria-label={open ? t('nav.close') : t('nav.menu')}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </nav>

      {open && (
        <div id="menu-mobile" className="border-t border-white/10 bg-night lg:hidden">
          <ul className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
            {links.map(([k, to]) => (
              <li key={k}>
                <Link to={to} className="flex items-center justify-between rounded-xl px-3 py-3.5 text-lg font-semibold hover:bg-white/5">
                  {t(`nav.${k}`)} <Icon name="arrow" className="size-5 opacity-50" />
                </Link>
              </li>
            ))}
            <li className="mt-3">
              <Link to={`/${lang}/temoignages#formulaire`} className="block rounded-xl bg-jaune px-4 py-3.5 text-center text-lg font-bold text-ink">
                {t('nav.share')}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
