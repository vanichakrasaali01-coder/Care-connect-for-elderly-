import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const app = express()
const port = Number(process.env.PORT || 3001)
const supabaseUrl = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const anonKey = process.env.SUPABASE_ANON_KEY
const configured = Boolean(supabaseUrl && serviceKey && anonKey)
const admin = configured ? createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } }) : null
const authClient = configured ? createClient(supabaseUrl, anonKey, { auth: { persistSession: false } }) : null

const allowedOrigins = (process.env.APP_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173')
  .split(',').map(origin => origin.trim()).filter(Boolean)
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
  return callback(new Error('This origin is not allowed to access the CareConnect API.'))
} }))
app.use(express.json({ limit: '32kb' }))

function distanceKm(lat1, lon1, lat2, lon2) {
  const radians = degrees => degrees * Math.PI / 180
  const dLat = radians(lat2 - lat1)
  const dLon = radians(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', mode: configured ? 'supabase' : 'demo', sosConfigured: configured })
})

app.post('/api/sos', async (req, res) => {
  if (!configured) {
    return res.status(503).json({ error: 'Emergency notifications are not configured. No alert was sent. Set up Supabase to enable real SOS alerts.' })
  }

  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Sign in to send an emergency alert.' })

  const { data: authData, error: authError } = await authClient.auth.getUser(token)
  if (authError || !authData.user) return res.status(401).json({ error: 'Your session has expired. Sign in and try again.' })
  const { data: profile, error: profileError } = await admin.from('users').select('id, role').eq('id', authData.user.id).single()
  if (profileError || profile?.role !== 'elderly') return res.status(403).json({ error: 'Only an elderly account can send an SOS alert.' })

  const { latitude, longitude } = req.body || {}
  if (latitude != null && (typeof latitude !== 'number' || latitude < -90 || latitude > 90)) {
    return res.status(400).json({ error: 'Location latitude is invalid.' })
  }
  if (longitude != null && (typeof longitude !== 'number' || longitude < -180 || longitude > 180)) {
    return res.status(400).json({ error: 'Location longitude is invalid.' })
  }

  const { data: alert, error } = await admin.from('sos_alerts')
    .insert({ elderly_id: authData.user.id, latitude: latitude ?? null, longitude: longitude ?? null, status: 'recorded' })
    .select('id, created_at, status')
    .single()
  if (error) return res.status(500).json({ error: 'Could not save the emergency alert. No notification was sent.' })

  const [connectionsResult, volunteersResult] = await Promise.all([
    admin.from('family_connections').select('family_id').eq('elderly_id', authData.user.id).eq('status', 'accepted'),
    latitude == null || longitude == null
      ? Promise.resolve({ data: [], error: null })
      : admin.from('volunteer_profiles').select('user_id, latitude, longitude').eq('verified', true).eq('available', true),
  ])
  if (connectionsResult.error || volunteersResult.error) {
    return res.status(500).json({ error: 'The alert was recorded, but recipients could not be confirmed. Contact emergency services directly.' })
  }
  const nearbyVolunteers = (volunteersResult.data || [])
    .filter(volunteer => volunteer.latitude != null && volunteer.longitude != null)
    .filter(volunteer => distanceKm(latitude, longitude, volunteer.latitude, volunteer.longitude) <= 10)
  const recipients = (connectionsResult.data || []).map(({ family_id }) => ({
    user_id: family_id,
    type: 'sos',
    title: 'Emergency SOS alert',
    body: 'An elderly family member has requested urgent help.',
    data: { alert_id: alert.id, latitude: latitude ?? null, longitude: longitude ?? null },
  })).concat(nearbyVolunteers.map(volunteer => ({
    user_id: volunteer.user_id,
    type: 'sos',
    title: 'Nearby emergency SOS',
    body: 'An elderly neighbor nearby has requested urgent help.',
    data: { alert_id: alert.id, latitude, longitude },
  })))
  if (recipients.length) {
    const { error: notifyError } = await admin.from('notifications').insert(recipients)
    if (notifyError) return res.status(500).json({ error: 'The alert was recorded, but recipient notifications could not be confirmed. Contact emergency services directly.' })
    const { error: updateError } = await admin.from('sos_alerts').update({ status: 'sent' }).eq('id', alert.id)
    if (updateError) return res.status(500).json({ error: 'The alert and notifications were recorded, but the alert status could not be updated.' })
  }
  return res.status(201).json({ alert: { ...alert, status: recipients.length ? 'sent' : 'recorded' }, familyNotified: (connectionsResult.data || []).length, volunteerNotified: nearbyVolunteers.length })
})

app.post('/api/family/invitations', async (req, res) => {
  if (!configured) return res.status(503).json({ error: 'Family invitations are not configured. No invitation was sent.' })
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Sign in to invite a family member.' })
  const { data: authData, error: authError } = await authClient.auth.getUser(token)
  if (authError || !authData.user) return res.status(401).json({ error: 'Your session has expired. Sign in and try again.' })
  const { data: profile, error: profileError } = await admin.from('users').select('id, role').eq('id', authData.user.id).single()
  if (profileError || profile?.role !== 'elderly') return res.status(403).json({ error: 'Only an elderly account can invite a family member.' })

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid family member email address.' })
  const { data: family, error: familyError } = await admin.from('users').select('id, role').ilike('email', email).maybeSingle()
  if (familyError) return res.status(500).json({ error: 'Could not look up that account.' })
  if (family && family.role !== 'family') return res.status(400).json({ error: 'That email belongs to a different account role.' })

  let familyId = family?.id
  let emailSent = false
  if (!familyId) {
    const { data: invitation, error: invitationError } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: email.split('@')[0], role: 'family' },
      ...(process.env.SUPABASE_INVITE_REDIRECT_URL ? { redirectTo: process.env.SUPABASE_INVITE_REDIRECT_URL } : {}),
    })
    if (invitationError || !invitation.user) {
      return res.status(502).json({ error: `Could not send the family invitation. Check Supabase email settings${invitationError?.message ? `: ${invitationError.message}` : '.'}` })
    }
    familyId = invitation.user.id
    emailSent = true
  }

  const { data: existing, error: existingError } = await admin.from('family_connections')
    .select('id, status').eq('elderly_id', profile.id).eq('family_id', familyId).maybeSingle()
  if (existingError) return res.status(500).json({ error: 'Could not check the existing family connection.' })
  if (existing?.status === 'accepted') return res.status(409).json({ error: 'This family member is already connected.' })
  if (existing?.status === 'pending') return res.status(409).json({ error: 'An invitation is already pending for this email.' })

  const { data: connection, error: connectionError } = await admin.from('family_connections')
    .insert({ elderly_id: profile.id, family_id: familyId, status: 'pending' })
    .select('id, elderly_id, family_id, status')
    .single()
  if (connectionError) return res.status(500).json({ error: emailSent ? 'The invitation email was sent, but the connection could not be saved. Contact support before sending another.' : 'The family invitation could not be saved.' })

  const { error: notificationError } = await admin.from('notifications').insert({
    user_id: familyId, type: 'family', title: 'A family connection invitation',
    body: 'A loved one invited you to connect on CareConnect.',
    data: { connection_id: connection.id },
  })
  if (notificationError) return res.status(500).json({ error: emailSent ? 'The invitation was sent, but its in-app notification could not be confirmed.' : 'The invitation was saved, but its in-app notification could not be confirmed.' })
  return res.status(201).json({ connection, emailSent })
})

app.listen(port, () => console.log(`CareConnect API listening on http://localhost:${port} (${configured ? 'Supabase' : 'demo'} mode)`))
