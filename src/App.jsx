import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowRight, Bell, CalendarDays, Check, CheckCircle2, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Compass, Heart, HeartHandshake, Home, Languages, LogOut,
  MapPin, Menu, MessageCircle, Moon, Navigation, Pill, Plus, Search, Send, Settings, Shield,
  ShieldCheck, Sun, UserRound, Users, Volume2, X, Zap,
} from 'lucide-react'
import { demoAccounts, initialData, readData } from './lib/seed.js'

const NeighborhoodMap = lazy(() => import('./NeighborhoodMap.jsx'))
import { supabase, supabaseConfigured } from './lib/supabase.js'

const copy = {
  en: {
    dashboard: 'Home', requests: 'My requests', volunteers: 'Find a volunteer', medicines: 'Medicines',
    family: 'My family', notifications: 'Notifications', profile: 'My profile', settings: 'Settings',
    admin: 'Admin overview', help: 'Help & support', welcome: 'Good morning, Lakshmi', subtitle: 'You’re not alone. Your community is right here.',
    requestHelp: 'Request help', sos: 'Emergency SOS', nextUp: 'Coming up', allRequests: 'See all requests',
    goodHands: 'You’re in good hands', pending: 'Requests in progress', trusted: 'Trusted nearby people',
    medicine: 'Next medicine', familyTitle: 'Your family is close by', familyText: 'Arjun can see your requests and help check in.',
    seeFamily: 'See family', quickHelp: 'What can we help with?', nearby: 'Your nearby community',
    viewMap: 'View all', today: 'Today', completed: 'Completed', pendingStatus: 'Pending', assigned: 'Volunteer assigned',
    accept: 'Accept request', markTaken: 'Mark as taken', taken: 'Taken', addMedicine: 'Add medicine',
    newRequest: 'New help request', category: 'What do you need help with?', description: 'A little more detail',
    location: 'Where do you need help?', date: 'When works best?', priority: 'How urgent is it?',
    submitRequest: 'Send my request', cancel: 'Cancel', low: 'Low', medium: 'Medium', high: 'High', emergency: 'Emergency',
    name: 'Full name', email: 'Email address', password: 'Password', phone: 'Phone number', role: 'I am a...',
    signIn: 'Sign in', createAccount: 'Create account', register: 'Create your account', haveAccount: 'Already have an account?',
    noAccount: 'New to CareConnect?', forgot: 'Forgot password?', back: 'Back to sign in',
    familyRole: 'Family member', elderlyRole: 'An older adult', volunteerRole: 'A volunteer', adminRole: 'Administrator',
    signInTitle: 'A little help goes a long way.', signInText: 'Care and community, right where you need it.',
    demoLabel: 'Explore a demo account', demoText: 'No password needed — choose a role to explore.',
    search: 'Search requests, medicines…', all: 'All', available: 'Available now', verified: 'Verified',
    unavailable: 'Unavailable', makeUnavailable: 'Go unavailable', makeAvailable: 'Go available',
    dark: 'Dark appearance', light: 'Light appearance', language: 'Language', english: 'English', kannada: 'ಕನ್ನಡ',
    voice: 'Talk to CareConnect', voiceHelp: 'Try “open my medicines” or “find a volunteer”.',
    send: 'Send SOS alert', cancelRequest: 'Cancel request', confirmCancel: 'Cancel this request?',
    noResults: 'Nothing here just yet.', distance: 'away', dashboardFor: 'Your CareConnect', logout: 'Sign out',
  },
  kn: {
    dashboard: 'ಮುಖಪುಟ', requests: 'ನನ್ನ ವಿನಂತಿಗಳು', volunteers: 'ಸ್ವಯಂಸೇವಕರನ್ನು ಹುಡುಕಿ', medicines: 'ಔಷಧಿಗಳು',
    family: 'ನನ್ನ ಕುಟುಂಬ', notifications: 'ಅಧಿಸೂಚನೆಗಳು', profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    admin: 'ನಿರ್ವಾಹಕ ನೋಟ', help: 'ಸಹಾಯ ಮತ್ತು ಬೆಂಬಲ', welcome: 'ಶುಭೋದಯ, ಲಕ್ಷ್ಮಿ', subtitle: 'ನೀವು ಒಂಟಿಯಲ್ಲ. ನಿಮ್ಮ ಸಮುದಾಯ ನಿಮ್ಮೊಂದಿಗಿದೆ.',
    requestHelp: 'ಸಹಾಯ ಕೇಳಿ', sos: 'ತುರ್ತು SOS', nextUp: 'ಮುಂದಿನದು', allRequests: 'ಎಲ್ಲಾ ವಿನಂತಿಗಳು',
    goodHands: 'ನಿಮಗೆ ಉತ್ತಮ ಸಹಾಯ ಸಿಗುತ್ತದೆ', pending: 'ಪ್ರಗತಿಯಲ್ಲಿರುವ ವಿನಂತಿಗಳು', trusted: 'ಹತ್ತಿರದ ವಿಶ್ವಾಸಾರ್ಹ ಜನರು',
    medicine: 'ಮುಂದಿನ ಔಷಧಿ', familyTitle: 'ನಿಮ್ಮ ಕುಟುಂಬ ಹತ್ತಿರದಲ್ಲಿದೆ', familyText: 'ಅರ್ಜುನ್ ನಿಮ್ಮ ವಿನಂತಿಗಳನ್ನು ನೋಡಿ ಸಂಪರ್ಕದಲ್ಲಿರಬಹುದು.',
    seeFamily: 'ಕುಟುಂಬ ನೋಡಿ', quickHelp: 'ನಾವು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?', nearby: 'ನಿಮ್ಮ ಹತ್ತಿರದ ಸಮುದಾಯ',
    viewMap: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ', today: 'ಇಂದು', completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ', pendingStatus: 'ಬಾಕಿಯಿದೆ', assigned: 'ಸ್ವಯಂಸೇವಕರು ನೇಮಿಸಲಾಗಿದೆ',
    accept: 'ವಿನಂತಿ ಒಪ್ಪಿಕೊಳ್ಳಿ', markTaken: 'ತೆಗೆದುಕೊಂಡೆ ಎಂದು ಗುರುತಿಸಿ', taken: 'ತೆಗೆದುಕೊಂಡಿದೆ', addMedicine: 'ಔಷಧಿ ಸೇರಿಸಿ',
    newRequest: 'ಹೊಸ ಸಹಾಯ ವಿನಂತಿ', category: 'ಯಾವ ಸಹಾಯ ಬೇಕು?', description: 'ಸ್ವಲ್ಪ ಹೆಚ್ಚಿನ ವಿವರ',
    location: 'ಎಲ್ಲಿ ಸಹಾಯ ಬೇಕು?', date: 'ಯಾವಾಗ ಅನುಕೂಲ?', priority: 'ಎಷ್ಟು ತುರ್ತು?',
    submitRequest: 'ವಿನಂತಿ ಕಳುಹಿಸಿ', cancel: 'ರದ್ದುಮಾಡಿ', low: 'ಕಡಿಮೆ', medium: 'ಮಧ್ಯಮ', high: 'ಹೆಚ್ಚು', emergency: 'ತುರ್ತು',
    name: 'ಪೂರ್ಣ ಹೆಸರು', email: 'ಇಮೇಲ್ ವಿಳಾಸ', password: 'ಪಾಸ್‌ವರ್ಡ್', phone: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ', role: 'ನಾನು...',
    signIn: 'ಲಾಗಿನ್', createAccount: 'ಖಾತೆ ರಚಿಸಿ', register: 'ನಿಮ್ಮ ಖಾತೆ ರಚಿಸಿ', haveAccount: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?',
    noAccount: 'CareConnect ಗೆ ಹೊಸಬರೇ?', forgot: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?', back: 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ',
    familyRole: 'ಕುಟುಂಬದ ಸದಸ್ಯ', elderlyRole: 'ಹಿರಿಯ ನಾಗರಿಕ', volunteerRole: 'ಸ್ವಯಂಸೇವಕ', adminRole: 'ನಿರ್ವಾಹಕ',
    signInTitle: 'ಸ್ವಲ್ಪ ಸಹಾಯ ಬಹಳ ದೂರ ಹೋಗುತ್ತದೆ.', signInText: 'ನಿಮಗೆ ಬೇಕಾದಲ್ಲಿ ಕಾಳಜಿ ಮತ್ತು ಸಮುದಾಯ.',
    demoLabel: 'ಡೆಮೊ ಖಾತೆ ಅನ್ವೇಷಿಸಿ', demoText: 'ಪಾಸ್‌ವರ್ಡ್ ಬೇಡ — ನೋಡಲು ಪಾತ್ರ ಆಯ್ಕೆಮಾಡಿ.',
    search: 'ವಿನಂತಿ, ಔಷಧಿ ಹುಡುಕಿ…', all: 'ಎಲ್ಲಾ', available: 'ಈಗ ಲಭ್ಯ', verified: 'ಪರಿಶೀಲಿಸಲಾಗಿದೆ',
    unavailable: 'ಲಭ್ಯವಿಲ್ಲ', makeUnavailable: 'ಲಭ್ಯವಿಲ್ಲವೆಂದು ಗುರುತಿಸಿ', makeAvailable: 'ಲಭ್ಯವಿದೆ ಎಂದು ಗುರುತಿಸಿ',
    dark: 'ಗಾಢ ನೋಟ', light: 'ಬೆಳಕಿನ ನೋಟ', language: 'ಭಾಷೆ', english: 'English', kannada: 'ಕನ್ನಡ',
    voice: 'CareConnect ಜೊತೆ ಮಾತನಾಡಿ', voiceHelp: '“ನನ್ನ ಔಷಧಿ ತೆರೆಯಿರಿ” ಅಥವಾ “ಸ್ವಯಂಸೇವಕರನ್ನು ಹುಡುಕಿ” ಎಂದು ಹೇಳಿ.',
    send: 'SOS ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ', cancelRequest: 'ವಿನಂತಿ ರದ್ದುಮಾಡಿ', confirmCancel: 'ಈ ವಿನಂತಿ ರದ್ದುಮಾಡಬೇಕೇ?',
    noResults: 'ಇಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ.', distance: 'ದೂರ', dashboardFor: 'ನಿಮ್ಮ CareConnect', logout: 'ಲಾಗ್ ಔಟ್',
  },
}

const roles = { elderly: 'Older adult', volunteer: 'Volunteer', family: 'Family member', admin: 'Administrator' }
const categories = ['Medicine delivery', 'Grocery shopping', 'Hospital visit', 'Transportation', 'Household assistance', 'Other assistance']
const roleLabels = { elderly: 'elderlyRole', family: 'familyRole', volunteer: 'volunteerRole', admin: 'adminRole' }
const icons = { dashboard: Home, requests: HeartHandshake, volunteers: Compass, medicines: Pill, family: Users, notifications: Bell, profile: UserRound, settings: Settings, help: CircleHelp, admin: Activity }
const statusTone = { Pending: 'amber', 'Volunteer Assigned': 'blue', Accepted: 'blue', 'In Progress': 'green', Completed: 'green', Cancelled: 'gray' }
async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

function readLocalAccounts() {
  try {
    const accounts = JSON.parse(localStorage.getItem('careconnect-accounts') || '[]')
    return Array.isArray(accounts) ? accounts : []
  } catch {
    return []
  }
}

function Avatar({ initials, className = '' }) {
  return <span className={`avatar ${className}`} aria-hidden="true">{initials || 'CC'}</span>
}

function Status({ children }) {
  return <span className={`status status-${statusTone[children] || 'gray'}`}><i />{children}</span>
}

