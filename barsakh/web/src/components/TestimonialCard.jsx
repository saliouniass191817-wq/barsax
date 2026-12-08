import { useTranslation } from 'react-i18next'
import Icon from './Icon'

export default function TestimonialCard({ item }) {
  const { t, i18n } = useTranslation()
  // Lien temporaire préparé par useTemoignages (bucket privé)
  const audioUrl = item.audioUrl
  const date = new Date(item.created_at).toLocaleDateString(i18n.language === 'wo' ? 'fr-SN' : 'fr-FR', { month: 'long', year: 'numeric' })

  return (
    <article className="flex flex-col rounded-3xl border border-ligne bg-sable-2 p-6 transition hover:shadow-xl hover:shadow-night/10">
      <Icon name="quote" className="size-8 text-jaune" />
      {item.contenu && <p className="mt-3 text-lg whitespace-pre-line">{item.contenu}</p>}
      {audioUrl && (
        <div className="mt-4">
          <span className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-soft"><Icon name="mic" className="size-4" /> Audio</span>
          <audio controls preload="none" src={audioUrl} className="w-full" />
        </div>
      )}
      <footer className="mt-auto flex flex-wrap items-center gap-2 pt-5 text-sm">
        <strong>{item.prenom || t('voices.anonymous')}</strong>
        {item.ville && <span className="text-soft">· {item.ville}</span>}
        <span className="rounded-full bg-night/5 px-2.5 py-0.5 font-semibold">{t(`voices.profiles.${item.profil}`)}</span>
        <span className="ml-auto text-soft">{date}</span>
      </footer>
    </article>
  )
}
