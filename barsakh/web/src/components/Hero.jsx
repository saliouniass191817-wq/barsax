import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PirogueScene from './PirogueScene'
import Photo from './Photo'
import Icon from './Icon'
import { IMAGES } from '../lib/images'

export default function Hero() {
  const { t } = useTranslation()
  const { lang } = useParams()
  const facts = t('hero.facts', { returnObjects: true })

  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-b from-abyss via-night to-night-2 text-white">
      {/* Photo de fond facultative (public/images/accueil.jpg) */}
      <Photo quiet src={IMAGES.hero} alt="" className="absolute inset-0 size-full object-cover opacity-25 mix-blend-luminosity" />
      <div className="absolute inset-0 bg-gradient-to-b from-abyss/80 via-night/40 to-night-2" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-4 pt-28 sm:px-6 sm:pt-36 lg:px-8">
        <h1 className="max-w-[11ch] text-6xl font-black sm:text-7xl lg:text-8xl">
          {t('hero.title1')} <span className="text-jaune">{t('hero.title2')}</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-white/80 sm:text-xl">{t('hero.lead')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#risques" className="inline-flex items-center gap-2 rounded-full bg-jaune px-6 py-3.5 font-bold text-ink shadow-lg shadow-jaune/20 transition hover:-translate-y-0.5 hover:shadow-xl">
            {t('hero.cta1')} <Icon name="arrow" className="size-5" />
          </a>
          <Link to={`/${lang}/temoignages`} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 font-bold transition hover:bg-white/10">
            {t('hero.cta2')}
          </Link>
        </div>
      </div>

      <PirogueScene className="relative -mt-4 block h-[260px] w-full sm:-mt-16 sm:h-[400px] lg:h-[460px]" />

      <div className="relative mx-auto grid max-w-6xl gap-6 px-4 pb-12 sm:grid-cols-3 sm:px-6 lg:px-8">
        {facts.map((f) => (
          <div key={f.value} className="border-l-4 border-jaune pl-4">
            <strong className="block font-display text-4xl font-black whitespace-nowrap sm:text-5xl">{f.value}</strong>
            <span className="text-white/70">{f.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
