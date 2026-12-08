import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Section from './Section'
import TestimonialCard from './TestimonialCard'
import Icon from './Icon'
import useTemoignages from '../hooks/useTemoignages'

export function VoicesList({ data, loading, error, configured }) {
  const { t } = useTranslation()
  if (!configured) return <p className="rounded-3xl border-2 border-dashed border-ligne p-8 text-soft">{t('voices.notConfigured')}</p>
  if (loading) return <p className="text-soft">{t('voices.loading')}</p>
  if (error) return <p className="text-rouge">{t('voices.error')}</p>
  if (!data.length) return <p className="rounded-3xl border-2 border-dashed border-ligne p-8 text-soft">{t('voices.empty')}</p>
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {data.map((item) => <TestimonialCard key={item.id} item={item} />)}
    </div>
  )
}

export default function VoicesPreview() {
  const { t } = useTranslation()
  const { lang } = useParams()
  const state = useTemoignages(3)
  return (
    <Section id="voix" title={t('voices.title')} lead={t('voices.lead')}>
      <div className="mt-10"><VoicesList {...state} /></div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={`/${lang}/temoignages#formulaire`} className="inline-flex items-center gap-2 rounded-full bg-night px-6 py-3.5 font-bold text-white transition hover:bg-night-2">
          {t('voices.cta')} <Icon name="arrow" className="size-5" />
        </Link>
        <Link to={`/${lang}/temoignages`} className="inline-flex items-center rounded-full border border-night/20 px-6 py-3.5 font-bold transition hover:bg-night/5">
          {t('voices.seeAll')}
        </Link>
      </div>
    </Section>
  )
}
