import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Container } from '../components/Section'
import { AUDIO_BUCKET, supabase } from '../lib/supabase'

const AUDIO_LINK_SECONDS = 60 * 60

export default function Admin() {
  const { t } = useTranslation()
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(!!supabase)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [signingIn, setSigningIn] = useState(false)
  const [authError, setAuthError] = useState('')
  const [records, setRecords] = useState([])
  const [authorized, setAuthorized] = useState(false)
  const [loading, setLoading] = useState(false)
  const [pageError, setPageError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession)
        setAuthLoading(false)
      }
    })
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setSession(error ? null : data.session)
      setAuthLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const loadRecords = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    setPageError('')
    const { data, error } = await supabase.rpc('admin_list_testimonials')
    if (error) {
      setAuthorized(false)
      setRecords([])
      setPageError('denied')
      setLoading(false)
      return
    }

    setAuthorized(true)
    const rows = data ?? []
    const paths = rows.map((row) => row.audio_path).filter(Boolean)
    let signedUrls = new Map()
    if (paths.length) {
      const { data: signedData } = await supabase.storage
        .from(AUDIO_BUCKET)
        .createSignedUrls(paths, AUDIO_LINK_SECONDS)
      signedUrls = new Map((signedData ?? []).filter((item) => item.signedUrl).map((item) => [item.path, item.signedUrl]))
    }
    setRecords(rows.map((row) => ({ ...row, audioUrl: signedUrls.get(row.audio_path) ?? null })))
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!session) {
      setRecords([])
      setAuthorized(false)
      setPageError('')
      return
    }
    loadRecords()
  }, [session, loadRecords])

  const counts = useMemo(() => records.reduce((result, row) => {
    result[row.statut] = (result[row.statut] ?? 0) + 1
    return result
  }, {}), [records])
  const visibleRecords = filter === 'all' ? records : records.filter((row) => row.statut === filter)

  async function handleSignIn(event) {
    event.preventDefault()
    if (!supabase) return
    setSigningIn(true)
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setSigningIn(false)
    if (error) setAuthError(t('admin.signInError'))
  }

  async function handleSignOut() {
    await supabase?.auth.signOut()
  }

  async function updateStatus(id, status) {
    setUpdatingId(id)
    setPageError('')
    const { error } = await supabase.rpc('admin_set_testimonial_status', { p_id: id, p_statut: status })
    if (error) setPageError('update')
    else await loadRecords()
    setUpdatingId(null)
  }

  return (
    <>
      <section className="bg-gradient-to-b from-abyss to-night pt-32 pb-16 text-white">
        <Container>
          <p className="font-bold uppercase tracking-[0.2em] text-moon">{t('admin.eyebrow')}</p>
          <h1 className="mt-2 text-6xl font-black sm:text-7xl">{t('admin.title')}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75">{t('admin.lead')}</p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          {!supabase ? (
            <p className="rounded-xl border border-ligne bg-sable-2 p-6">{t('admin.notConfigured')}</p>
          ) : authLoading ? (
            <p role="status">{t('admin.loading')}</p>
          ) : !session ? (
            <form onSubmit={handleSignIn} className="mx-auto max-w-lg rounded-2xl border border-ligne bg-sable-2 p-6 shadow-sm sm:p-8">
              <h2 className="text-4xl font-bold">{t('admin.signIn')}</h2>
              <label className="mt-6 block font-bold" htmlFor="admin-email">{t('admin.email')}</label>
              <input id="admin-email" className="mt-2 w-full rounded-lg border border-ligne bg-white px-4 py-3" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
              <label className="mt-4 block font-bold" htmlFor="admin-password">{t('admin.password')}</label>
              <input id="admin-password" className="mt-2 w-full rounded-lg border border-ligne bg-white px-4 py-3" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              {authError && <p className="mt-4 text-rouge" role="alert">{authError}</p>}
              <button className="mt-6 rounded-lg bg-night px-6 py-3 font-bold text-white disabled:opacity-60" type="submit" disabled={signingIn}>
                {signingIn ? t('admin.signingIn') : t('admin.signIn')}
              </button>
            </form>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-soft">{t('admin.signedInAs')} <span className="font-bold text-ink">{session.user.email}</span></p>
                  {pageError === 'denied' && <p className="mt-2 text-rouge" role="alert">{t('admin.accessDenied')}</p>}
                  {pageError === 'update' && <p className="mt-2 text-rouge" role="alert">{t('admin.updateError')}</p>}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={loadRecords} disabled={loading} className="rounded-lg border border-ligne px-4 py-2 font-bold disabled:opacity-60">{t('admin.refresh')}</button>
                  <button type="button" onClick={handleSignOut} className="rounded-lg bg-night px-4 py-2 font-bold text-white">{t('admin.signOut')}</button>
                </div>
              </div>

              {authorized && <>
                <div className="mt-8 flex flex-wrap gap-2" aria-label={t('admin.filters')}>
                  {['all', 'en_attente', 'publie', 'refuse'].map((status) => (
                    <button key={status} type="button" onClick={() => setFilter(status)} aria-pressed={filter === status} className={`rounded-full px-4 py-2 font-bold ${filter === status ? 'bg-night text-white' : 'border border-ligne bg-sable-2'}`}>
                      {t(`admin.status.${status}`)} ({status === 'all' ? records.length : counts[status] ?? 0})
                    </button>
                  ))}
                </div>

                {loading ? <p className="py-12 text-center" role="status">{t('admin.loading')}</p> : visibleRecords.length === 0 ? (
                  <p className="py-12 text-center text-soft">{t('admin.empty')}</p>
                ) : (
                  <div className="mt-6 grid gap-5">
                    {visibleRecords.map((record) => (
                      <article key={record.id} className="rounded-2xl border border-ligne bg-sable-2 p-5 shadow-sm sm:p-7">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-bold">{record.prenom || t('voices.anonymous')}{record.ville ? ` · ${record.ville}` : ''}</p>
                            <p className="text-sm text-soft">{t(`voices.profiles.${record.profil}`, { defaultValue: record.profil })} · {record.langue} · {record.created_at ? new Date(record.created_at).toLocaleDateString() : ''}</p>
                          </div>
                          <span className="rounded-full bg-sable px-3 py-1 text-sm font-bold">{t(`admin.status.${record.statut}`)}</span>
                        </div>
                        {record.contenu && <p className="mt-5 whitespace-pre-wrap">{record.contenu}</p>}
                        {record.audioUrl && <audio className="mt-4 w-full" controls preload="none" src={record.audioUrl}>{t('admin.audioUnsupported')}</audio>}
                        <div className="mt-5 flex flex-wrap gap-3">
                          {record.statut !== 'publie' && <button type="button" onClick={() => updateStatus(record.id, 'publie')} disabled={updatingId === record.id} className="rounded-lg bg-vert-fonce px-4 py-2 font-bold text-white disabled:opacity-60">{t('admin.approve')}</button>}
                          {record.statut !== 'refuse' && <button type="button" onClick={() => updateStatus(record.id, 'refuse')} disabled={updatingId === record.id} className="rounded-lg bg-rouge px-4 py-2 font-bold text-white disabled:opacity-60">{t('admin.reject')}</button>}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>}
            </div>
          )}
        </Container>
      </section>
    </>
  )
}
