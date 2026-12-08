import { useState } from 'react'
import { useTranslation } from 'react-i18next'

/**
 * Affiche une image de public/images. Si le fichier n'existe pas encore :
 *  - en développement : un cadre indiquant le nom du fichier à ajouter
 *  - en production : le `fallback` fourni (ou rien)
 */
export default function Photo({ src, alt = '', className = '', fallback = null, onMissing, quiet = false }) {
  const [missing, setMissing] = useState(false)
  const { t } = useTranslation()

  if (missing) {
    if (!import.meta.env.DEV || quiet) return fallback
    return (
      <div className={`grid place-items-center rounded-2xl border-2 border-dashed border-current/30 bg-black/5 p-6 text-center ${className}`}>
        <div>
          <svg viewBox="0 0 24 24" className="mx-auto mb-2 size-8 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/></svg>
          <p className="text-sm font-semibold opacity-80">{t('photo.missing')}</p>
          <code className="mt-1 block text-xs break-all opacity-70">web/public{src}</code>
        </div>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => { setMissing(true); onMissing?.() }}
    />
  )
}