function Card({ children, className = '' }) {
  return <section className={`card ${className}`}>{children}</section>
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('careconnect-user') || 'null') } catch { return null }
  })
  const [data, setData] = useState(() => {
    let storedUser = null
    try { storedUser = JSON.parse(localStorage.getItem('careconnect-user') || 'null') } catch {}
    if (supabaseConfigured && storedUser && !storedUser.demo) return structuredClone(initialData)
    return storedUser?.demo ? readData(`careconnect-data-${storedUser.role}`) : readData()
  })
  const [page, setPage] = useState('dashboard')
  const [authMode, setAuthMode] = useState('login')
  const [notice, setNotice] = useState(null)
  const [modal, setModal] = useState(null)
  const [dark, setDark] = useState(() => localStorage.getItem('careconnect-dark') === 'true')
  const [location, setLocation] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [notificationPermission, setNotificationPermission] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'))
  const lang = data.profile?.language || 'en'
  const t = copy[lang] || copy.en
  const role = user?.role || 'elderly'

  useEffect(() => {
    if (supabaseConfigured && user && !user.demo) localStorage.removeItem('careconnect-data')
    else localStorage.setItem(user?.demo ? `careconnect-data-${user.role}` : 'careconnect-data', JSON.stringify(data))
  }, [data, user?.id, user?.demo, user?.role])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('careconnect-dark', String(dark))
  }, [dark])
  useEffect(() => {
    if (user) localStorage.setItem('careconnect-user', JSON.stringify(user))
    else localStorage.removeItem('careconnect-user')
  }, [user])
  useEffect(() => {
    if (supabaseConfigured && user && !user.demo) setData(structuredClone(initialData))
  }, [user?.id, user?.demo])
  useEffect(() => {
    if (!supabaseConfigured || !user || user.demo) return
    supabase.auth.getSession().then(async ({ data: sessionData }) => {
      if (!sessionData.session) {
        localStorage.removeItem('careconnect-data')
        setData(structuredClone(initialData))
        return setUser(null)
      }
      try {
        const { data: profile, error } = await supabase.from('users').select('id, full_name, role').eq('id', user.id).single()
        if (error) throw error
        const account = { ...user, name: profile.full_name, role: profile.role }
        setUser(account)
        await hydrateRemoteAccount(account)
      } catch (error) {
        notify(`Your account data could not be loaded: ${error.message}`, 'error')
      }
    })
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        localStorage.removeItem('careconnect-data')
        setData(structuredClone(initialData))
        setUser(null)
      }
    })
    return () => authListener.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabaseConfigured || !user || user.demo) return undefined
    const channel = supabase.channel(`careconnect-updates-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, async () => {
        const { data: items, error } = await supabase.from('notifications').select('*').order('created_at', { ascending: false })
        if (error) return notify(`Live notifications could not be refreshed: ${error.message}`, 'error')
        patchData({ notifications: items.map(item => ({ id: item.id, title: item.title, detail: item.body, time: new Date(item.created_at).toLocaleString(), unread: !item.read_at })) })
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'assistance_requests' }, async () => {
        try { await hydrateRemoteAccount(user) }
        catch (error) { notify(`Live request updates could not be refreshed: ${error.message}`, 'error') }
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user?.id, user?.demo])
  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 4200)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    if (!user) return undefined
    const checkReminders = () => {
      const now = new Date()
      const dateKey = now.toISOString().slice(0, 10)
      const due = data.medicines.filter(medicine => {
        if (medicine.taken) return false
        const value = medicine.reminderTime || medicine.time
        const match = /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i.exec(value || '')
        if (!match) return false
        let hour = Number(match[1])
        const minute = Number(match[2])
        if (match[3]) {
          const meridiem = match[3].toUpperCase()
          if (meridiem === 'PM' && hour < 12) hour += 12
          if (meridiem === 'AM' && hour === 12) hour = 0
        }
        return hour === now.getHours() && minute === now.getMinutes()
      })
      for (const medicine of due) {
        const key = `careconnect-reminder-${user.id}-${medicine.id}-${dateKey}`
        if (sessionStorage.getItem(key)) continue
        sessionStorage.setItem(key, 'shown')
        setData(previous => ({
          ...previous,
          notifications: [{ id: key, title: `Time for ${medicine.name}`, detail: `${medicine.dosage} · ${medicine.time}`, time: 'Just now', unread: true }, ...previous.notifications],
        }))
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`Time for ${medicine.name}`, { body: `${medicine.dosage} · ${medicine.time}` })
        }
      }
    }
    checkReminders()
    const timer = window.setInterval(checkReminders, 30_000)
    return () => window.clearInterval(timer)
  }, [user?.id, data.medicines])

  const navItems = useMemo(() => {
    if (role === 'elderly') return ['dashboard', 'requests', 'volunteers', 'medicines', 'family', 'notifications', 'profile', 'settings', 'help']
    if (role === 'volunteer') return ['dashboard', 'requests', 'volunteers', 'notifications', 'profile', 'settings', 'help']
    if (role === 'family') return ['dashboard', 'requests', 'medicines', 'family', 'notifications', 'profile', 'settings', 'help']
    return ['dashboard', 'requests', 'admin', 'notifications', 'settings', 'help']
  }, [role])
  const openPage = (next) => { setPage(next); setMobileOpen(false); setModal(null) }
  const notify = (text, type = 'success') => setNotice({ text, type })
  const patchData = (patch) => setData(previous => ({ ...previous, ...patch }))

  async function hydrateRemoteAccount(account) {
    const [requestsResult, medicinesResult, notificationsResult, profileResult, connectionsResult, alertsResult, volunteersResult] = await Promise.all([
      supabase.from('assistance_requests').select('*, volunteer_assignments(volunteer_id)').order('created_at', { ascending: false }),
      account.role === 'admin'
        ? supabase.from('medicine_reminders').select('*').order('reminder_time')
        : account.role === 'family'
          ? supabase.from('medicine_reminders').select('*').eq('notify_family', true).order('reminder_time')
          : supabase.from('medicine_reminders').select('*').order('reminder_time'),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }),
      account.role === 'elderly'
        ? supabase.from('elderly_profiles').select('*').eq('user_id', account.id).maybeSingle()
        : account.role === 'volunteer'
          ? supabase.from('volunteer_profiles').select('*').eq('user_id', account.id).maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      supabase.from('family_connections').select('id, elderly_id, family_id, status').eq(account.role === 'family' ? 'family_id' : 'elderly_id', account.id),
      supabase.from('sos_alerts').select('*').order('created_at', { ascending: false }),
      supabase.from('volunteer_profiles').select('user_id, latitude, longitude, skills, verified, available, rating'),
    ])
    const results = [requestsResult, medicinesResult, notificationsResult, profileResult, connectionsResult, alertsResult, volunteersResult]
    const failure = results.find(result => result.error)
    if (failure) throw new Error(failure.error.message)

    const rows = [...(requestsResult.data || [])]
    const familyRows = connectionsResult.data || []
    const volunteerRows = volunteersResult.data || []
    const reportResult = account.role === 'admin'
      ? await supabase.from('user_reports').select('*').order('created_at', { ascending: false })
      : { data: [], error: null }
    if (reportResult.error) throw new Error(reportResult.error.message)
    const linkedIds = [...new Set([
      ...rows.map(request => request.elderly_id),
      ...(medicinesResult.data || []).map(medicine => medicine.elderly_id),
      ...rows.flatMap(request => (request.volunteer_assignments || []).map(assignment => assignment.volunteer_id)),
      ...familyRows.flatMap(connection => [connection.elderly_id, connection.family_id]),
      ...(alertsResult.data || []).map(alert => alert.elderly_id),
      ...volunteerRows.map(volunteer => volunteer.user_id),
      ...(reportResult.data || []).flatMap(report => [report.reporter_id, report.target_id]),
    ].filter(id => id !== account.id))]
    const adminUsersResult = account.role === 'admin'
      ? await supabase.from('users').select('id, full_name, role').order('full_name')
      : { data: [], error: null }
    if (adminUsersResult.error) throw new Error(adminUsersResult.error.message)
    const { data: linkedUsers, error: linkedUsersError } = linkedIds.length
      ? await supabase.from('users').select('id, full_name').in('id', linkedIds)
      : { data: [], error: null }
    if (linkedUsersError) throw new Error(linkedUsersError.message)
    const { data: ratingRows, error: ratingsError } = await supabase.from('ratings')
      .select('request_id, stars, comment, created_at')
      .eq(account.role === 'volunteer' ? 'volunteer_id' : 'author_id', account.id)
    if (ratingsError) throw new Error(ratingsError.message)
    const names = new Map((linkedUsers || []).map(item => [item.id, item.full_name]))
    for (const adminUser of adminUsersResult.data || []) names.set(adminUser.id, adminUser.full_name)
    const volunteerNames = new Map((volunteerRows || []).map(item => [item.user_id, names.get(item.user_id) || 'Verified volunteer']))
    const remoteRequests = rows.map(request => {
      const assignment = request.volunteer_assignments?.[0]
      return {
        id: request.id,
        category: request.category,
        description: request.description,
        location: request.location,
        date: new Date(request.requested_at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }),
        priority: request.priority,
        status: request.status,
        latitude: request.latitude,
        longitude: request.longitude,
        elderly: names.get(request.elderly_id) || (request.elderly_id === account.id ? account.name : 'Neighbor'),
        volunteerId: assignment?.volunteer_id,
        volunteer: assignment ? (volunteerNames.get(assignment.volunteer_id) || 'Verified volunteer') : '',
        createdAt: request.created_at,
      }
    })
    const remoteMedicines = (medicinesResult.data || []).map(item => ({
      id: item.id, name: item.name, dosage: item.dosage,
      elderly: account.role === 'elderly' ? account.name : names.get(item.elderly_id) || 'Family member',
      time: new Date(`2000-01-01T${item.reminder_time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      reminderTime: item.reminder_time, frequency: item.frequency, taken: Boolean(item.taken_at),
    }))
    const remoteVolunteers = volunteerRows.map(item => ({
      user_id: item.user_id,
      name: volunteerNames.get(item.user_id), initials: (volunteerNames.get(item.user_id) || 'CC').split(' ').map(part => part[0]).join('').slice(0, 2),
      skills: item.skills || [], distance: item.latitude != null && item.longitude != null ? 'Nearby' : 'Location unavailable', rating: Number(item.rating || 0).toFixed(1),
      verified: item.verified, available: item.available, lat: item.latitude, lng: item.longitude,
    }))
    const address = profileResult.data?.address
    const profile = {
      ...data.profile,
      address: address || '',
      age: profileResult.data?.age || '',
      medicalInformation: profileResult.data?.medical_information || '',
      emergencyName: profileResult.data?.emergency_contact_name || data.profile.emergencyName,
      emergencyPhone: profileResult.data?.emergency_contact_phone || '',
      language: profileResult.data?.preferred_language || data.profile.language,
      shareWithFamily: profileResult.data?.share_with_family ?? data.profile.shareWithFamily,
      phone: account.phone || '',
      latitude: profileResult.data?.latitude ?? null,
      longitude: profileResult.data?.longitude ?? null,
      ...(account.role === 'elderly' ? {} : { age: '', medicalInformation: '', emergencyName: '', emergencyPhone: '' }),
    }
    patchData({
      requests: remoteRequests,
      medicines: remoteMedicines,
      notifications: (notificationsResult.data || []).map(item => ({ id: item.id, title: item.title, detail: item.body, time: new Date(item.created_at).toLocaleString(), unread: !item.read_at })),
      familyConnections: familyRows.filter(connection => connection.status === 'accepted').map(connection => names.get(account.role === 'family' ? connection.elderly_id : connection.family_id)).filter(Boolean),
      familyInvites: familyRows.filter(connection => connection.status === 'pending').map(connection => ({
        id: connection.id,
        name: names.get(account.role === 'family' ? connection.elderly_id : connection.family_id) || 'Family member',
        email: account.role === 'elderly' ? '' : names.get(connection.elderly_id) || '',
        incoming: account.role === 'family',
      })),
      volunteers: remoteVolunteers,
      alerts: (alertsResult.data || []).map(alert => ({ id: alert.id, elderlyId: alert.elderly_id, elderly: names.get(alert.elderly_id) || (alert.elderly_id === account.id ? account.name : 'Family member'), status: alert.status, time: new Date(alert.created_at).toLocaleString(), location: alert.latitude == null ? 'Location not shared' : `${alert.latitude.toFixed(4)}, ${alert.longitude.toFixed(4)}` })),
      ratings: ratingRows || [],
      reports: (reportResult.data || []).map(report => ({
        ...report, reporter: names.get(report.reporter_id) || 'Community member',
        targetName: names.get(report.target_id) || 'Account',
      })),
      users: (adminUsersResult.data || []).map(adminUser => ({
        user_id: adminUser.id, name: adminUser.full_name, role: adminUser.role,
      })),
      profile,
      volunteerAvailable: profileResult.data?.available,
    })
    if (['elderly', 'volunteer'].includes(account.role) && Number.isFinite(profileResult.data?.latitude) && Number.isFinite(profileResult.data?.longitude)) {
      setLocation([profileResult.data.latitude, profileResult.data.longitude])
    }
  }

  async function signIn(email, password) {
    if (supabaseConfigured) {
      const { data: auth, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return notify(error.message, 'error')
      const { data: profile, error: profileError } = await supabase.from('users').select('id, full_name, role').eq('id', auth.user.id).single()
      if (profileError) return notify(`Your account profile could not be loaded: ${profileError.message}`, 'error')
      const account = { id: auth.user.id, name: profile.full_name, email, role: profile.role, phone: auth.user.user_metadata?.phone || '', demo: false }
      try { await hydrateRemoteAccount(account) } catch (loadError) { return notify(`Your account data could not be loaded: ${loadError.message}`, 'error') }
      setUser(account)
      openPage('dashboard')
      return notify(`Welcome back, ${profile.full_name || 'friend'}.`)
    }
    const normalizedEmail = email.trim().toLowerCase()
    const account = readLocalAccounts().find(item => item.email === normalizedEmail)
    if (!account) return notify('No local account exists with this email. Create an account first.', 'error')
    const passwordHash = await hashPassword(password)
    if (account.passwordHash !== passwordHash) return notify('The email or password is incorrect.', 'error')
    const localUser = { id: account.id, name: account.name, email: account.email, role: account.role, phone: account.phone, demo: true }
    const accountData = readData(`careconnect-data-local-${account.id}`)
    accountData.profile = { ...accountData.profile, ...account.profile }
    setData(accountData)
    setUser(localUser)
    openPage('dashboard')
    return notify(`Welcome back, ${account.name}.`)
  }

  async function createAccount(form) {
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) return notify('Use 8+ characters with at least one letter and one number.', 'error')
    if (!supabaseConfigured) {
      const normalizedEmail = form.email.trim().toLowerCase()
      const accounts = readLocalAccounts()
      if (accounts.some(account => account.email === normalizedEmail)) return notify('An account already exists with this email address.', 'error')
      const id = crypto.randomUUID()
      const account = {
        id,
        name: form.name.trim(),
        email: normalizedEmail,
        phone: form.phone.trim(),
        role: form.role,
        passwordHash: await hashPassword(form.password),
        profile: {
          phone: form.phone.trim(),
          address: form.address,
          emergencyName: form.emergencyName,
          emergencyPhone: form.emergencyPhone,
          language: 'en',
          shareWithFamily: form.role === 'elderly',
          age: form.age,
          skills: form.skills,
        },
      }
      localStorage.setItem('careconnect-accounts', JSON.stringify([...accounts, account]))
      const accountData = structuredClone(initialData)
      accountData.profile = { ...accountData.profile, ...account.profile }
      accountData.requests = []
      accountData.medicines = form.role === 'elderly' ? accountData.medicines : []
      accountData.notifications = [{ id: crypto.randomUUID(), title: 'Your local account is ready', detail: 'This account is saved on this device in demo mode.', time: 'Just now', unread: true }]
      accountData.familyConnections = []
      localStorage.setItem(`careconnect-data-local-${id}`, JSON.stringify(accountData))
      setData(accountData)
      setUser({ id, name: account.name, email: account.email, role: account.role, phone: account.phone, demo: true })
      openPage('dashboard')
      return notify('Your local demo account was created. It works on this device.')
    }
    const { data: auth, error } = await supabase.auth.signUp({ email: form.email, password: form.password, options: { data: {
      full_name: form.name, role: form.role, phone: form.phone, age: form.age, address: form.address,
      emergency_contact_name: form.emergencyName, emergency_contact_phone: form.emergencyPhone,
      skills: form.skills?.split(',').map(skill => skill.trim()).filter(Boolean) || [],
    } } })
    if (error) return notify(error.message, 'error')
    if (!auth.session) return notify('Check your email to confirm your account, then sign in.', 'success')
    const account = { id: auth.user.id, name: form.name, email: form.email, role: form.role, phone: form.phone, demo: false }
    try { await hydrateRemoteAccount(account) } catch (loadError) { notify(`Account created, but profile data could not be loaded: ${loadError.message}`, 'error') }
    setUser(account)
    openPage('dashboard')
    notify('Your account was created.')
  }

  async function logout() {
    if (supabaseConfigured && !user?.demo) {
      const { error } = await supabase.auth.signOut()
      if (error) return notify(`Could not safely sign out: ${error.message}`, 'error')
    }
    localStorage.removeItem('careconnect-data')
    setData(structuredClone(initialData))
    setUser(null)
    openPage('dashboard')
  }

  function signInDemo(account) {
    const demoData = readData(`careconnect-data-${account.role}`)
    if (account.role !== 'elderly') {
      demoData.profile = { phone: '', address: '', emergencyName: '', emergencyPhone: '', language: 'en', shareWithFamily: false }
      demoData.medicines = []
    }
    if (account.role === 'family') demoData.familyConnections = ['Lakshmi Rao']
    if (account.role === 'volunteer') demoData.familyConnections = []
    setData(demoData)
    setUser({ id: `demo-${account.role}`, name: account.name, email: account.email, role: account.role, demo: true })
    if (account.role === 'volunteer') patchData({ volunteerAvailable: true })
    openPage('dashboard')
    notify(`Welcome, ${account.name.split(' ')[0]}. You’re exploring demo data.`, 'info')
  }

  function useLocation() {
    if (!navigator.geolocation) return notify('Location services are not available in this browser.', 'error')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setLocation([coords.latitude, coords.longitude])
        if (supabaseConfigured && !user?.demo) {
          const table = role === 'volunteer' ? 'volunteer_profiles' : role === 'elderly' ? 'elderly_profiles' : null
          if (table) {
            const { error } = await supabase.from(table).update({ latitude: coords.latitude, longitude: coords.longitude }).eq('user_id', user.id)
            if (error) return notify(`Location is shown on this device but was not saved to your profile: ${error.message}`, 'error')
            patchData({ profile: { ...data.profile, latitude: coords.latitude, longitude: coords.longitude } })
          }
        }
        notify('Your current location is on the map.')
      },
      () => notify('Location permission was not granted. You can still use your saved address.', 'error'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function requestSOS() {
    if (!window.confirm('Send an emergency SOS alert? This will share your location if you allow it.')) return
    const send = async (coords = null) => {
      if (!supabaseConfigured || user?.demo) {
        setData(prev => ({ ...prev, alerts: [{ id: `DEMO-${Date.now()}`, status: 'Demo only — not sent', time: new Date().toLocaleString(), location: coords ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : 'Location not shared' }, ...prev.alerts] }))
        setModal({ type: 'sos-demo', location: Boolean(coords), emergencyName: data.profile.emergencyName, emergencyPhone: data.profile.emergencyPhone })
        return
      }
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/sos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
          body: JSON.stringify({ latitude: coords?.latitude, longitude: coords?.longitude }),
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'The SOS alert could not be sent.')
        setData(prev => ({ ...prev, alerts: [{ id: result.alert.id, status: result.familyNotified + result.volunteerNotified > 0 ? 'Sent' : 'Recorded — no recipients', time: new Date(result.alert.created_at).toLocaleString(), location: coords ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : 'Location not shared' }, ...prev.alerts] }))
        setModal({ type: result.familyNotified + result.volunteerNotified > 0 ? 'sos-sent' : 'sos-no-recipients', location: Boolean(coords), recipients: result.familyNotified, volunteers: result.volunteerNotified, emergencyName: data.profile.emergencyName, emergencyPhone: data.profile.emergencyPhone })
      } catch (error) {
        setModal({ type: 'sos-error', message: error.message, emergencyName: data.profile.emergencyName, emergencyPhone: data.profile.emergencyPhone })
      }
    }
    if (!navigator.geolocation) return send()
    navigator.geolocation.getCurrentPosition(({ coords }) => { setLocation([coords.latitude, coords.longitude]); send(coords) }, () => send(), { enableHighAccuracy: true, timeout: 8000 })
  }

  function addRequest(form) {
    const save = async () => {
      let id = `CC-${Math.floor(2000 + Math.random() * 8000)}`
      if (supabaseConfigured && !user?.demo) {
        const { data: created, error } = await supabase.from('assistance_requests').insert({
          elderly_id: user.id, category: form.category, description: form.description, location: form.location,
          latitude: location?.[0] ?? null, longitude: location?.[1] ?? null,
          requested_at: new Date(form.date).toISOString(), priority: form.priority,
        }).select('id, created_at').single()
        if (error) return notify(`Your request was not saved: ${error.message}`, 'error')
        id = created.id
      }
      const request = { ...form, id, date: new Date(form.date).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }), status: 'Pending', elderly: user?.name || 'Lakshmi Rao', volunteer: '', createdAt: new Date().toISOString() }
      setData(prev => ({ ...prev, requests: [request, ...prev.requests], notifications: [{ id: crypto.randomUUID(), title: 'Your request is on its way', detail: `${request.category} · ${request.location}`, time: 'Just now', unread: true }, ...prev.notifications] }))
      setModal(null)
      notify(`Request ${request.id} sent. We’ll keep you updated.`)
    }
    save()
  }

  function updateRequest(id, changes) {
    const save = async () => {
      if (supabaseConfigured && !user?.demo) {
        if (changes.status === 'Accepted' && role === 'volunteer') {
          const { error } = await supabase.rpc('accept_request', { request_uuid: id })
          if (error) return notify(`Request was not accepted: ${error.message}`, 'error')
        } else if (role === 'volunteer') {
          const { error } = await supabase.rpc('update_assigned_request', { request_uuid: id, next_status: changes.status })
          if (error) return notify(`Request status was not saved: ${error.message}`, 'error')
        } else {
          const { error } = await supabase.rpc('set_request_status', { request_uuid: id, next_status: changes.status })
          if (error) return notify(`Request status was not saved: ${error.message}`, 'error')
        }
      }
      setData(prev => ({
        ...prev,
        requests: prev.requests.map(item => item.id === id ? { ...item, ...changes } : item),
        notifications: [{ id: crypto.randomUUID(), title: `Request ${changes.status?.toLowerCase() || 'updated'}`, detail: id, time: 'Just now', unread: true }, ...prev.notifications],
      }))
      notify('Request updated.')
    }
    save()
  }

  async function passRequest(id) {
    if (supabaseConfigured && !user?.demo) {
      const { error } = await supabase.rpc('reject_request', { request_uuid: id })
      if (error) return notify(`Request was not passed on: ${error.message}`, 'error')
    }
    setData(previous => ({
      ...previous,
      requests: previous.requests.map(item => item.id === id ? { ...item, declinedBy: [...(item.declinedBy || []), user.id] } : item),
    }))
    notify('You passed on this request. It remains open for other volunteers.', 'info')
  }

  function addMedicine(medicine) {
    const save = async () => {
      let id = crypto.randomUUID()
      if (supabaseConfigured && !user?.demo) {
        const { data: created, error } = await supabase.from('medicine_reminders').insert({
          elderly_id: user.id, name: medicine.name, dosage: medicine.dosage,
          reminder_time: medicine.reminderTime, frequency: medicine.frequency,
        }).select('id').single()
        if (error) return notify(`Medicine reminder was not saved: ${error.message}`, 'error')
        id = created.id
      }
      setData(prev => ({ ...prev, medicines: [...prev.medicines, { ...medicine, id, taken: false }] }))
      setModal(null)
      notify(`${medicine.name} added to your reminders.`)
    }
    save()
  }

  function toggleMedicine(medicine) {
    const save = async () => {
      const taken = !medicine.taken
      if (supabaseConfigured && !user?.demo) {
        const { error } = await supabase.from('medicine_reminders').update({ taken_at: taken ? new Date().toISOString() : null }).eq('id', medicine.id)
        if (error) return notify(`Medicine status was not saved: ${error.message}`, 'error')
      }
      setData(prev => ({ ...prev, medicines: prev.medicines.map(item => item.id === medicine.id ? { ...item, taken } : item) }))
      notify(taken ? `${medicine.name} marked as taken.` : 'Reminder marked as not taken.')
    }
    save()
  }

  function changeLanguage() {
    const language = lang === 'en' ? 'kn' : 'en'
    const save = async () => {
      if (supabaseConfigured && !user?.demo && role === 'elderly') {
        const { error } = await supabase.from('elderly_profiles').update({ preferred_language: language }).eq('user_id', user.id)
        if (error) return notify(`Language preference was not saved: ${error.message}`, 'error')
      }
      if (role === 'family' || role === 'volunteer') {
        setUser(previous => ({ ...previous, preferredLanguage: language }))
      }
      patchData({ profile: { ...data.profile, language } })
    }
    save()
  }

  async function enableBrowserNotifications() {
    if (!('Notification' in window)) return notify('Browser notifications are not supported here.', 'error')
    const permission = await Notification.requestPermission()
    setNotificationPermission(permission)
    notify(permission === 'granted' ? 'Browser reminders are enabled while CareConnect is open.' : 'Browser notification permission was not granted.', permission === 'granted' ? 'success' : 'error')
  }

  async function updateProfile(profile) {
    if (supabaseConfigured && !user?.demo) {
      const { error: authError } = await supabase.auth.updateUser({ data: { phone: profile.phone } })
      if (authError) return notify(`Profile phone number was not saved: ${authError.message}`, 'error')
      const { error: userError } = await supabase.from('users').update({ full_name: profile.name, phone: profile.phone }).eq('id', user.id)
      if (userError) return notify(`Profile was not saved: ${userError.message}`, 'error')
      if (role === 'elderly') {
        const { error } = await supabase.from('elderly_profiles').update({
          age: profile.age ? Number(profile.age) : null, medical_information: profile.medicalInformation,
          address: profile.address, emergency_contact_name: profile.emergencyName,
          emergency_contact_phone: profile.emergencyPhone, share_with_family: profile.shareWithFamily,
        }).eq('user_id', user.id)
        if (error) return notify(`Profile contact information was not saved: ${error.message}`, 'error')
        const { error: sharingError } = await supabase.rpc('set_family_sharing', { next_shared: profile.shareWithFamily })
        if (sharingError) return notify(`Your profile was saved, but family sharing was not updated: ${sharingError.message}`, 'error')
      } else if (role === 'volunteer') {
        const { error } = await supabase.from('volunteer_profiles').update({ address: profile.address }).eq('user_id', user.id)
        if (error) return notify(`Volunteer profile was not saved: ${error.message}`, 'error')
      }
    }
    setUser(previous => ({ ...previous, name: profile.name, phone: profile.phone }))
    patchData({ profile })
    notify('Your profile was saved.')
  }

  async function setVolunteerAvailable() {
    const available = data.volunteerAvailable === false
    if (supabaseConfigured && !user?.demo) {
      if (available && !data.volunteers.some(volunteer => volunteer.user_id === user.id && volunteer.verified)) {
        return notify('Volunteer verification is required before you can accept requests.', 'error')
      }
      const { error } = await supabase.from('volunteer_profiles').update({ available }).eq('user_id', user.id)
      if (error) return notify(`Availability was not saved: ${error.message}`, 'error')
    }
    patchData({ volunteerAvailable: available })
    notify(available ? 'You’re now available for requests.' : 'You’re now unavailable.')
  }

  async function verifyVolunteer(volunteer) {
    if (volunteer.verified && !window.confirm(`Revoke verification for ${volunteer.name}?`)) return
    if (supabaseConfigured && !user?.demo) {
      const { error } = await supabase.rpc('set_volunteer_verification', { volunteer_uuid: volunteer.user_id, next_verified: !volunteer.verified })
      if (error) return notify(`Volunteer verification was not updated: ${error.message}`, 'error')
    }
    setData(previous => ({ ...previous, volunteers: previous.volunteers.map(item => item.name === volunteer.name ? { ...item, verified: !item.verified } : item) }))
    notify(volunteer.verified ? 'Volunteer verification reviewed.' : 'Volunteer verified.')
  }

  async function inviteFamilyMember(name, email) {
    if (!supabaseConfigured || user?.demo) {
      notify('Family invitations need a configured Supabase project and notification API. No invitation was sent.', 'error')
      return false
    }
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/family/invitations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ email }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The family invitation could not be sent.')
      patchData({ familyInvites: [{ id: result.connection.id, name, email, incoming: false }, ...data.familyInvites] })
      notify(result.emailSent ? `Invitation email sent to ${email}. They must accept before your accounts connect.` : `Connection invitation sent to ${email}.`)
      return true
    } catch (error) {
      notify(error instanceof TypeError ? 'Could not reach the invitation service. Start the API server and configure Supabase email.' : error.message, 'error')
      return false
    }
  }

  async function respondFamilyInvitation(invitation, status) {
    if (supabaseConfigured && !user?.demo) {
      const { error } = await supabase.rpc('set_family_connection_status', { connection_uuid: invitation.id, next_status: status })
      if (error) return notify(`The invitation was not updated: ${error.message}`, 'error')
    }
    setData(previous => ({
      ...previous,
      familyConnections: status === 'accepted' ? [...previous.familyConnections, invitation.name] : previous.familyConnections,
      familyInvites: previous.familyInvites.filter(item => item.id !== invitation.id),
    }))
    notify(status === 'accepted' ? `You’re connected with ${invitation.name}.` : 'Family invitation declined.', status === 'accepted' ? 'success' : 'info')
  }

  async function submitRating(requestId, volunteerId, rating) {
    if (supabaseConfigured && !user?.demo) {
      if (!volunteerId) return notify('This request has no volunteer assignment to rate.', 'error')
      const { error } = await supabase.from('ratings').insert({
        request_id: requestId, author_id: user.id, volunteer_id: volunteerId,
        stars: rating.stars, comment: rating.comment,
      })
      if (error) return notify(`Your rating was not saved: ${error.message}`, 'error')
    }
    patchData({ ratings: [...(data.ratings || []), { requestId, ...rating, createdAt: new Date().toISOString() }] })
    setModal(null)
    notify('Thank you for sharing your feedback.')
  }

  async function submitReport(target, report) {
    if (supabaseConfigured && !user?.demo) {
      if (!target.user_id) return notify('This account cannot be reported from this directory.', 'error')
      const { error } = await supabase.from('user_reports').insert({
        reporter_id: user.id, target_id: target.user_id, reason: report.reason, details: report.details,
      })
      if (error) return notify(`Your report was not submitted: ${error.message}`, 'error')
    }
    setData(previous => ({
      ...previous,
      reports: [...(previous.reports || []), {
        id: crypto.randomUUID(), reporter: user.name, targetName: target.name,
        reason: report.reason, details: report.details, status: 'Pending', created_at: new Date().toISOString(),
      }],
    }))
    setModal(null)
    notify(supabaseConfigured && !user?.demo ? 'Thank you. Your report was sent to the CareConnect team.' : 'Demo report saved locally. No report was sent to the CareConnect team.', 'info')
  }

  async function updateReport(report, status) {
    if (supabaseConfigured && !user?.demo) {
      const { error } = await supabase.from('user_reports').update({ status }).eq('id', report.id)
      if (error) return notify(`Report status was not saved: ${error.message}`, 'error')
    }
    setData(previous => ({ ...previous, reports: (previous.reports || []).map(item => item.id === report.id ? { ...item, status } : item) }))
    notify('Report status updated.')
  }

  function speakText(text, englishFallback = '') {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return
    window.speechSynthesis.cancel()
    const voices = window.speechSynthesis.getVoices()
    const exactKannadaVoice = lang === 'kn'
      ? voices.find(voice => voice.lang?.toLowerCase().replace('_', '-') === 'kn-in')
      : null
    const spokenText = lang === 'kn' && !exactKannadaVoice && englishFallback ? englishFallback : text
    const utterance = new SpeechSynthesisUtterance(spokenText)
    utterance.lang = lang === 'kn' && exactKannadaVoice ? 'kn-IN' : 'en-IN'
    utterance.rate = 0.88
    utterance.pitch = 1
    utterance.volume = 1
    const matchingVoice = window.speechSynthesis
      .getVoices()
      .find(voice => voice.lang?.toLowerCase().replace('_', '-') === utterance.lang)
      || window.speechSynthesis.getVoices().find(voice => voice.lang?.toLowerCase().startsWith(lang === 'kn' ? 'kn' : 'en'))
    if (matchingVoice) utterance.voice = matchingVoice
    window.speechSynthesis.speak(utterance)
  }

  function executeVoiceCommand(text) {
    const transcript = String(text ?? '')
      .trim()
      .toLowerCase()
      .replace(/[“”"'.,!?]/g, ' ')
      .replace(/\s+/g, ' ')
    setModal(null)
    if (transcript.includes('medicine') || transcript.includes('medicines') || transcript.includes('ಔಷಧಿ') || transcript.includes('ಮೆಡಿಸಿನ್') || transcript.includes('ಮದ್ದ')) {
      openPage('medicines')
      speakText(lang === 'kn' ? 'ಔಷಧಿ ಪುಟವನ್ನು ತೆರೆಯಲಾಗುತ್ತಿದೆ.' : 'Opening your medicine reminders.', 'Opening your medicine reminders.')
      notify(lang === 'kn' ? 'ಔಷಧಿ ಪುಟವನ್ನು ತೆರೆಯಲಾಗಿದೆ.' : 'Opening medicine reminders.', 'info')
    } else if (transcript.includes('volunteer') || transcript.includes('volunteers') || transcript.includes('ಸ್ವಯಂಸೇವಕ') || transcript.includes('ಸಹಾಯಕ')) {
      openPage('volunteers')
      speakText(lang === 'kn' ? 'ಹತ್ತಿರದ ಸ್ವಯಂಸೇವಕರನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.' : 'Showing nearby volunteers.', 'Showing nearby volunteers.')
      notify(lang === 'kn' ? 'ಹತ್ತಿರದ ಸ್ವಯಂಸೇವಕರು ತೆರೆಯಲಾಗಿದೆ.' : 'Opening nearby volunteers.', 'info')
    } else if (transcript.includes('status') || transcript.includes('request status') || transcript.includes('ಸ್ಥಿತಿ') || transcript.includes('ವಿನಂತಿ ಸ್ಥಿತಿ') || transcript.includes('ವಿನಂತಿಯ ಸ್ಥಿತಿ')) {
      openPage('requests')
      speakText(lang === 'kn' ? 'ನಿಮ್ಮ ವಿನಂತಿಯ ಸ್ಥಿತಿಯನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.' : 'Showing your request status.', 'Showing your request status.')
      notify(lang === 'kn' ? 'ವಿನಂತಿ ಸ್ಥಿತಿ ತೆರೆಯಲಾಗಿದೆ.' : 'Opening request status.', 'info')
    } else if (transcript.includes('request') || transcript.includes('help') || transcript.includes('ಸಹಾಯ') || transcript.includes('ವಿನಂತಿ ಮಾಡ')) {
      setModal({ type: 'request' })
      speakText(lang === 'kn' ? 'ಹೊಸ ಸಹಾಯ ವಿನಂತಿ ತೆರೆಯಲಾಗುತ್ತಿದೆ.' : 'Opening a new help request.', 'Opening a new help request.')
      notify(lang === 'kn' ? 'ಹೊಸ ಸಹಾಯ ವಿನಂತಿ ತೆರೆಯಲಾಗಿದೆ.' : 'Opening a new help request.', 'info')
    } else if (transcript.includes('sos') || transcript.includes('emergency') || transcript.includes('ತುರ್ತು')) {
      speakText(lang === 'kn' ? 'ತುರ್ತು SOS ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ.' : 'Starting emergency SOS.', 'Starting emergency SOS.')
      requestSOS()
    } else {
      const response = `I heard “${text}”. Please try a supported command.`
      notify(response, 'info')
      speakText(lang === 'kn' ? 'ಆದೇಶವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'I did not recognize that command. Please try again.')
    }
  }

  function startVoice(spokenText) {
    if (spokenText) {
      executeVoiceCommand(spokenText)
      setModal(null)
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setModal({ type: 'voice', listening: false })
      const message = lang === 'kn'
        ? 'ಮೈಕ್ರೋಫೋನ್ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ.'
        : 'Microphone recognition is unavailable. Type or tap a command instead.'
      notify(message, 'info')
      speakText(message)
      return
    }
    setModal({ type: 'voice', listening: true })
    const recognition = new SpeechRecognition()
    recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN'
    recognition.interimResults = false
    recognition.continuous = false
    recognition.maxAlternatives = 3
    recognition.onstart = () => {
      const message = lang === 'kn' ? 'ಕೇಳುತ್ತಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಆದೇಶವನ್ನು ಹೇಳಿ.' : 'Listening. Please say a command.'
      setModal({ type: 'voice', listening: true })
      notify(message, 'info')
      speakText(message)
    }
    recognition.onresult = event => {
      const alternatives = Array.from(event.results?.[0] || [])
      const transcript = alternatives
        .map(alternative => String(alternative?.transcript || '').trim())
        .find(Boolean)
        || String(event.results?.[0]?.[0]?.transcript || '').trim()
      executeVoiceCommand(transcript)
    }
    recognition.onnomatch = () => {
      const message = lang === 'kn' ? 'ಆದೇಶವನ್ನು ಕೇಳಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : 'I could not recognize the command. Please try again.'
      setModal({ type: 'voice', listening: false })
      notify(message, 'error')
      speakText(message)
    }
    recognition.onerror = event => {
      setModal({ type: 'voice', listening: false })
      const message = lang === 'kn'
        ? event.error === 'not-allowed'
          ? 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನೀಡಲಾಗಿಲ್ಲ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ.'
          : event.error === 'no-speech'
            ? 'ಧ್ವನಿ ಕೇಳಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ.'
            : 'ಆದೇಶವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
        : event.error === 'not-allowed'
          ? 'Microphone permission was not granted. Allow microphone access or use typed commands instead.'
          : event.error === 'no-speech'
            ? 'No voice was heard. Please try again or use typed commands.'
            : 'I couldn’t hear that clearly. Please try again or use a typed command.'
      notify(message, 'error')
      speakText(message)
    }
    recognition.onend = () => {
      setModal(previous => previous?.type === 'voice' ? { ...previous, listening: false } : previous)
    }
    try {
      recognition.start()
      notify('Listening…', 'info')
    } catch {
      setModal({ type: 'voice', listening: false })
      notify(lang === 'kn' ? 'ಮೈಕ್ರೋಫೋನ್ ಪ್ರಾರಂಭಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ.' : 'Could not start the microphone. Use typed commands instead.', 'error')
    }
  }

  if (!user) return <AuthScreen t={t} mode={authMode} setMode={setAuthMode} onSignIn={signIn} onRegister={createAccount} onDemo={signInDemo} notify={notify} notice={notice} />

  const greeting = user.name?.split(' ')[0] || 'friend'
  const navTitle = (key) => t[key] || key

  return (
    <div className={`app-shell ${mobileOpen ? 'mobile-open' : ''}`}>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); openPage('dashboard') }}>
          <span className="brand-symbol"><HeartHandshake size={24} strokeWidth={2.2} /></span>
          <span><strong>careconnect</strong><small>Here for you, every day</small></span>
        </a>
        <div className="workspace-label">{t.dashboardFor}</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map(key => {
            const Icon = icons[key] || Home
            const count = key === 'notifications' ? data.notifications.filter(n => n.unread).length : 0
            return <button key={key} className={`nav-item ${page === key ? 'active' : ''}`} onClick={() => openPage(key)}>
              <Icon size={19} strokeWidth={1.8} /><span>{navTitle(key)}</span>{count > 0 && <b className="nav-count">{count}</b>}
            </button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setDark(!dark)}>{dark ? <Sun size={19} /> : <Moon size={19} />}<span>{dark ? t.light : t.dark}</span></button>
          <button className="nav-item" onClick={() => setModal({ type: 'voice' })}><Volume2 size={19} /><span>{t.voice}</span><span className="voice-indicator" /></button>
          <div className="sidebar-profile">
            <Avatar initials={user.name?.split(' ').map(s => s[0]).join('').slice(0, 2)} />
            <div className="profile-identity"><strong>{user.name}</strong><small>{user.demo ? 'Demo account' : roles[role]}</small></div>
            <button className="icon-button" onClick={logout} aria-label={t.logout} title={t.logout}><LogOut size={17} /></button>
          </div>
          <div className="privacy-note"><ShieldCheck size={15} /> Your information stays private</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button menu-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu"><Menu size={22} /></button>
          <div className="breadcrumb"><span>{t.dashboardFor}</span><ChevronRight size={15} /><strong>{navTitle(page)}</strong></div>
          <label className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} aria-label={t.search} />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}<kbd>⌘ K</kbd></label>
          <button className="language-button" onClick={changeLanguage}><Languages size={17} /><span>{lang === 'en' ? 'EN' : 'ಕನ್ನಡ'}</span></button>
          <button className="top-avatar" onClick={() => openPage('profile')} aria-label="Open profile"><Avatar initials={user.name?.split(' ').map(s => s[0]).join('').slice(0, 2)} /></button>
        </header>

        <div className="page-container">
              {page === 'dashboard' && <Dashboard role={role} greeting={greeting} data={data} t={t} onPage={openPage} onRequest={category => setModal({ type: 'request', category })} onSOS={requestSOS} onAccept={id => updateRequest(id, { status: 'Accepted', volunteer: user.name })} onToggleMedicine={toggleMedicine} onVoice={startVoice} onLocate={useLocation} location={location} />}
              {page === 'requests' && <RequestsPage role={role} requests={data.requests} ratings={data.ratings || []} filter={filter} setFilter={setFilter} search={search} t={t} onRequest={() => setModal({ type: 'request' })} onUpdate={updateRequest} onReject={passRequest} onRate={request => setModal({ type: 'rating', request })} user={user} />}
              {page === 'volunteers' && <VolunteersPage volunteers={data.volunteers.map(v => ({ ...v, available: user.role === 'volunteer' && user.name === v.name ? data.volunteerAvailable !== false : v.available }))} data={data} t={t} role={role} onLocate={useLocation} location={location} onToggle={setVolunteerAvailable} onReport={volunteer => setModal({ type: 'report', target: volunteer })} />}
          {page === 'medicines' && <MedicinesPage medicines={data.medicines} role={role} t={t} onAdd={() => setModal({ type: 'medicine' })} onToggle={toggleMedicine} />}
          {page === 'family' && <FamilyPage role={role} connections={data.familyConnections} invitations={data.familyInvites || []} requests={data.requests} profile={data.profile} t={t} onConnect={inviteFamilyMember} onAccept={invitation => respondFamilyInvitation(invitation, 'accepted')} onDecline={invitation => respondFamilyInvitation(invitation, 'rejected')} />}
          {page === 'notifications' && <NotificationsPage notifications={data.notifications} alerts={data.alerts} t={t} onRead={async () => {
            const unread = data.notifications.filter(n => n.unread)
            if (supabaseConfigured && !user.demo && unread.length) {
              const { error } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).in('id', unread.map(n => n.id))
              if (error) return notify(`Notifications were not marked as read: ${error.message}`, 'error')
            }
            patchData({ notifications: data.notifications.map(n => ({ ...n, unread: false })) })
          }} />}
          {page === 'profile' && <ProfilePage user={user} profile={data.profile} t={t} onSave={updateProfile} />}
          {page === 'settings' && <SettingsPage profile={data.profile} dark={dark} setDark={setDark} onLanguage={changeLanguage} onEnableNotifications={enableBrowserNotifications} notificationPermission={notificationPermission} t={t} />}
          {page === 'admin' && <AdminPage data={data} t={t} onVerify={verifyVolunteer} onUpdate={updateRequest} onUpdateReport={updateReport} onReport={account => setModal({ type: 'report', target: account })} />}
          {page === 'help' && <HelpPage t={t} onVoice={startVoice} />}
          {notice && <Toast notice={notice} onClose={() => setNotice(null)} />}
        </div>
      </main>
      {modal && <Modal type={modal.type} details={modal} t={t} lang={lang} data={data} onClose={() => setModal(null)} onRequest={addRequest} onMedicine={addMedicine} onRating={submitRating} onReport={submitReport} onVoice={startVoice} />}
    </div>
  )
}

