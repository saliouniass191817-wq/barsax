import { useTranslation } from 'react-i18next'
import Section from './Section'
import Photo from './Photo'
import { IMAGES } from '../lib/images'

function RouteMap() {
  return (
    <svg viewBox="0 0 400 420" className="block h-auto w-full" role="img" aria-label="Carte simplifiée de la route Sénégal – îles Canaries">
      <rect width="400" height="420" fill="#06192a" />
      <path d="M400 0 L250 0 C240 40 270 70 262 110 C255 150 230 175 228 215 C226 255 212 285 196 318 C186 340 192 370 180 420 L400 420 Z" fill="#c9a76b" opacity=".9" />
      <g fill="#e8d3a8"><ellipse cx="128" cy="78" rx="14" ry="7" /><ellipse cx="160" cy="70" rx="10" ry="6" /><ellipse cx="95" cy="88" rx="11" ry="6" /><ellipse cx="192" cy="64" rx="9" ry="5" /></g>
      <path d="M200 328 C120 300 110 200 150 90" fill="none" stroke="#f5c400" strokeWidth="3" strokeDasharray="7 7" />
      <path d="M210 360 C80 330 70 200 128 92" fill="none" stroke="#f5c400" strokeWidth="2" strokeDasharray="4 8" opacity=".55" />
      {[[200, 328, 7], [232, 270, 5], [210, 360, 5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#0a8f4a" stroke="#fff" strokeWidth="2" />)}
      <circle cx="150" cy="90" r="7" fill="#e03a2f" stroke="#fff" strokeWidth="2" />
      <g fontFamily="Source Sans 3, sans-serif" fontSize="15" fontWeight="700" fill="#fff" paintOrder="stroke" stroke="#06192a" strokeWidth="4">
        <text x="214" y="333">Dakar</text><text x="244" y="274">Saint-Louis</text><text x="222" y="372">Mbour</text><text x="112" y="44">Îles Canaries</text>
        <text x="20" y="210" fontWeight="400" fontSize="14" fill="#a9c2d6">Océan Atlantique</text>
      </g>
      <g fontFamily="Source Sans 3, sans-serif" fontSize="14" fill="#3b2a10"><text x="300" y="150">Mauritanie</text><text x="290" y="400">Sénégal</text></g>
    </svg>
  )
}

export default function RouteSection() {
  const { t } = useTranslation()
  const steps = t('route.steps', { returnObjects: true })

  return (
    <Section id="route" title={t('route.title')} lead={t('route.lead')}>
      <div className="mt-12 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ol className="relative">
          <span className="absolute top-4 bottom-4 left-[15px] border-l-[3px] border-dashed border-ligne" aria-hidden="true" />
          {steps.map((s, i) => {
            const last = i === steps.length - 1
            return (
              <li key={s.title} className="group relative pb-8 pl-14 last:pb-0">
                <span className={`absolute top-0.5 left-0 grid size-8 place-items-center rounded-full border-4 bg-sable-2 text-sm font-bold transition group-hover:scale-110 ${last ? 'border-rouge text-rouge' : 'border-vert text-vert'}`}>{i + 1}</span>
                <h3 className="font-sans text-xl font-bold">{s.title}</h3>
                <p className="mt-1 text-soft">{s.text}</p>
              </li>
            )
          })}
        </ol>
        <div className="space-y-4">
          <figure className="overflow-hidden rounded-3xl bg-night shadow-xl shadow-night/20">
            <RouteMap />
            <figcaption className="px-5 pt-1 pb-4 text-sm text-white/60">{t('route.mapNote')}</figcaption>
          </figure>
          <Photo src={IMAGES.route} alt="" className="aspect-[16/9] w-full rounded-3xl object-cover text-soft" />
        </div>
      </div>
    </Section>
  )
}
