import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Section from './Section'
import Photo from './Photo'
import { GALERIE } from '../lib/images'

export default function Gallery() {
  const { t, i18n } = useTranslation()
  const [missing, setMissing] = useState(0)

  // En production, la section disparaît tant qu'aucune photo n'est ajoutée
  if (!import.meta.env.DEV && missing >= GALERIE.length) return null

  return (
    <Section id="images" title={t('gallery.title')} lead={t('gallery.lead')}>
      <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {GALERIE.map((g) => (
          <figure key={g.src} className="w-[78%] shrink-0 snap-start sm:w-auto">
            <Photo src={g.src} alt={g[i18n.language] || g.fr} onMissing={() => setMissing((m) => m + 1)}
              className="aspect-[4/5] w-full rounded-3xl object-cover text-soft" />
            <figcaption className="mt-2 text-sm text-soft">{g[i18n.language] || g.fr}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}
