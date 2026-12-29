export const demoAccounts = [
  { name: 'Lakshmi Rao', email: 'lakshmi@careconnect.demo', password: 'Care2025!', role: 'elderly', initials: 'LR' },
  { name: 'Arjun Rao', email: 'arjun@careconnect.demo', password: 'Care2025!', role: 'family', initials: 'AR' },
  { name: 'Meera Nair', email: 'meera@careconnect.demo', password: 'Care2025!', role: 'volunteer', initials: 'MN' },
  { name: 'Admin Team', email: 'admin@careconnect.demo', password: 'Care2025!', role: 'admin', initials: 'AD' },
]

export const initialData = {
  requests: [
    { id: 'CC-2841', category: 'Medicine delivery', description: 'Pick up blood pressure prescription from the pharmacy.', location: 'Indiranagar, Bengaluru', date: 'Today, 4:30 PM', priority: 'High', status: 'Volunteer Assigned', elderly: 'Lakshmi Rao', volunteer: 'Meera Nair', createdAt: new Date().toISOString() },
    { id: 'CC-2838', category: 'Grocery shopping', description: 'A few groceries for the week.', location: 'Indiranagar, Bengaluru', date: 'Tomorrow, 10:00 AM', priority: 'Medium', status: 'Pending', elderly: 'Lakshmi Rao', volunteer: '', createdAt: new Date().toISOString() },
    { id: 'CC-2802', category: 'Hospital visit', description: 'Accompany me to my regular check-up.', location: 'Indiranagar, Bengaluru', date: 'Yesterday, 9:00 AM', priority: 'Low', status: 'Completed', elderly: 'Lakshmi Rao', volunteer: 'Meera Nair', createdAt: new Date().toISOString() },
  ],
  medicines: [
    { id: 'med-1', name: 'Amlodipine', dosage: '5 mg · 1 tablet', time: '8:00 AM', frequency: 'Every day', taken: true, elderly: 'Lakshmi Rao' },
    { id: 'med-2', name: 'Vitamin D3', dosage: '1000 IU · 1 capsule', time: '1:00 PM', frequency: 'Every day', taken: false, elderly: 'Lakshmi Rao' },
    { id: 'med-3', name: 'Metformin', dosage: '500 mg · 1 tablet', time: '8:00 PM', frequency: 'Every day', taken: false, elderly: 'Lakshmi Rao' },
  ],
  notifications: [
    { id: 'note-1', title: 'Meera accepted your medicine request', detail: 'She will arrive today around 4:30 PM.', time: '10 minutes ago', unread: true },
    { id: 'note-2', title: 'Time for your Vitamin D3', detail: '1 capsule · 1:00 PM', time: 'Today', unread: true },
    { id: 'note-3', title: 'Arjun is connected to your account', detail: 'Your family can now follow your requests.', time: 'Yesterday', unread: false },
  ],
  alerts: [],
  ratings: [],
  reports: [],
  volunteers: [
    { name: 'Meera Nair', initials: 'MN', skills: ['Medicine pickup', 'Companionship'], distance: '0.8 km', rating: '4.9', verified: true, available: true, lat: 12.9784, lng: 77.6408 },
    { name: 'Joseph D’Souza', initials: 'JD', skills: ['Hospital visits', 'Transport'], distance: '1.4 km', rating: '4.8', verified: true, available: true, lat: 12.9719, lng: 77.6482 },
    { name: 'Ananya Iyer', initials: 'AI', skills: ['Groceries', 'Household help'], distance: '2.1 km', rating: '5.0', verified: true, available: false, lat: 12.9841, lng: 77.6524 },
  ],
  profile: { phone: '+91 98765 43210', address: '12, 2nd Cross, Indiranagar, Bengaluru', emergencyName: 'Arjun Rao', emergencyPhone: '+91 99887 76655', language: 'en', shareWithFamily: true },
  familyConnections: ['Arjun Rao'],
  familyInvites: [],
}

export function readData(storageKey = 'careconnect-data') {
  try {
    const saved = localStorage.getItem(storageKey)
    if (!saved) return structuredClone(initialData)
    const parsed = JSON.parse(saved)
    return { ...structuredClone(initialData), ...parsed }
  } catch {
    return structuredClone(initialData)
  }
}
