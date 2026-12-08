import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// null tant que .env.local n'est pas rempli : le site fonctionne quand même,
// seuls les témoignages affichent un message d'attente.
export const supabase = url && key ? createClient(url, key) : null

export const AUDIO_BUCKET = 'temoignages-audio'