function AuthScreen({ t, mode, setMode, onSignIn, onRegister, onDemo, notify, notice }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'elderly', age: '', address: '', emergencyName: '', emergencyPhone: '', skills: '' })
  const [busy, setBusy] = useState(false)
  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  const submit = async (event) => {
    event.preventDefault()
    if (mode === 'register') {
      if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return notify('Add your name and a valid email address.', 'error')
    } else if (!/^\S+@\S+\.\S+$/.test(form.email) || (mode !== 'forgot' && !form.password)) return notify('Enter a valid email address and password.', 'error')
    setBusy(true)
    try {
      if (mode === 'register') await onRegister(form)
      else if (mode === 'forgot') {
        if (!supabaseConfigured) {
          const account = readLocalAccounts().find(item => item.email === form.email.trim().toLowerCase())
          return notify(account ? 'Local accounts have no email reset service. Use the account password or create a new account.' : 'No local account exists with this email.', account ? 'info' : 'error')
        }
        const { error } = await supabase.auth.resetPasswordForEmail(form.email)
        if (error) notify(error.message, 'error')
        else notify('Password reset link sent. Check your email.')
      } else await onSignIn(form.email, form.password)
    } finally { setBusy(false) }
  }
  return (
    <div className="auth-shell">
      <section className="auth-visual">
        <div className="auth-visual-top"><a className="brand brand-light" href="#"><span className="brand-symbol"><HeartHandshake size={24} /></span><span><strong>careconnect</strong><small>Here for you, every day</small></span></a><span className="demo-badge"><i />Community care, reimagined</span></div>
        <div className="auth-hero-copy">
          <div className="eyebrow"><span /> PEOPLE FIRST. ALWAYS.</div>
          <h1>{t.signInTitle}</h1>
          <p>{t.signInText} A kind neighbor, a helping hand, and the people who care about you — all connected.</p>
          <div className="auth-stats"><div><strong>Right nearby</strong><span>Community volunteers</span></div><div><strong>Always connected</strong><span>Family, every step</span></div></div>
        </div>
        <div className="auth-visual-footer"><span><ShieldCheck size={16} /> Designed with your privacy in mind</span><span>Made for a more caring community <Heart size={14} fill="currentColor" /></span></div>
        <div className="decorative-orb orb-one" /><div className="decorative-orb orb-two" />
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><HeartHandshake size={25} /> careconnect</div>
          <span className="form-eyebrow">{mode === 'register' ? 'A PLACE FOR EVERYONE' : mode === 'forgot' ? 'ACCOUNT RECOVERY' : 'WELCOME TO CARECONNECT'}</span>
          <h2>{mode === 'register' ? t.register : mode === 'forgot' ? t.forgot : t.signIn}</h2>
          <p className="auth-subtitle">{mode === 'register' ? 'A little care makes a big difference.' : 'Your community is just a moment away.'}</p>
          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && <>
              <label>{t.name}<input value={form.name} onChange={e => update('name', e.target.value)} placeholder="e.g. Lakshmi Rao" autoComplete="name" required /></label>
              <label>{t.role}<select value={form.role} onChange={e => update('role', e.target.value)}>{Object.entries(roleLabels).filter(([value]) => value !== 'admin').map(([value, label]) => <option key={value} value={value}>{t[label]}</option>)}</select></label>
              <label>{t.phone}<input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+91 98765 43210" type="tel" /></label>
              {form.role !== 'family' && <label>Your address<input value={form.address} onChange={e => update('address', e.target.value)} placeholder="Your neighborhood or full address" required /></label>}
              {form.role === 'elderly' && <> 
                <label>Age<input value={form.age} onChange={e => update('age', e.target.value)} type="number" min="50" max="120" required /></label>
                <label>Emergency contact name<input value={form.emergencyName} onChange={e => update('emergencyName', e.target.value)} required /></label>
                <label>Emergency contact phone<input value={form.emergencyPhone} onChange={e => update('emergencyPhone', e.target.value)} type="tel" required /></label>
              </>}
              {form.role === 'volunteer' && <label>Services and skills<input value={form.skills} onChange={e => update('skills', e.target.value)} placeholder="e.g. Grocery shopping, hospital visits" required /></label>}
            </>}
            <label>{t.email}<input value={form.email} onChange={e => update('email', e.target.value)} type="email" placeholder="you@example.com" autoComplete="email" required /></label>
            {mode !== 'forgot' && <label>{t.password}<input value={form.password} onChange={e => update('password', e.target.value)} type="password" placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={mode === 'register' ? 8 : 1} /></label>}
            {mode === 'login' && <button className="forgot-link" type="button" onClick={() => setMode('forgot')}>{t.forgot}</button>}
            <button type="submit" className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? t.createAccount : mode === 'forgot' ? 'Send reset link' : t.signIn}<ArrowRight size={17} /></button>
          </form>
          {mode === 'login' && <>
            <div className="auth-divider"><span>OR EXPLORE A DEMO</span></div>
            <div className="demo-heading"><strong>{t.demoLabel}</strong><span>{t.demoText}</span></div>
            <div className="demo-account-list">{demoAccounts.map(account => <button key={account.role} className="demo-account" onClick={() => onDemo(account)}><Avatar initials={account.initials} /><span><strong>{account.name}</strong><small>{t[roleLabels[account.role]] || roles[account.role]}</small></span><ArrowRight size={15} /></button>)}</div>
          </>}
          {mode !== 'login' && <p className="auth-switch">{mode === 'register' ? t.haveAccount : ''} <button onClick={() => setMode('login')}>{t.back}</button></p>}
          {mode === 'login' && <p className="auth-switch">{t.noAccount} <button onClick={() => setMode('register')}>{t.createAccount}</button></p>}
          {notice && <Toast notice={notice} onClose={() => {}} />}
          {!supabaseConfigured && <div className="setup-callout"><Shield size={16} /><span><strong>Demo mode</strong> · Supabase isn’t configured. Demo data stays on this device; emergency alerts are not sent.</span></div>}
        </div>
        <footer className="auth-footer">By continuing, you agree to our <button onClick={() => notify('Terms and privacy information will be available when your organization configures them.', 'info')}>Terms</button> and <button onClick={() => notify('Terms and privacy information will be available when your organization configures them.', 'info')}>Privacy Policy</button>.</footer>
      </section>
    </div>
  )
}

