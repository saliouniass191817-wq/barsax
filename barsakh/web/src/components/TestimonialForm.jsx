import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../lib/supabase'
import Icon from './Icon'

const MAX_AUDIO = 10 * 1024 * 1024
const PROFILES = ['rescape', 'famille', 'revenu', 'autre']
const field = 'w-full rounded-xl border border-ligne bg-white px-4 py-3 text-base outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15'

function createWithdrawalCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export default function TestimonialForm() {
  const { t, i18n } = useTranslation()
  const [form, setForm] = useState({ profil: 'rescape', langue: i18n.language, contenu: '', consentement: false })
  const [audio, setAudio] = useState(null)
  const [recording, setRecording] = useState(false)
  const [audioPreview, setAudioPreview] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [withdrawalCode, setWithdrawalCode] = useState('')
  const [withdrawalInput, setWithdrawalInput] = useState('')
  const [withdrawalStatus, setWithdrawalStatus] = useState('idle')
  const [withdrawalError, setWithdrawalError] = useState('')
  const recorderRef = useRef(null)
  const streamRef = useRef(null)
  const recordingChunksRef = useRef([])

  useEffect(() => {
    if (!audio) {
      setAudioPreview('')
      return undefined
    }
    const previewUrl = URL.createObjectURL(audio)
    setAudioPreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [audio])

  useEffect(() => () => {
    recorderRef.current?.stop()
    streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value })

  async function startRecording() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError(t('form.errRecorderUnsupported'))
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4']
        .find((type) => MediaRecorder.isTypeSupported(type))
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
      recordingChunksRef.current = []
      let recordingTooLarge = false
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0 && !recordingTooLarge) {
          recordingChunksRef.current.push(event.data)
          const totalSize = recordingChunksRef.current.reduce((size, chunk) => size + chunk.size, 0)
          if (totalSize > MAX_AUDIO) {
            recordingTooLarge = true
            recorder.stop()
          }
        }
      }
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null
        recorderRef.current = null
        setRecording(false)
        if (recordingTooLarge) {
          recordingChunksRef.current = []
          setError(t('form.errAudio'))
          return
        }
        const blob = new Blob(recordingChunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        if (!blob.size) return
        const extension = blob.type.includes('ogg') ? 'ogg' : blob.type.includes('mp4') ? 'mp4' : 'webm'
        setAudio(new File([blob], `temoignage.${extension}`, { type: blob.type }))
      }
      recorderRef.current = recorder
      recorder.start(1000)
      setRecording(true)
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = null
      setError(t('form.errRecorderPermission'))
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    if (recording) return setError(t('form.stopBeforeSubmit'))
    if (!form.contenu.trim() && !audio) return setError(t('form.errRequired'))
    if (audio && (audio.size > MAX_AUDIO || !audio.type.startsWith('audio/'))) return setError(t('form.errAudio'))
    if (!form.consentement) return setError(t('form.errConsent'))

    setStatus('sending')
    const code = createWithdrawalCode()
    const body = new FormData()
    body.set('action', 'submit')
    body.set('profil', form.profil)
    body.set('langue', form.langue)
    body.set('contenu', form.contenu.trim())
    body.set('consentement', 'true')
    body.set('withdrawal_code', code)
    if (audio) body.set('audio', audio)

    try {
      const { error: submitError } = await supabase.functions.invoke('testimonial', { body })
      if (submitError) throw submitError
      setWithdrawalCode(code)
      setStatus('done')
    } catch {
      setError(t('form.errSend'))
      setStatus('idle')
    }
  }

  async function onWithdraw(event) {
    event.preventDefault()
    setWithdrawalError('')
    setWithdrawalStatus('sending')
    const body = new FormData()
    body.set('action', 'withdraw')
    body.set('withdrawal_code', withdrawalInput.trim())
    try {
      const { error: removeError } = await supabase.functions.invoke('testimonial', { body })
      if (removeError) throw removeError
      setWithdrawalStatus('done')
      setWithdrawalInput('')
      setWithdrawalCode('')
    } catch {
      setWithdrawalError(t('form.errWithdraw'))
      setWithdrawalStatus('idle')
    }
  }

  if (!supabase) return <p className="rounded-xl bg-jaune/20 px-4 py-3 text-sm font-semibold">{t('form.notConfigured')}</p>

  return (
    <div className="grid gap-6">
      {status === 'done' ? (
        <div className="rounded-3xl bg-vert/10 p-8 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-vert text-white"><Icon name="check" className="size-7" strokeWidth={3} /></span>
          <p className="mt-4 text-lg font-semibold">{t('form.success')}</p>
          <p className="mt-3 text-sm">{t('form.withdrawalCodeHelp')}</p>
          <code className="mt-2 block select-all break-all rounded-xl bg-white p-3 font-mono text-sm">{withdrawalCode}</code>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-5 rounded-3xl border border-ligne bg-sable-2 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="mb-2 font-semibold">{t('form.profile')}</legend>
              <div className="flex flex-wrap gap-2">
                {PROFILES.map((profile) => (
                  <label key={profile} className={`cursor-pointer rounded-full border px-4 py-2.5 font-semibold transition has-focus-visible:ring-4 has-focus-visible:ring-jaune ${form.profil === profile ? 'border-night bg-night text-white' : 'border-ligne bg-white hover:border-night/40'}`}>
                    <input type="radio" name="profil" value={profile} checked={form.profil === profile} onChange={set('profil')} className="sr-only" />
                    {t(`voices.profiles.${profile}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-semibold">{t('form.language')}</legend>
              <div className="flex gap-2">
                {[['fr', 'Français'], ['wo', 'Wolof']].map(([value, label]) => (
                  <label key={value} className={`cursor-pointer rounded-full border px-4 py-2.5 font-semibold transition has-focus-visible:ring-4 has-focus-visible:ring-jaune ${form.langue === value ? 'border-night bg-night text-white' : 'border-ligne bg-white hover:border-night/40'}`}>
                    <input type="radio" name="langue" value={value} checked={form.langue === value} onChange={set('langue')} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <label className="grid gap-1.5">
            <span className="font-semibold">{t('form.text')}</span>
            <textarea className={`${field} min-h-40 resize-y`} value={form.contenu} onChange={set('contenu')} placeholder={t('form.textPh')} maxLength={5000} />
            <span className="text-right text-sm text-soft">{form.contenu.length} / 5000</span>
          </label>

          <label className="grid gap-1.5">
            <span className="font-semibold">{t('form.audio')}</span>
            <input type="file" accept="audio/*" onChange={(event) => setAudio(event.target.files?.[0] ?? null)}
              className="block w-full cursor-pointer rounded-xl border border-dashed border-ligne bg-white p-3 text-base file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-night file:px-4 file:py-2 file:font-semibold file:text-white" />
            <span className="text-sm text-soft">{t('form.audioHelp')}</span>
          </label>

          <div className="grid gap-3 rounded-2xl border border-ligne bg-white p-4">
            <p className="font-semibold">{t('form.recordVoice')}</p>
            <p className="text-sm text-soft">{t('form.recordVoiceHelp')}</p>
            {recording ? (
              <button type="button" onClick={stopRecording} className="justify-self-start rounded-full bg-rouge px-5 py-2.5 font-bold text-white">
                {t('form.stopRecording')}
              </button>
            ) : (
              <button type="button" onClick={startRecording} disabled={status === 'sending'} className="justify-self-start rounded-full bg-night px-5 py-2.5 font-bold text-white disabled:opacity-50">
                {audio ? t('form.recordAgain') : t('form.startRecording')}
              </button>
            )}
            {recording && <p role="status" aria-live="polite" className="font-semibold text-rouge">{t('form.recording')}</p>}
            {audio && audioPreview && <audio className="w-full" controls preload="metadata" src={audioPreview}>{t('form.audioPreview')}</audio>}
          </div>

          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={form.consentement} onChange={set('consentement')} className="mt-1 size-5 shrink-0 accent-vert" />
            <span>{t('form.consent')}</span>
          </label>

          {error && <p className="rounded-xl bg-rouge/10 px-4 py-3 font-semibold text-rouge" role="alert">{error}</p>}

          <button type="submit" disabled={status === 'sending'}
            className="inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-night px-8 py-3.5 text-lg font-bold text-white transition hover:bg-night-2 disabled:cursor-not-allowed disabled:opacity-50 sm:justify-self-start">
            {status === 'sending' ? t('form.sending') : t('form.submit')}
          </button>
        </form>
      )}

      <form onSubmit={onWithdraw} className="grid gap-3 rounded-2xl border border-ligne p-5">
        <label className="grid gap-1.5">
          <span className="font-semibold">{t('form.withdraw')}</span>
          <input value={withdrawalInput} onChange={(event) => setWithdrawalInput(event.target.value)} maxLength={43} autoComplete="off" className={field} />
        </label>
        {withdrawalError && <p className="font-semibold text-rouge" role="alert">{withdrawalError}</p>}
        {withdrawalStatus === 'done' && <p role="status">{t('form.withdrawn')}</p>}
        <button type="submit" disabled={withdrawalStatus === 'sending' || withdrawalInput.length !== 43}
          className="justify-self-start rounded-full border border-night px-5 py-2.5 font-semibold disabled:opacity-50">
          {withdrawalStatus === 'sending' ? t('form.sending') : t('form.withdrawButton')}
        </button>
      </form>
    </div>
  )
}
