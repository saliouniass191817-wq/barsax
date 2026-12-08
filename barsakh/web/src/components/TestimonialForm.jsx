import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase, AUDIO_BUCKET } from '../lib/supabase'
import Icon from './Icon'

const MAX_AUDIO = 10 * 1024 * 1024
const PROFILES = ['rescape', 'famille', 'revenu', 'autre']
const field = 'w-full rounded-xl border border-ligne bg-white px-4 py-3 text-base outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15'

export default function TestimonialForm() {
  const { t, i18n } = useTranslation()
  const [form, setForm] = useState({ prenom: '', ville: '', profil: 'rescape', langue: i18n.language, contenu: '', consentement: false, site: '' })
  const [audio, setAudio] = useState(null)
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.site) return // champ piège anti-robots
    if (!form.contenu.trim() && !audio) return setError(t('form.errRequired'))
    if (audio && audio.size > MAX_AUDIO) return setError(t('form.errAudio'))
    if (!form.consentement) return setError(t('form.errConsent'))

    setStatus('sending')
    try {
      let audio_path = null
      if (audio) {
        // Nom imposé par la règle Supabase : <uuid>.<1 à 10 lettres/chiffres>
        const rawExt = audio.name.includes('.') ? audio.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') : ''
        const ext = /^[a-z0-9]{1,10}$/.test(rawExt) ? rawExt : 'mp3'
        audio_path = `${crypto.randomUUID()}.${ext}`
        const { error: upErr } = await supabase.storage.from(AUDIO_BUCKET).upload(audio_path, audio, { contentType: audio.type })
        if (upErr) throw upErr
      }
      const { error: insErr } = await supabase.from('temoignages').insert({
        prenom: form.prenom.trim() || null,
        ville: form.ville.trim() || null,
        profil: form.profil,
        langue: form.langue,
        contenu: form.contenu.trim() || null,
        audio_path,
        consentement: true,
      })
      if (insErr) throw insErr
      setStatus('done')
    } catch (err) {
      console.error(err)
      setError(t('form.errSend'))
      setStatus('idle')
    }
  }

  if (status === 'done') {
    return (
      <div className="rounded-3xl bg-vert/10 p-8 text-center" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-vert text-white"><Icon name="check" className="size-7" strokeWidth={3} /></span>
        <p className="mt-4 text-lg font-semibold">{t('form.success')}</p>
      </div>
    )
  }

  const disabled = !supabase || status === 'sending'

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-3xl border border-ligne bg-sable-2 p-6 sm:p-8">
      {!supabase && <p className="rounded-xl bg-jaune/20 px-4 py-3 text-sm font-semibold">{t('form.notConfigured')}</p>}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="font-semibold">{t('form.name')}</span>
          <input id="f-prenom" className={field} value={form.prenom} onChange={set('prenom')} placeholder={t('form.namePh')} maxLength={60} />
        </label>
        <label className="grid gap-1.5">
          <span className="font-semibold">{t('form.city')}</span>
          <input id="f-ville" className={field} value={form.ville} onChange={set('ville')} maxLength={80} />
        </label>
      </div>

      <fieldset>
        <legend className="mb-2 font-semibold">{t('form.profile')}</legend>
        <div className="flex flex-wrap gap-2">
          {PROFILES.map((p) => (
            <label key={p} className={`cursor-pointer rounded-full border px-4 py-2.5 font-semibold transition has-focus-visible:ring-4 has-focus-visible:ring-jaune ${form.profil === p ? 'border-night bg-night text-white' : 'border-ligne bg-white hover:border-night/40'}`}>
              <input type="radio" name="profil" value={p} checked={form.profil === p} onChange={set('profil')} className="sr-only" />
              {t(`voices.profiles.${p}`)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-semibold">{t('form.language')}</legend>
        <div className="flex gap-2">
          {[['fr', 'Français'], ['wo', 'Wolof']].map(([v, l]) => (
            <label key={v} className={`cursor-pointer rounded-full border px-4 py-2.5 font-semibold transition has-focus-visible:ring-4 has-focus-visible:ring-jaune ${form.langue === v ? 'border-night bg-night text-white' : 'border-ligne bg-white hover:border-night/40'}`}>
              <input type="radio" name="langue" value={v} checked={form.langue === v} onChange={set('langue')} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="grid gap-1.5">
        <span className="font-semibold">{t('form.text')}</span>
        <textarea id="f-contenu" className={`${field} min-h-40 resize-y`} value={form.contenu} onChange={set('contenu')} placeholder={t('form.textPh')} maxLength={5000} />
        <span className="text-right text-sm text-soft">{form.contenu.length} / 5000</span>
      </label>

      <label className="grid gap-1.5">
        <span className="font-semibold">{t('form.audio')}</span>
        <input id="f-audio" type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files?.[0] ?? null)}
          className="block w-full cursor-pointer rounded-xl border border-dashed border-ligne bg-white p-3 text-base file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-night file:px-4 file:py-2 file:font-semibold file:text-white" />
        <span className="text-sm text-soft">{t('form.audioHelp')}</span>
      </label>

      {/* Champ invisible : seuls les robots le remplissent */}
      <input type="text" name="site" value={form.site} onChange={set('site')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <label className="flex cursor-pointer items-start gap-3">
        <input id="f-consent" type="checkbox" checked={form.consentement} onChange={set('consentement')} className="mt-1 size-5 shrink-0 accent-vert" />
        <span>{t('form.consent')}</span>
      </label>

      {error && <p className="rounded-xl bg-rouge/10 px-4 py-3 font-semibold text-rouge" role="alert">{error}</p>}

      <button type="submit" disabled={disabled}
        className="inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-night px-8 py-3.5 text-lg font-bold text-white transition hover:bg-night-2 disabled:cursor-not-allowed disabled:opacity-50 sm:justify-self-start">
        {status === 'sending' ? t('form.sending') : t('form.submit')}
      </button>
    </form>
  )
}