function Dashboard({ role, greeting, data, t, onPage, onRequest, onSOS, onAccept, onToggleMedicine, onVoice, onLocate, location }) {
  const isVolunteer = role === 'volunteer'
  const isFamily = role === 'family'
  const isAdmin = role === 'admin'
  const active = data.requests.filter(r => !['Completed', 'Cancelled'].includes(r.status))
  const upcoming = data.medicines.find(m => !m.taken)
  const ownVolunteer = data.volunteers.find(volunteer => volunteer.name?.startsWith(greeting))
  const ownRatings = (data.ratings || []).filter(rating => !rating.volunteer_id || rating.volunteer_id === ownVolunteer?.user_id)
  const averageRating = ownRatings.length ? (ownRatings.reduce((sum, rating) => sum + Number(rating.stars), 0) / ownRatings.length).toFixed(1) : ownVolunteer?.rating || '—'
  return (
    <div className="dashboard-page">
      <div className="welcome-row">
        <div><span className="eyebrow"><span /> YOUR COMMUNITY IS HERE</span><h1>{role === 'elderly' ? `${t.welcome.split(',')[0]}, ${greeting}` : `Good morning, ${greeting}`}<span className="welcome-sparkle"> ✳</span></h1><p>{role === 'elderly' ? t.subtitle : isVolunteer ? 'A little time from you can mean the world to someone.' : isFamily ? 'Stay close, even when you’re far away.' : 'Here’s a snapshot of your CareConnect community.'}</p></div>
        <div className="welcome-actions">{role === 'elderly' && <><button className="button button-soft" onClick={() => onRequest()}><Plus size={18} /> {t.requestHelp}</button><button className="button button-sos" onClick={onSOS}><Zap size={18} fill="currentColor" /> {t.sos}</button></>}</div>
      </div>

      {(role === 'elderly' || isFamily) && <div className="hero-banner">
        <div className="hero-copy"><span className="hero-kicker"><ShieldCheck size={14} /> A LITTLE HELP, RIGHT ON TIME</span><h2>{isFamily ? 'Care feels closer from here.' : t.goodHands}</h2><p>{isFamily ? 'Your family can follow requests, medicines and check-ins in one reassuring place.' : 'Trusted people in your neighborhood are ready when you need a hand.'}</p><button className="button hero-button" onClick={() => onPage(isFamily ? 'family' : 'volunteers')}>{isFamily ? t.seeFamily : 'Meet your community'}<ArrowRight size={16} /></button></div>
        <div className="hero-art" aria-hidden="true"><div className="hero-circle circle-back" /><div className="hero-circle circle-front"><HeartHandshake size={58} strokeWidth={1.3} /></div><div className="art-sparkle">✳</div><span className="hero-leaf">✦</span></div>
      </div>}

      {(isVolunteer || isAdmin) && <div className="volunteer-welcome">
        <div className="volunteer-welcome-icon"><HeartHandshake size={25} /></div><div><strong>{isAdmin ? 'A stronger community starts here.' : 'Your kindness makes a difference.'}</strong><span>{isAdmin ? 'Check in on your community and keep care moving.' : 'A neighbor nearby could use your help today.'}</span></div><button className="button button-primary button-small" onClick={() => onPage(isAdmin ? 'admin' : 'requests')}>{isAdmin ? 'Open admin' : 'Explore requests'}<ArrowRight size={15} /></button>
      </div>}

      <div className="stats-grid">
        <Card className="stat-card"><span className="stat-icon stat-blue"><HeartHandshake size={19} /></span><span className="stat-label">{isVolunteer ? 'Requests nearby' : isAdmin ? 'Active requests' : t.pending}</span><strong>{active.length.toString().padStart(2, '0')}</strong><span className="stat-foot"><i className="green-dot" /> {active.length ? 'Care is on its way' : 'All caught up'}</span></Card>
        <Card className="stat-card"><span className="stat-icon stat-green"><ShieldCheck size={19} /></span><span className="stat-label">{t.trusted}</span><strong>{data.volunteers.filter(v => v.available && v.verified).length.toString().padStart(2, '0')}</strong><span className="stat-foot"><i className="green-dot" /> Verified & nearby</span></Card>
        <Card className="stat-card"><span className="stat-icon stat-peach">{isVolunteer ? <span className="rating-stat-star">★</span> : <Pill size={19} />}</span><span className="stat-label">{isVolunteer ? 'Your community rating' : isFamily ? 'Medicine reminders' : t.medicine}</span><strong className="stat-time">{isVolunteer ? averageRating : isFamily ? upcoming?.time || 'Private' : upcoming?.time || 'All done!'}</strong><span className="stat-foot">{isVolunteer ? (ownRatings.length ? `${ownRatings.length} feedback entries` : 'From your profile rating') : isFamily ? upcoming?.name || 'Only shared reminders appear' : upcoming ? upcoming.name : 'You’re right on track'}</span></Card>
      </div>

      <div className="content-grid">
        <div className="main-column">
          {role === 'elderly' && <Card className="quick-card">
            <div className="section-head"><div><span className="eyebrow">HERE WHEN YOU NEED US</span><h3>{t.quickHelp}</h3></div><button className="text-link" onClick={() => onPage('requests')}>{t.allRequests}<ArrowRight size={15} /></button></div>
            <div className="quick-actions">
              {[
                { icon: Pill, title: 'Medicine pickup', desc: 'Pharmacy & prescriptions', tint: 'mint', category: 'Medicine delivery' },
                { icon: ShoppingIcon, title: 'Grocery shopping', desc: 'Everyday essentials', tint: 'peach', category: 'Grocery shopping' },
                { icon: CalendarDays, title: 'Hospital visit', desc: 'Someone by your side', tint: 'lavender', category: 'Hospital visit' },
                { icon: Navigation, title: 'A ride somewhere', desc: 'Safe, thoughtful transport', tint: 'sky', category: 'Transportation' },
              ].map(({ icon: Icon, title, desc, tint, category }) => <button key={title} className="quick-action" onClick={() => onRequest(category)}><span className={`quick-icon ${tint}`}><Icon size={21} /></span><strong>{title}</strong><small>{desc}</small><ChevronRight className="quick-arrow" size={16} /></button>)}
            </div>
          </Card>}

          <Card className="requests-card">
            <div className="section-head"><div><span className="eyebrow">WE’RE ON IT</span><h3>{role === 'volunteer' ? 'Requests in your neighborhood' : 'Your recent requests'}</h3></div><button className="text-link" onClick={() => onPage('requests')}>{t.allRequests}<ArrowRight size={15} /></button></div>
            {data.requests.slice(0, 3).map(req => <div className="request-row" key={req.id}><span className={`request-icon ${req.category.includes('Medicine') ? 'mint' : req.category.includes('Grocery') ? 'peach' : 'lavender'}`}>{req.category.includes('Medicine') ? <Pill size={19} /> : req.category.includes('Grocery') ? <ShoppingIcon size={19} /> : <CalendarDays size={19} />}</span><div className="request-info"><strong>{req.category}</strong><span><MapPin size={13} />{req.location} · {req.date}</span></div><Status>{req.status}</Status>{isVolunteer && req.status === 'Pending' && <button className="button button-primary button-small" onClick={() => onAccept(req.id)}>{t.accept}</button>}<button className="icon-button row-arrow" onClick={() => onPage('requests')} aria-label="View request"><ChevronRight size={18} /></button></div>)}
            {!data.requests.length && <EmptyState text={t.noResults} />}
          </Card>
        </div>
        <div className="side-column">
          {isVolunteer ? <Card className="medicine-card"><div className="side-card-head"><span className="side-icon peach"><Heart size={19} /></span><span className="side-caption">KINDNESS GOES BOTH WAYS</span></div><h3>Community feedback</h3><p>{averageRating === '—' ? 'Your first visit is a chance to make someone’s day.' : `★ ${averageRating} · ${ownVolunteer?.rating ? 'from your profile rating' : 'from completed visits'}`}</p><div className="rating-history">{ownRatings.slice(0, 3).map((item, index) => <div key={item.request_id || item.created_at || index}><span>★ {item.stars}/5</span><small>{item.comment || 'A neighbor appreciated your help.'}</small></div>)}</div><button className="button button-dark" onClick={() => onPage('requests')}>See nearby requests <ArrowRight size={15} /></button></Card> : <Card className="medicine-card"><div className="side-card-head"><span className="side-icon mint"><Pill size={19} /></span><span className="side-caption">A GENTLE REMINDER</span><button className="icon-button" onClick={() => onPage('medicines')} aria-label="Open medicines"><ArrowRight size={17} /></button></div><h3>{upcoming?.name || (isFamily ? 'Medicines are private' : 'You’re all caught up')}</h3><p>{upcoming ? `${upcoming.dosage} · ${upcoming.time}` : isFamily ? 'Reminders only appear here when shared.' : 'No more medicines for today.'}</p>{role === 'elderly' ? <button className="button button-dark" onClick={() => upcoming && onToggleMedicine(upcoming)} disabled={!upcoming}>{upcoming ? t.markTaken : 'See schedule'}<Check size={16} /></button> : <button className="button button-dark" onClick={() => onPage('medicines')}>{role === 'family' ? 'View shared reminders' : 'View schedule'}<ArrowRight size={15} /></button>}<button className="text-link side-bottom-link" onClick={() => onPage('medicines')}>{role === 'family' ? 'Manage sharing in your family’s settings' : 'View your schedule'} <ArrowRight size={14} /></button></Card>}
          <Card className="community-card"><div className="section-head"><div><span className="eyebrow">{t.nearby.toUpperCase()}</span><h3>Kind people, close by</h3></div><button className="icon-button" onClick={() => onPage('volunteers')} aria-label={t.viewMap}><ArrowRight size={17} /></button></div><div className="nearby-list">{data.volunteers.filter(v => v.available).slice(0, 2).map(v => <div className="nearby-person" key={v.name}><Avatar initials={v.initials} /><div><strong>{v.name}</strong><span><span className="verified-inline"><ShieldCheck size={12} /> Verified</span> · {v.distance}</span></div><span className="rating">★ {v.rating}</span></div>)}</div><button className="text-link community-link" onClick={() => onPage('volunteers')}>Meet everyone nearby <ArrowRight size={14} /></button></Card>
          {role === 'elderly' && <button className="family-note" onClick={() => onPage('family')}><span className="family-note-icon"><Heart size={19} /></span><span><strong>{t.familyTitle}</strong><small>{t.familyText}</small></span><ChevronRight size={18} /></button>}
        </div>
      </div>

      <div className="bottom-tools"><button onClick={onVoice}><span className="tool-icon voice-tool"><Volume2 size={18} /></span><span><strong>{t.voice}</strong><small>{t.voiceHelp}</small></span><ArrowRight size={17} /></button><button onClick={onLocate}><span className="tool-icon location-tool"><MapPin size={18} /></span><span><strong>Your location</strong><small>{location ? `${location[0].toFixed(3)}, ${location[1].toFixed(3)}` : 'Share your location to find nearby help'}</small></span><ArrowRight size={17} /></button></div>
    </div>
  )
}

