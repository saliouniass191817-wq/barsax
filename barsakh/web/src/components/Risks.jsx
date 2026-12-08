import { useTranslation } from 'react-i18next'
import Section from './Section'
import Icon from './Icon'

const COLORS = {
  wave: 'bg-sky-100 text-sky-700',
  drop: 'bg-red-100 text-red-700',
  money: 'bg-amber-100 text-amber-700',
  bars: 'bg-violet-100 text-violet-700',
  mind: 'bg-emerald-100 text-emerald-700',
  family: 'bg-orange-100 text-orange-700',
}

export default function Risks() {
  const { t } = useTranslation()
  const items = t('risks.items', { returnObjects: true })
  const myths = t('risks.myths', { returnObjects: true })

  return (
    <Section id="risques" title={t('risks.title')}>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((r) => (
          <article key={r.title} className="rounded-3xl border border-ligne bg-sable-2 p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-night/10">
            <span className={`grid size-12 place-items-center rounded-2xl ${COLORS[r.icon]}`}><Icon name={r.icon} /></span>
            <h3 className="mt-4 text-2xl font-extrabold">{r.title}</h3>
            <p className="mt-2 text-soft">{r.text}</p>
          </article>
        ))}
      </div>

      <h3 className="mt-16 text-3xl font-extrabold">{t('risks.mythsTitle')}</h3>
      <div className="mt-6 grid gap-4">
        {myths.map((m) => (
          <div key={m.said} className="grid overflow-hidden rounded-3xl border border-ligne bg-sable-2 md:grid-cols-2">
            <div className="border-b border-ligne p-6 md:border-r md:border-b-0">
              <span className="text-sm font-bold text-rouge">✕ {t('risks.said')}</span>
              <p className="mt-1 text-lg">{m.said}</p>
            </div>
            <div className="bg-vert/5 p-6">
              <span className="inline-flex items-center gap-1 text-sm font-bold text-vert-fonce"><Icon name="check" className="size-4" strokeWidth={3} /> {t('risks.truth')}</span>
              <p className="mt-1 text-lg">{m.truth}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}
