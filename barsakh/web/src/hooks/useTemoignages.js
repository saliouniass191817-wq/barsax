import { useEffect, useState } from 'react'
import { supabase, AUDIO_BUCKET } from '../lib/supabase'

// Durée de validité des liens audio (le bucket est privé).
const AUDIO_LINK_SECONDS = 6 * 60 * 60

// Ajoute à chaque témoignage un lien temporaire « audioUrl » vers son audio.
// Supabase ne signe que les audios de témoignages publiés (règle RLS).
async function withAudioUrls(rows) {
  const paths = rows.map((r) => r.audio_path).filter(Boolean)
  if (paths.length === 0) return rows
  const { data, error } = await supabase.storage.from(AUDIO_BUCKET).createSignedUrls(paths, AUDIO_LINK_SECONDS)
  if (error) {
    console.error(error)
    return rows
  }
  const urls = new Map(data.filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]))
  return rows.map((r) => ({ ...r, audioUrl: urls.get(r.audio_path) ?? null }))
}

// Récupère les témoignages PUBLIÉS (la sécurité RLS de Supabase
// empêche de toute façon de lire ceux qui sont en attente).
export default function useTemoignages(limit = 50) {
  const [state, setState] = useState({ data: [], loading: !!supabase, error: null })

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase
      .from('temoignages')
      .select('id, created_at, prenom, ville, profil, langue, contenu, audio_path')
      .eq('statut', 'publie')
      .order('created_at', { ascending: false })
      .limit(limit)
      .then(async ({ data, error }) => {
        const rows = error ? [] : await withAudioUrls(data ?? [])
        if (alive) setState({ data: rows, loading: false, error })
      })
    return () => { alive = false }
  }, [limit])

  return { ...state, configured: !!supabase }
}