function ShoppingIcon({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>
}

function PageHeader({ eyebrow, title, subtitle, action }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>
}

function RequestsPage({ role, requests, ratings, filter, setFilter, search, t, onRequest, onUpdate, onReject, onRate, user }) {
  const volunteer = role === 'volunteer'
  const relevant = requests.filter(req => (!search || `${req.category} ${req.description} ${req.location} ${req.id}`.toLowerCase().includes(search.toLowerCase())) &&
    (filter === 'All' || req.status === filter) && (!volunteer || (['Pending', 'Volunteer Assigned', 'Accepted', 'In Progress'].includes(req.status) && !req.declinedBy?.includes(user.id))))
  const filters = ['All', 'Pending', 'Volunteer Assigned', 'In Progress', 'Completed']
  return <div className="inner-page">
    <PageHeader eyebrow="CARE, KEEPING YOU IN THE LOOP" title={volunteer ? 'Requests near you' : t.requests} subtitle={volunteer ? 'Find a neighbor who could use a helping hand.' : 'A little update, every step of the way.'} action={!volunteer && role !== 'admin' ? <button className="button button-primary" onClick={onRequest}><Plus size={17} />{t.requestHelp}</button> : null} />
    <div className="filter-bar">{filters.map(item => <button key={item} className={`filter-pill ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item === 'All' ? t.all : item}</button>)}</div>
    <div className="request-list">{relevant.map(req => <Card key={req.id} className="request-detail-card"><div className="request-detail-top"><span className="request-icon mint"><HeartHandshake size={19} /></span><div className="request-info"><strong>{req.category}</strong><span>{req.id} · Requested by {req.elderly}</span></div><Status>{req.status}</Status></div><p className="request-description">{req.description}</p><div className="request-metadata"><span><MapPin size={15} />{req.location}</span><span><CalendarDays size={15} />{req.date}</span><span className={`priority priority-${req.priority.toLowerCase()}`}><i />{req.priority} priority</span></div>
      {req.volunteer && <div className="assigned-person"><Avatar initials={req.volunteer.split(' ').map(s => s[0]).join('')} /><span>Helping you: <strong>{req.volunteer}</strong></span><span className="verified-inline"><ShieldCheck size={13} /> Verified</span></div>}
      <div className="request-card-actions">
        {volunteer && req.status === 'Pending' && <><button className="button button-primary button-small" onClick={() => onUpdate(req.id, { status: 'Accepted', volunteer: user.name })}>{t.accept}</button><button className="button button-outline button-small" onClick={() => onReject(req.id)}>Pass for now</button><a className="button button-outline button-small" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(req.location)}`}><Navigation size={15} /> Navigate</a></>}
        {volunteer && ['Accepted', 'Volunteer Assigned', 'In Progress'].includes(req.status) && <><button className="button button-primary button-small" onClick={() => onUpdate(req.id, { status: req.status === 'In Progress' ? 'Completed' : 'In Progress' })}>{req.status === 'In Progress' ? 'Mark complete' : 'Start helping'}</button><a className="button button-outline button-small" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(req.location)}`}><Navigation size={15} /> Navigate</a></>}
        {!volunteer && role === 'elderly' && ['Pending', 'Volunteer Assigned'].includes(req.status) && <button className="button button-outline button-small" onClick={() => window.confirm(t.confirmCancel) && onUpdate(req.id, { status: 'Cancelled' })}>{t.cancelRequest}</button>}
        {!volunteer && ['elderly', 'family'].includes(role) && req.status === 'Completed' && req.volunteer && !ratings.some(rating => rating.request_id === req.id || rating.requestId === req.id) && <button className="button button-outline button-small" onClick={() => onRate(req)}>Rate your volunteer</button>}
        <span className="request-date"><Clock3 size={14} />{new Date(req.createdAt).toLocaleDateString()}</span>
      </div>
    </Card>)}</div>
    {!relevant.length && <Card className="empty-card"><EmptyState text={t.noResults} /></Card>}
  </div>
}

function VolunteersPage({ volunteers, data, t, role, onLocate, location, onToggle, onReport }) {
  const [onlyAvailable, setOnlyAvailable] = useState(true)
  const [skillFilter, setSkillFilter] = useState('All')
  const [query, setQuery] = useState('')
  const isMyVolunteer = role === 'volunteer'
  const allSkills = ['All', ...new Set(volunteers.flatMap(v => v.skills))]
  const distanceFromYou = (volunteer) => {
    if (!location || !Number.isFinite(volunteer.lat) || !Number.isFinite(volunteer.lng)) return null
    const radians = value => value * Math.PI / 180
    const [lat1, lon1] = location
    const dLat = radians(volunteer.lat - lat1)
    const dLon = radians(volunteer.lng - lon1)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(volunteer.lat)) * Math.sin(dLon / 2) ** 2
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  }
  const filtered = volunteers.filter(v => (!onlyAvailable || v.available) && (skillFilter === 'All' || v.skills.includes(skillFilter)) && `${v.name} ${v.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase()) && (distanceFromYou(v) == null || distanceFromYou(v) <= 20))
  return <div className="inner-page">
    <PageHeader eyebrow="KINDNESS, JUST AROUND THE CORNER" title={isMyVolunteer ? 'Your volunteer profile' : 'Your nearby community'} subtitle={isMyVolunteer ? 'Show your availability and see where a little help is needed.' : 'Verified, thoughtful people who are ready to lend a hand.'} action={isMyVolunteer ? <button className={`button ${data.volunteerAvailable === false ? 'button-primary' : 'button-outline'}`} onClick={onToggle}><span className={`availability-dot ${data.volunteerAvailable === false ? 'offline' : ''}`} />{data.volunteerAvailable === false ? t.makeAvailable : t.makeUnavailable}</button> : <button className="button button-outline" onClick={onLocate}><MapPin size={16} /> Use my location</button>} />
    <div className="volunteer-layout">
      <Card className="volunteer-map-card"><div className="section-head"><div><span className="eyebrow">LIVE NEIGHBORHOOD VIEW</span><h3>Good people, close by</h3></div><span className="live-badge"><i /> {location ? 'Your location' : 'Sample area'}</span></div><Suspense fallback={<div className="map-loading">Loading the community map…</div>}><NeighborhoodMap volunteers={volunteers} location={location} onLocate={onLocate} /></Suspense></Card>
      <div className="volunteer-list-panel"><div className="volunteer-filter-tools"><label className="inline-search"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Name or skill" /></label><label className="toggle-filter"><input type="checkbox" checked={onlyAvailable} onChange={e => setOnlyAvailable(e.target.checked)} /><span className="toggle-switch" />{t.available}</label></div><div className="skill-filters">{allSkills.map(skill => <button key={skill} className={`filter-pill ${skill === skillFilter ? 'selected' : ''}`} onClick={() => setSkillFilter(skill)}>{skill === 'All' ? t.all : skill}</button>)}</div>
        <div className="volunteer-list">{filtered.map(v => <Card className="volunteer-card" key={v.name}><Avatar initials={v.initials} className="volunteer-avatar" /><div className="volunteer-info"><div className="volunteer-name"><strong>{v.name}</strong>{v.verified && <span className="verified-inline"><ShieldCheck size={13} /> {t.verified}</span>}</div><span className="volunteer-skills">{v.skills.join(' · ')}</span><span className="volunteer-meta"><MapPin size={13} />{distanceFromYou(v) == null ? v.distance : `${distanceFromYou(v).toFixed(1)} km`}<span>★ {v.rating}</span></span></div><span className={`availability-pill ${v.available ? 'online' : ''}`}><i />{v.available ? 'Available' : t.unavailable}</span>{role !== 'admin' && role !== 'volunteer' && <button className="icon-button volunteer-report" onClick={() => onReport(v)} aria-label={`Report ${v.name}`} title="Report volunteer"><Shield size={15} /></button>}</Card>)}</div>
        {!filtered.length && <Card className="empty-card"><EmptyState text="No matching volunteers. Try a different filter." /></Card>}
      </div>
    </div>
    {!isMyVolunteer && <p className="data-note"><ShieldCheck size={15} /> Demo volunteers and distances are sample data. Enable Supabase and location to connect your real community.</p>}
  </div>
}

function MedicinesPage({ medicines, role, t, onAdd, onToggle }) {
  const sorted = [...medicines].sort((a, b) => a.time.localeCompare(b.time))
  const viewOnly = role !== 'elderly'
  return <div className="inner-page">
    <PageHeader eyebrow="A LITTLE CARE, RIGHT ON TIME" title={t.medicines} subtitle={role === 'family' ? medicines.length ? 'Reminders shared with you by your family member.' : 'Medicine reminders are private unless your family member chooses to share.' : 'Your schedule, made simple. You’re doing great.'} action={!viewOnly && <button className="button button-primary" onClick={onAdd}><Plus size={17} />{t.addMedicine}</button>} />
    <div className="medicine-summary"><span className="summary-icon"><CalendarDays size={20} /></span><div><strong>Today’s schedule</strong><span>{medicines.filter(m => m.taken).length} of {medicines.length} reminders taken</span></div><div className="progress-track"><span style={{ width: `${medicines.length ? medicines.filter(m => m.taken).length / medicines.length * 100 : 0}%` }} /></div><span className="progress-number">{medicines.filter(m => m.taken).length}/{medicines.length}</span></div>
    <div className="medicine-timeline">{sorted.map((medicine, index) => <div className="timeline-item" key={medicine.id}><div className="timeline-rail"><span className={`timeline-dot ${medicine.taken ? 'is-taken' : ''}`}>{medicine.taken ? <Check size={14} /> : <Pill size={14} />}</span>{index < sorted.length - 1 && <span className="timeline-line" />}</div><Card className="medicine-item"><div className="medicine-item-time"><Clock3 size={15} />{medicine.time}</div><div className="medicine-item-info"><strong>{medicine.name}</strong><span>{medicine.dosage} · {medicine.frequency}</span></div>{viewOnly ? <Status>{medicine.taken ? t.taken : 'Upcoming'}</Status> : <button className={`button ${medicine.taken ? 'button-outline' : 'button-primary'} button-small`} onClick={() => onToggle(medicine)}>{medicine.taken ? <><Check size={15} />{t.taken}</> : t.markTaken}</button>}</Card></div>)}</div>
    <div className="privacy-callout"><Shield size={18} /><span><strong>Your health information is yours.</strong> Medicine reminders are private. Family members see them only when you choose to share. Reminders are checked while the app is open; background and missed-dose family alerts need a scheduled notification service.</span></div>
  </div>
}

function FamilyPage({ role, connections, invitations, requests, profile, t, onConnect, onAccept, onDecline }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const elderly = role === 'elderly'
  const family = role === 'family'
  return <div className="inner-page"><PageHeader eyebrow="THE PEOPLE WHO CARE ABOUT YOU" title={elderly ? t.family : family ? 'Someone you love, a little closer' : t.family} subtitle={elderly ? 'Choose who can check in and see your updates.' : 'Follow the connections you have chosen.'} action={elderly && <button className="button button-primary" onClick={() => document.getElementById('connect-family')?.scrollIntoView({ behavior: 'smooth' })}><Plus size={16} /> Connect someone</button>} />
    {elderly || family ? <div className="family-layout">
      <div className="family-members">
        {connections.map((contact, index) => <Card className="family-member-card" key={`${contact}-${index}`}><div className="family-member-head"><Avatar initials={contact.split(' ').map(v => v[0]).join('')} className="large-avatar" /><div><strong>{contact}</strong><span>{elderly ? 'Family member' : 'Your loved one'} · Connected</span></div><span className="connected-pill"><i /> Connected</span></div><div className="family-permissions"><span><CheckCircle2 size={16} /> Requests and their status</span><span><CheckCircle2 size={16} /> Emergency updates</span><span><CheckCircle2 size={16} /> Medicine reminders {elderly && <small>· private</small>}</span></div>{family && <><h4>Latest updates</h4>{requests.slice(0, 3).map(req => <div className="family-request-row" key={req.id}><span>{req.category}</span><Status>{req.status}</Status></div>)}</>}<button className="text-link" onClick={() => window.alert('Contact details are private. Ask your connected family member to share a phone number with you.') }><MessageCircle size={15} /> Contact {contact.split(' ')[0]} <ArrowRight size={14} /></button></Card>)}
        {!connections.length && <Card className="empty-card"><EmptyState text={elderly ? 'No family members are connected yet.' : 'No family connections yet. Accept an invitation to get started.'} /></Card>}
        {invitations.filter(invitation => !invitation.incoming).map(invitation => <Card className="family-member-card" key={invitation.id}><div className="family-member-head"><Avatar initials={invitation.name.split(' ').map(v => v[0]).join('')} className="large-avatar" /><div><strong>{invitation.name}</strong><span>Invitation sent to {invitation.email || 'family'} · Waiting for acceptance</span></div><span className="availability-pill">Pending</span></div></Card>)}
        {invitations.filter(invitation => invitation.incoming).map(invitation => <Card className="family-member-card" key={invitation.id}><div className="family-member-head"><Avatar initials={invitation.name.split(' ').map(v => v[0]).join('')} className="large-avatar" /><div><strong>{invitation.name}</strong><span>Invited you to connect</span></div><button className="button button-outline button-small" onClick={() => onDecline(invitation)}>Decline</button><button className="button button-primary button-small" onClick={() => onAccept(invitation)}><Check size={14} /> Accept</button></div></Card>)}
      </div>
      {elderly && <Card className="connect-card" id="connect-family"><span className="side-icon lavender"><Users size={20} /></span><h3>Bring family a little closer</h3><p>Send an invitation by email. Your family member must accept before any updates are shared.</p><form onSubmit={async event => { event.preventDefault(); if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) return; if (await onConnect(name.trim(), email.trim())) { setName(''); setEmail('') } }}><label>Their name<input value={name} onChange={event => setName(event.target.value)} placeholder="e.g. Priya Rao" required /></label><label>Their email address<input value={email} onChange={event => setEmail(event.target.value)} type="email" placeholder="priya@example.com" required /></label><button className="button button-primary" type="submit"><Send size={15} /> Send invitation</button></form><span className="demo-hint"><ShieldCheck size={14} /> Email delivery needs Supabase Auth email settings and the API server.</span></Card>}
      {family && <Card className="connect-card"><span className="side-icon peach"><ShieldCheck size={20} /></span><h3>Your privacy, your choice</h3><p>You can see request updates after your loved one chooses to share them. Emergency SOS alerts are sent to connected family members.</p></Card>}
    </div> : <Card className="empty-card"><EmptyState text="Family connections are available to older adults and family members." /></Card>}
    {elderly && <Card className="emergency-contact"><span className="side-icon peach"><Zap size={18} /></span><div><span className="eyebrow">YOUR EMERGENCY CONTACT</span><strong>{profile.emergencyName || 'Not added yet'}</strong><span>{profile.emergencyPhone || 'Add a trusted contact in your profile.'}</span></div><button className="button button-outline button-small" onClick={() => window.location.href = `tel:${profile.emergencyPhone?.replace(/[^+\d]/g, '') || ''}`} disabled={!profile.emergencyPhone}>Call now <ArrowRight size={15} /></button></Card>}
  </div>
}

