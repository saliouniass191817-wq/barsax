import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-supabase-api-version',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MAX_AUDIO_BYTES = 10 * 1024 * 1024
const MAX_REQUEST_BYTES = MAX_AUDIO_BYTES + 64 * 1024
const profiles = new Set(['rescape', 'famille', 'revenu', 'autre'])

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return response({ error: 'Method not allowed' }, 405)

  const ip = request.headers.get('cf-connecting-ip')
  if (!ip) return response({ error: 'Request could not be verified' }, 400)
  const contentLength = Number(request.headers.get('content-length') || 0)
  if (contentLength > MAX_REQUEST_BYTES) return response({ error: 'Request too large' }, 413)

  const url = Deno.env.get('SUPABASE_URL')
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !serviceKey) return response({ error: 'Service unavailable' }, 503)

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const reader = request.body?.getReader()
  if (!reader) return response({ error: 'Invalid form data' }, 400)
  const chunks: Uint8Array[] = []
  let receivedBytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    receivedBytes += value.byteLength
    if (receivedBytes > MAX_REQUEST_BYTES) {
      await reader.cancel()
      return response({ error: 'Request too large' }, 413)
    }
    chunks.push(value)
  }
  const bodyBytes = new Uint8Array(receivedBytes)
  let offset = 0
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  let form: FormData
  try {
    const headers = new Headers(request.headers)
    headers.delete('content-length')
    headers.delete('transfer-encoding')
    form = await new Request(request.url, { method: 'POST', headers, body: bodyBytes }).formData()
  } catch {
    return response({ error: 'Invalid form data' }, 400)
  }

  const action = form.get('action')
  if (action === 'submit') {
    const ipHash = await sha256(ip)
    const { data: allowed, error: rateError } = await supabase.rpc(
      'consume_testimonial_submission_limit',
      { p_ip_hash: ipHash },
    )
    if (rateError) {
      console.error('Submission rate limit check failed')
      return response({ error: 'Service unavailable' }, 503)
    }
    if (!allowed) return response({ error: 'Too many requests' }, 429)
  }

  if (action === 'withdraw') {
    const code = form.get('withdrawal_code')
    if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(code)) {
      return response({ error: 'Invalid withdrawal code' }, 400)
    }
    const tokenHash = await sha256(code)
    const { data: testimonialId, error: lookupError } = await supabase.rpc(
      'find_testimonial_withdrawal', { p_token_hash: tokenHash },
    )
    if (lookupError) return response({ error: 'Service unavailable' }, 503)
    if (!testimonialId) return response({ error: 'Withdrawal code not found' }, 404)

    const { data: testimonial, error: testimonialError } = await supabase
      .from('temoignages')
      .select('audio_path')
      .eq('id', testimonialId)
      .maybeSingle()
    if (testimonialError) return response({ error: 'Could not remove testimonial' }, 503)
    if (testimonial?.audio_path) {
      const { error } = await supabase.storage.from('temoignages-audio').remove([testimonial.audio_path])
      if (error) return response({ error: 'Could not remove testimonial audio' }, 503)
    }
    const { error: deleteError } = await supabase
      .from('temoignages')
      .delete()
      .eq('id', testimonialId)
    if (deleteError) return response({ error: 'Could not remove testimonial' }, 503)
    return response({ ok: true })
  }

  if (action !== 'submit') return response({ error: 'Invalid action' }, 400)
  const profile = form.get('profil')
  const language = form.get('langue')
  const content = form.get('contenu')
  const consent = form.get('consentement')
  const withdrawalCode = form.get('withdrawal_code')
  const audioValue = form.get('audio')

  if (
    typeof profile !== 'string' || !profiles.has(profile)
    || (language !== 'fr' && language !== 'wo')
    || typeof content !== 'string' || content.length > 5000
    || (consent !== 'true')
    || typeof withdrawalCode !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(withdrawalCode)
  ) return response({ error: 'Invalid submission' }, 400)

  const normalizedContent = content.trim()
  const audio = audioValue instanceof File && audioValue.size > 0 ? audioValue : null
  if ((!normalizedContent && !audio) || (audio && (audio.size > MAX_AUDIO_BYTES || !audio.type.startsWith('audio/')))) {
    return response({ error: 'Invalid testimonial or audio' }, 400)
  }

  const tokenHash = await sha256(withdrawalCode)
  const { data: existing } = await supabase.rpc('find_testimonial_withdrawal', { p_token_hash: tokenHash })
  if (existing) return response({ ok: true, withdrawal_code: withdrawalCode })

  let audioPath: string | null = null
  if (audio) {
    const rawExtension = audio.name.split('.').pop()?.toLowerCase() ?? ''
    const extension = /^[a-z0-9]{1,10}$/.test(rawExtension) ? rawExtension : 'bin'
    audioPath = `${crypto.randomUUID()}.${extension}`
    const { error } = await supabase.storage.from('temoignages-audio').upload(audioPath, audio, {
      contentType: audio.type,
    })
    if (error) return response({ error: 'Audio upload failed' }, 400)
  }

  const { data: testimonial, error: insertError } = await supabase
    .from('temoignages')
    .insert({
      profil: profile,
      langue: language,
      contenu: normalizedContent || null,
      audio_path: audioPath,
      consentement: true,
      statut: 'en_attente',
    })
    .select('id')
    .single()

  if (insertError || !testimonial) {
    if (audioPath) await supabase.storage.from('temoignages-audio').remove([audioPath])
    console.error('Testimonial insert failed')
    return response({ error: 'Could not save testimonial' }, 503)
  }

  const { error: withdrawalError } = await supabase.rpc('create_testimonial_withdrawal', {
    p_temoignage_id: testimonial.id,
    p_token_hash: tokenHash,
  })
  if (withdrawalError) {
    await supabase.from('temoignages').delete().eq('id', testimonial.id)
    if (audioPath) await supabase.storage.from('temoignages-audio').remove([audioPath])
    console.error('Withdrawal token persistence failed')
    return response({ error: 'Could not save withdrawal details' }, 503)
  }

  return response({ ok: true, withdrawal_code: withdrawalCode })
})