function NotificationsPage({ notifications, alerts, t, onRead }) {
  useEffect(() => { onRead() }, [])
  return <div className="inner-page"><PageHeader eyebrow="A KIND UPDATE, WHEN IT MATTERS" title={t.notifications} subtitle="The latest from your helpers, family and daily reminders." action={<button className="button button-outline" onClick={onRead}><Check size={16} /> Mark all read</button>} />
    <div className="notification-list">{notifications.map(note => <Card className={`notification-item ${note.unread ? 'unread' : ''}`} key={note.id}><span className={`notification-icon ${note.title.toLowerCase().includes('medicine') ? 'peach' : 'mint'}`}>{note.title.toLowerCase().includes('medicine') ? <Pill size={18} /> : <Bell size={18} />}</span><div className="notification-info"><strong>{note.title}</strong><span>{note.detail}</span><small><Clock3 size={13} />{note.time}</small></div>{note.unread && <span className="unread-dot" />}</Card>)}
      {alerts.map(alert => <Card className="notification-item" key={alert.id}><span className="notification-icon sos-notification"><Zap size={18} /></span><div className="notification-info"><strong>Emergency alert · {alert.status}</strong><span>{alert.location}</span><small><Clock3 size={13} />{alert.time}</small></div></Card>)}
      {!notifications.length && !alerts.length && <Card className="empty-card"><EmptyState text={t.noResults} /></Card>}</div>
    <p className="data-note"><Bell size={15} /> {supabaseConfigured ? 'Live notifications require Realtime enabled for the notifications table in Supabase.' : 'Demo notifications are sample updates saved on this device.'}</p>
  </div>
}

function ProfilePage({ user, profile, t, onSave }) {
  const [form, setForm] = useState({ name: user.name, phone: profile.phone, address: profile.address, age: profile.age, medicalInformation: profile.medicalInformation, emergencyName: profile.emergencyName, emergencyPhone: profile.emergencyPhone, shareWithFamily: profile.shareWithFamily })
  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  return <div className="inner-page"><PageHeader eyebrow="A LITTLE ABOUT YOU" title={t.profile} subtitle="Keep your details current so we can be there when you need us." />
    <Card className="profile-card"><div className="profile-card-heading"><Avatar initials={user.name.split(' ').map(s => s[0]).join('').slice(0, 2)} className="profile-photo" /><div><strong>{form.name}</strong><span>{roles[user.role]} · {user.email}</span></div></div><form className="profile-form" onSubmit={e => { e.preventDefault(); onSave({ ...profile, ...form }) }}>
      <label>{t.name}<input value={form.name} onChange={e => set('name', e.target.value)} required /></label><label>{t.phone}<input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} /></label><label className="full-field">{t.location}<input value={form.address} onChange={e => set('address', e.target.value)} /></label>
      {user.role === 'elderly' && <><label>Age<input type="number" min="50" max="120" value={form.age || ''} onChange={e => set('age', e.target.value)} /></label><label className="full-field">Medical information (optional)<textarea rows="3" value={form.medicalInformation || ''} onChange={e => set('medicalInformation', e.target.value)} placeholder="Share only what you choose to." /></label></>}
      {user.role === 'elderly' && <><div className="form-divider full-field"><span>EMERGENCY CONTACT</span></div><label>Contact name<input value={form.emergencyName} onChange={e => set('emergencyName', e.target.value)} /></label><label>Contact phone<input value={form.emergencyPhone} onChange={e => set('emergencyPhone', e.target.value)} type="tel" /></label>
      <label className="share-toggle full-field"><span><strong>Share updates with family</strong><small>Let connected family members see your requests and medicine reminders.</small></span><input type="checkbox" checked={form.shareWithFamily} onChange={e => set('shareWithFamily', e.target.checked)} /></label></>}
      <div className="full-field profile-form-actions"><span><Shield size={15} /> Your health details are never shared without permission.</span><button className="button button-primary" type="submit"><Check size={16} /> Save changes</button></div>
    </form></Card>
    <p className="data-note">Profile photo uploads are not available in this version. Add private storage to your Supabase project before enabling photo uploads.</p>
  </div>
}

function SettingsPage({ profile, dark, setDark, onLanguage, onEnableNotifications, notificationPermission, t }) {
  return <div className="inner-page"><PageHeader eyebrow="MAKE IT YOURS" title={t.settings} subtitle="Comfortable, simple and just how you like it." />
    <Card className="settings-card"><div className="setting-row"><span className="setting-icon"><Moon size={20} /></span><span className="setting-text"><strong>Appearance</strong><small>A softer screen for every time of day.</small></span><button className="button button-outline button-small" onClick={() => setDark(!dark)}>{dark ? t.light : t.dark}</button></div>
      <div className="setting-row"><span className="setting-icon"><Languages size={20} /></span><span className="setting-text"><strong>{t.language}</strong><small>Choose the language you feel at home in.</small></span><button className="button button-outline button-small" onClick={onLanguage}>{profile.language === 'en' ? t.english : t.kannada}<ChevronDown size={15} /></button></div>
      <div className="setting-row"><span className="setting-icon"><Bell size={20} /></span><span className="setting-text"><strong>Medicine notifications</strong><small>Get reminder notifications while CareConnect is open.</small></span><button className="button button-outline button-small" onClick={onEnableNotifications} disabled={notificationPermission === 'granted'}>{notificationPermission === 'granted' ? 'Enabled' : notificationPermission === 'denied' ? 'Blocked in browser' : 'Enable'}</button></div>
      <div className="setting-row"><span className="setting-icon"><Volume2 size={20} /></span><span className="setting-text"><strong>Voice assistance</strong><small>Speak to find requests, medicines and nearby help.</small></span><span className="settings-support">Built into your browser</span></div>
      <div className="setting-row"><span className="setting-icon"><ShieldCheck size={20} /></span><span className="setting-text"><strong>Your privacy</strong><small>Your information is only shared with the people you choose.</small></span><span className="settings-support">You're in control</span></div>
    </Card>
    <div className="setup-callout settings-setup"><Shield size={18} /><span><strong>{supabaseConfigured ? 'Supabase connected' : 'Demo mode is active'}</strong> · {supabaseConfigured ? 'Your account is connected to your Supabase project.' : 'Add your Supabase keys to enable real accounts and database-backed storage.'}</span></div>
  </div>
}

function AdminPage({ data, t, onVerify, onUpdate, onUpdateReport, onReport }) {
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const visibleRequests = data.requests.filter(request => (filter === 'All' || request.status === filter) && `${request.category} ${request.description} ${request.location} ${request.elderly}`.toLowerCase().includes(search.toLowerCase()))
  const [userFilter, setUserFilter] = useState('All')
  const [userSearch, setUserSearch] = useState('')
  const visibleUsers = (data.users || []).filter(account => (userFilter === 'All' || account.role === userFilter) && `${account.name} ${account.role}`.toLowerCase().includes(userSearch.toLowerCase()))
  const [reportFilter, setReportFilter] = useState('All')
  const visibleReports = (data.reports || []).filter(report => reportFilter === 'All' || report.status === reportFilter)
  return <div className="inner-page"><PageHeader eyebrow="CARE, AT A GLANCE" title="Community overview" subtitle="A thoughtful community starts with being there for one another." />
    <div className="admin-stats"><Card><span>Assistance requests</span><strong>{data.requests.length}</strong><small>{data.requests.filter(request => !['Completed', 'Cancelled'].includes(request.status)).length} active</small></Card><Card><span>Registered users</span><strong>{data.users?.length ?? (supabaseConfigured ? 0 : '—')}</strong><small>{data.users ? `${data.users.filter(account => account.role === 'elderly').length} older adults` : 'Connect Supabase for live totals'}</small></Card><Card><span>Verified volunteers</span><strong>{data.volunteers.filter(v => v.verified).length}</strong><small>{data.volunteers.filter(v => v.verified && v.available).length} currently available</small></Card><Card><span>Emergency alerts</span><strong>{data.alerts.length}</strong><small>{data.alerts.filter(alert => alert.status === 'recorded' || alert.status === 'Recorded — no recipients').length} recorded alerts</small></Card></div>
    <Card className="admin-table-card"><div className="section-head"><div><span className="eyebrow">YOUR COMMUNITY</span><h3>Account directory</h3></div><span className="demo-table-note">{data.users?.length ?? 'Sample'} accounts · names and roles only</span></div><div className="admin-toolbar"><label className="inline-search"><Search size={15} /><input value={userSearch} onChange={event => setUserSearch(event.target.value)} placeholder="Search accounts" /></label><select value={userFilter} onChange={event => setUserFilter(event.target.value)} aria-label="Filter accounts">{['All', 'elderly', 'family', 'volunteer', 'admin'].map(accountRole => <option key={accountRole} value={accountRole}>{accountRole === 'All' ? 'All roles' : roles[accountRole]}</option>)}</select></div>{visibleUsers.map(account => <div className="admin-request-row" key={account.user_id}><div><strong>{account.name}</strong><span>{roles[account.role] || account.role} · Private contact information is hidden</span></div><span className="verification-tag"><Shield size={14} /> Account</span><button className="button button-outline button-small" onClick={() => onReport(account)}>Report account</button></div>)}{!visibleUsers.length && <EmptyState text={data.users ? 'No matching accounts.' : 'Live user accounts are available when Supabase is configured.'} />}</Card>
    <Card className="admin-table-card"><div className="section-head"><div><span className="eyebrow">COMMUNITY CARE</span><h3>Recent assistance requests</h3></div><span className="demo-table-note">{supabaseConfigured ? 'Connected account data' : 'Demo/sample data'}</span></div><div className="admin-toolbar"><label className="inline-search"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search requests" /></label><select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter requests">{['All', 'Pending', 'Volunteer Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled'].map(status => <option key={status}>{status}</option>)}</select></div>{visibleRequests.map(req => <div className="admin-request-row" key={req.id}><div><strong>{req.category}</strong><span>{req.id} · {req.elderly} · {req.location}</span></div><Status>{req.status}</Status><select value={req.status} onChange={e => onUpdate(req.id, { status: e.target.value })} aria-label={`Update status for ${req.id}`}>{['Pending', 'Volunteer Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled'].map(status => <option key={status}>{status}</option>)}</select></div>)}{!visibleRequests.length && <EmptyState text={t.noResults} />}</Card>
    <Card className="admin-table-card"><div className="section-head"><div><span className="eyebrow">TRUST BUILT TOGETHER</span><h3>Volunteer verification</h3></div></div>{data.volunteers.map(v => <div className="admin-request-row" key={v.name}><div className="admin-volunteer-name"><Avatar initials={v.initials} /><span><strong>{v.name}</strong><span>{v.skills.join(' · ')}</span></span></div><span className={`verification-tag ${v.verified ? '' : 'unverified'}`}><ShieldCheck size={14} />{v.verified ? 'Verified' : 'Needs review'}</span><button className="button button-outline button-small" onClick={() => onVerify(v)}>{v.verified ? 'Revoke verification' : 'Verify volunteer'}</button></div>)}</Card>
        <Card className="admin-table-card"><div className="section-head"><div><span className="eyebrow">EMERGENCY CHECK-IN</span><h3>SOS alert history</h3></div><span className="demo-table-note">No emergency-services dispatch</span></div>{data.alerts.map(alert => <div className="admin-request-row" key={alert.id}><div><strong>{alert.elderly || 'Emergency alert'}</strong><span>{alert.id} · {alert.time} · {alert.location}</span></div><span className={`verification-tag ${alert.status === 'sent' || alert.status === 'Sent' ? '' : 'unverified'}`}><Zap size={14} />{alert.status}</span></div>)}{!data.alerts.length && <EmptyState text="No SOS alerts are recorded." />}</Card>
    <Card className="admin-table-card"><div className="section-head"><div><span className="eyebrow">KEEPING EVERYONE SAFE</span><h3>Community reports</h3></div><label className="admin-report-filter"><span>{data.reports?.length || 0} reports</span><select value={reportFilter} onChange={event => setReportFilter(event.target.value)} aria-label="Filter reports">{['All', 'Pending', 'Reviewed', 'Resolved', 'Dismissed'].map(status => <option key={status}>{status}</option>)}</select></label></div>{visibleReports.map(report => <div className="admin-request-row report-row" key={report.id}><div><strong>{report.targetName} · {report.reason}</strong><span>Reported by {report.reporter} · {report.details || 'No additional details'}</span></div><select aria-label={`Report status: ${report.id}`} value={report.status} onChange={event => onUpdateReport(report, event.target.value)}>{['Pending', 'Reviewed', 'Resolved', 'Dismissed'].map(status => <option key={status}>{status}</option>)}</select></div>)}{!visibleReports.length && <div className="empty-state"><span><ShieldCheck size={19} /></span><p>No {reportFilter === 'All' ? '' : `${reportFilter.toLowerCase()} `}reports to review.</p></div>}</Card>
    <div className="data-note"><ShieldCheck size={15} /> Counts reflect the data available to this account. Demo counts are sample data, not live community totals.</div>
  </div>
}

function HelpPage({ t, onVoice }) {
  const [open, setOpen] = useState(null)
  const items = [
    ['How do I ask for help?', 'Select “Request help” from your dashboard. Choose what you need, add a location and a convenient time, then send your request. You can follow every update under My requests.'],
    ['How do I contact a family member?', 'Open My family to see your connected contacts. Your emergency contact details are shown there too.'],
    ['How does the emergency button work?', 'SOS needs a configured Supabase project. In demo mode, no alert is sent. In live mode, the server records the alert and creates in-app notifications for connected family. Call your local emergency services if you need urgent help.'],
    ['How can I use voice assistance?', 'Tap “Talk to CareConnect” and allow microphone access. Try “open my medicines,” “find volunteers,” “request help,” “send SOS,” or “check request status.” Browser and language support may vary.'],
    ['Can volunteers accept my request?', 'Only verified volunteers should be able to help. Your requests show their status and who is helping you.'],
  ]
  return <div className="inner-page"><PageHeader eyebrow="WE’RE HERE IF YOU NEED US" title={t.help} subtitle="A little guidance, whenever you need it." action={<button className="button button-primary" onClick={onVoice}><Volume2 size={17} /> Talk to CareConnect</button>} />
    <div className="help-layout"><Card className="faq-card"><div className="section-head"><div><span className="eyebrow">A FEW HELPFUL ANSWERS</span><h3>Frequently asked questions</h3></div></div>{items.map(([q, a], index) => <div className={`faq-item ${open === index ? 'faq-open' : ''}`} key={q}><button onClick={() => setOpen(open === index ? null : index)}><strong>{q}</strong><ChevronDown size={18} /></button>{open === index && <p>{a}</p>}</div>)}</Card><Card className="help-contact"><span className="help-contact-icon"><MessageCircle size={23} /></span><h3>Need a real person?</h3><p>Contact the CareConnect team or call someone you trust. For emergencies, always use your local emergency number.</p><a className="button button-outline" href="mailto:help@careconnect.example"><Send size={15} /> Email support</a><span className="demo-hint">Email is a placeholder until your organization configures a support address.</span></Card></div>
  </div>
}

function Modal({ type, details, t, lang, data, onClose, onRequest, onMedicine, onRating, onReport, onVoice }) {
  const [form, setForm] = useState({ category: details.category || categories[0], description: '', location: data.profile?.address || '', date: '', priority: 'Medium' })
  const [medicine, setMedicine] = useState({ name: '', dosage: '', time: '08:00', frequency: 'Every day' })
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [report, setReport] = useState({ reason: 'Safety concern', details: '' })
  const [permission, setPermission] = useState('')
  const [voiceText, setVoiceText] = useState('')
  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }))
  if (type.startsWith('sos-')) return <div className="modal-backdrop" onClick={onClose}><div className="modal-card sos-result" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><span className={`sos-result-icon ${type === 'sos-sent' ? 'sos-success' : type === 'sos-demo' || type === 'sos-no-recipients' ? 'sos-demo' : 'sos-failure'}`}>{type === 'sos-sent' ? <CheckCircle2 size={28} /> : type === 'sos-demo' || type === 'sos-no-recipients' ? <Shield size={28} /> : <Zap size={28} />}</span><h2>{type === 'sos-sent' ? 'SOS recorded' : type === 'sos-demo' ? 'Demo mode — no alert sent' : type === 'sos-no-recipients' ? 'SOS recorded — no recipients' : 'SOS could not be confirmed'}</h2><p>{type === 'sos-demo' ? 'No emergency notification was sent. Configure Supabase and the backend to enable real family notifications. If you need immediate help, call your local emergency services.' : type === 'sos-sent' ? `Your alert was recorded. In-app notifications were created for ${details.recipients ? `${details.recipients} connected family member${details.recipients === 1 ? '' : 's'}` : ''}${details.recipients && details.volunteers ? ' and ' : ''}${details.volunteers ? `${details.volunteers} nearby volunteer${details.volunteers === 1 ? '' : 's'}` : ''}. This does not contact emergency services.` : type === 'sos-no-recipients' ? 'The alert was recorded, but no registered family or nearby volunteers were notified. Contact your emergency contact or local emergency services directly.' : details.message}</p><div className="sos-contact-card"><span className="side-icon peach"><Zap size={17} /></span><span><strong>{details.emergencyName || 'Emergency contact'}</strong><small>{details.emergencyPhone || 'Add a trusted contact in your profile. For immediate help, call local emergency services.'}</small></span>{details.emergencyPhone && <a className="button button-outline button-small" href={`tel:${details.emergencyPhone.replace(/[^+\d]/g, '')}`}>Call now</a>}</div><button className="button button-primary modal-submit" onClick={onClose}>Close</button></div></div>
  if (type === 'request') return <div className="modal-backdrop" onClick={onClose}><div className="modal-card" onClick={e => e.stopPropagation()}><div className="modal-heading"><span className="modal-icon mint"><HeartHandshake size={22} /></span><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><span className="eyebrow">WE’RE RIGHT HERE</span><h2>{t.newRequest}</h2><p>Tell us a little about what would make today easier.</p></div><form className="modal-form" onSubmit={e => { e.preventDefault(); if (!form.description.trim() || !form.location.trim() || !form.date) return; onRequest({ ...form }) }}>
    <label>{t.category}<select value={form.category} onChange={e => set('category', e.target.value)}>{categories.map(category => <option key={category} value={category}>{category}</option>)}</select></label><label>{t.description}<textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="For example, which items or where you’re going…" rows="3" required /></label><label>{t.location}<input value={form.location} onChange={e => set('location', e.target.value)} required /></label><div className="form-row"><label>{t.date}<input type="datetime-local" value={form.date} onChange={e => set('date', e.target.value)} required /></label><label>{t.priority}<select value={form.priority} onChange={e => set('priority', e.target.value)}>{['Low', 'Medium', 'High', 'Emergency'].map(priority => <option key={priority} value={priority}>{t[priority.toLowerCase()]}</option>)}</select></label></div><div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>{t.cancel}</button><button className="button button-primary" type="submit"><Send size={16} />{t.submitRequest}</button></div></form></div></div>
  if (type === 'medicine') return <div className="modal-backdrop" onClick={onClose}><div className="modal-card compact-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><span className="modal-icon mint"><Pill size={22} /></span><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><span className="eyebrow">A GENTLE REMINDER</span><h2>{t.addMedicine}</h2><p>Your reminders are private and saved on this device.</p></div><form className="modal-form" onSubmit={e => { e.preventDefault(); if (!medicine.name.trim() || !medicine.dosage.trim()) return; onMedicine({ ...medicine, reminderTime: medicine.time, time: new Date(`2000-01-01T${medicine.time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }) }}><label>Medicine name<input value={medicine.name} onChange={e => setMedicine(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g. Vitamin D3" required /></label><label>Dosage<input value={medicine.dosage} onChange={e => setMedicine(prev => ({ ...prev, dosage: e.target.value }))} placeholder="e.g. 1 tablet · 500 mg" required /></label><div className="form-row"><label>Time<input type="time" value={medicine.time} onChange={e => setMedicine(prev => ({ ...prev, time: e.target.value }))} required /></label><label>Frequency<select value={medicine.frequency} onChange={e => setMedicine(prev => ({ ...prev, frequency: e.target.value }))}>{['Every day', 'Twice a day', 'Weekly', 'As needed'].map(value => <option key={value}>{value}</option>)}</select></label></div><div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>{t.cancel}</button><button className="button button-primary" type="submit"><Plus size={16} />{t.addMedicine}</button></div></form></div></div>
  if (type === 'rating') return <div className="modal-backdrop" onClick={onClose}><div className="modal-card compact-modal" onClick={e => e.stopPropagation()}><div className="modal-heading"><span className="modal-icon peach"><Heart size={22} /></span><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><span className="eyebrow">KINDNESS GOES BOTH WAYS</span><h2>How was {details.request.volunteer}?</h2><p>Your feedback helps neighbors find thoughtful, trusted care.</p></div><form className="modal-form" onSubmit={event => { event.preventDefault(); onRating(details.request.id, details.request.volunteerId, { stars: rating, comment }) }}><div className="rating-picker" role="radiogroup" aria-label="Volunteer rating">{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value === 1 ? '' : 's'}`} className={value <= rating ? 'rating-star selected' : 'rating-star'} onClick={() => setRating(value)}>★</button>)}</div><label>Share a few words (optional)<textarea value={comment} onChange={event => setComment(event.target.value)} maxLength={2000} rows="3" placeholder="What did you appreciate?" /></label><div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>{t.cancel}</button><button className="button button-primary" type="submit"><Check size={16} /> Send rating</button></div></form></div></div>
  if (type === 'report') return <div className="modal-backdrop" onClick={onClose}><div className="modal-card compact-modal" onClick={event => event.stopPropagation()}><div className="modal-heading"><span className="modal-icon peach"><Shield size={21} /></span><button className="modal-close" onClick={onClose} aria-label="Close"><X size={20} /></button><span className="eyebrow">HELP KEEP CARE CONNECTED</span><h2>Report {details.target.name}</h2><p>Your report is private and will be reviewed by an administrator.</p></div><form className="modal-form" onSubmit={event => { event.preventDefault(); onReport(details.target, report) }}><label>Reason<select value={report.reason} onChange={event => setReport(previous => ({ ...previous, reason: event.target.value }))}>{['Safety concern', 'Inappropriate behavior', 'Incorrect information', 'Other concern'].map(reason => <option key={reason}>{reason}</option>)}</select></label><label>What happened?<textarea rows="4" maxLength={2000} value={report.details} onChange={event => setReport(previous => ({ ...previous, details: event.target.value }))} placeholder="Share only what is needed for us to review your report." required /></label><div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>{t.cancel}</button><button className="button button-primary" type="submit"><Shield size={15} /> Submit report</button></div></form></div></div>
  if (type === 'voice') {
    const kannada = lang === 'kn'
    const listeningText = kannada ? 'ಕೇಳುತ್ತಿದೆ… ದಯವಿಟ್ಟು ಈಗ ಮಾತನಾಡಿ.' : 'Listening… Please speak now.'
    const readyText = kannada ? 'ಸಿದ್ಧವಾಗಿದೆ — ಕೇಳಲು ಪ್ರಾರಂಭಿಸಿ ಅಥವಾ ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ.' : 'Ready — start listening or type a command.'
    return <div className="modal-backdrop" onClick={onClose}><div className="modal-card compact-modal voice-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={onClose} aria-label={kannada ? 'ಮುಚ್ಚಿ' : 'Close'}><X size={20} /></button><span className="voice-modal-icon"><Volume2 size={27} /></span><span className="eyebrow">{kannada ? 'ನಿಮ್ಮ ಧ್ವನಿ, ನಿಮ್ಮ ಆಯ್ಕೆ' : 'YOUR VOICE, YOUR CHOICE'}</span><h2>{t.voice}</h2><p>{t.voiceHelp}</p><div className="voice-command-list">{(kannada
      ? ['“ಸಹಾಯ ಕೇಳಿ”', '“ನನ್ನ ಔಷಧಿ”', '“ತುರ್ತು SOS”', '“ಸ್ವಯಂಸೇವಕರನ್ನು ಹುಡುಕಿ”', '“ವಿನಂತಿಯ ಸ್ಥಿತಿ”']
      : ['“Request help”', '“Open my medicines”', '“Send SOS”', '“Find volunteers”', '“Check request status”']).map(command => <span key={command}>{command}</span>)}</div><div className="voice-live-status" role="status" aria-live="polite">{details.listening ? listeningText : readyText}</div><form className="modal-form" onSubmit={event => { event.preventDefault(); if (voiceText.trim()) onVoice(voiceText.trim()) }}><label>{kannada ? 'ಅಥವಾ ಆದೇಶವನ್ನು ಟೈಪ್ ಮಾಡಿ' : 'Or type a command'}<input value={voiceText} onChange={event => setVoiceText(event.target.value)} placeholder={kannada ? 'ಉದಾ. “ನನ್ನ ಔಷಧಿ”' : 'Try “open my medicines”'} /></label><button className="button button-primary modal-submit" type="submit" disabled={!voiceText.trim()}><Send size={16} /> {kannada ? 'ಆದೇಶ ಚಲಾಯಿಸಿ' : 'Run command'}</button></form>{permission && <p>{permission}</p>}<button className="button button-outline modal-submit" onClick={() => onVoice()} disabled={details.listening}><Volume2 size={17} /> {details.listening ? listeningText : (kannada ? 'ಕೇಳಲು ಪ್ರಾರಂಭಿಸಿ' : 'Start listening')}</button><small>{kannada ? 'ಮೈಕ್ರೋಫೋನ್ ಬಳಕೆಗಾಗಿ ಬ್ರೌಸರ್ ಅನುಮತಿ ಕೇಳಬಹುದು.' : 'Your browser may ask permission to use your microphone.'}</small></div></div>
  }
  return null
}

function Toast({ notice, onClose }) {
  return <div className={`toast toast-${notice.type || 'success'}`} role="status"><span>{notice.type === 'error' ? <Zap size={17} /> : <CheckCircle2 size={18} />}</span><p>{notice.text}</p><button onClick={onClose} aria-label="Dismiss"><X size={16} /></button></div>
}

function EmptyState({ text }) {
  return <div className="empty-state"><span><Heart size={21} /></span><p>{text}</p></div>
}
