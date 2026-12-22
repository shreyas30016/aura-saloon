import { SALON_CONFIG, type SalonService, type ServiceCategory } from '../config'
import { isSupabaseConfigured, supabase } from './supabase'

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface SalonBooking {
  id: string
  service_id: string
  service_name?: string
  service_price?: number
  stylist_name?: string | null
  customer_name: string
  phone: string
  date: string // YYYY-MM-DD
  time_slot: string
  status: BookingStatus
  created_at: string
}

const SERVICES_STORAGE_KEY = 'aura_salon_demo_services_v1'
const BOOKINGS_STORAGE_KEY = 'aura_salon_demo_bookings_v1'
const DEMO_ADMIN_SESSION_KEY = 'aura_salon_demo_admin_session_v1'

function getLocalTodayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getLocalFutureISO(daysAhead: number): string {
  const d = new Date()
  d.setDate(d.getDate() + daysAhead)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function ensureDemoServices(): SalonService[] {
  try {
    const raw = localStorage.getItem(SERVICES_STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as SalonService[]
    }
    const seeded = [...SALON_CONFIG.defaultServices]
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  } catch {
    return [...SALON_CONFIG.defaultServices]
  }
}

function ensureDemoBookings(): SalonBooking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as SalonBooking[]
    }
    const today = getLocalTodayISO()
    const tomorrow = getLocalFutureISO(1)
    const seeded: SalonBooking[] = [
      {
        id: 'bk-demo-1',
        service_id: 'srv-2',
        service_name: 'Keratin Gloss Smooth Therapy',
        service_price: 2999,
        stylist_name: 'Kavya',
        customer_name: 'Ananya Patwardhan',
        phone: '9823411223',
        date: today,
        time_slot: '11:30 AM',
        status: 'confirmed',
        created_at: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
      },
      {
        id: 'bk-demo-2',
        service_id: 'srv-10',
        service_name: 'Textured Fade & Styling',
        service_price: 349,
        stylist_name: 'Aarav',
        customer_name: 'Siddharth Kulkarni',
        phone: '9765422110',
        date: today,
        time_slot: '04:00 PM',
        status: 'pending',
        created_at: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        id: 'bk-demo-3',
        service_id: 'srv-6',
        service_name: 'Hydra-Glow Signature Facial',
        service_price: 1299,
        stylist_name: 'Meera',
        customer_name: 'Neha Sawant',
        phone: '9422599887',
        date: tomorrow,
        time_slot: '12:15 PM',
        status: 'pending',
        created_at: new Date(Date.now() - 3600 * 1000).toISOString(),
      },
    ]
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  } catch {
    return []
  }
}

export async function fetchServices(includeInactive = false): Promise<SalonService[]> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase
      .from('services')
      .select('id, name, category, price, duration_minutes, active, sort_order')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })

    if (!includeInactive) {
      query = query.eq('active', true)
    }

    const { data, error } = await query
    if (!error && data && data.length > 0) {
      return data as SalonService[]
    }
  }

  const local = ensureDemoServices()
  return includeInactive ? local : local.filter((s) => s.active)
}

export async function fetchBookedSlotsForDate(dateISO: string): Promise<string[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('get_booked_slots', {
      target_date: dateISO,
    })
    if (!error && Array.isArray(data)) {
      return data.map((row: { time_slot: string }) => row.time_slot)
    }
  }

  const bookings = ensureDemoBookings()
  return bookings
    .filter((b) => b.date === dateISO && (b.status === 'pending' || b.status === 'confirmed'))
    .map((b) => b.time_slot)
}

export interface CreateBookingPayload {
  service_id: string
  service_name: string
  service_price: number
  stylist_name?: string | null
  customer_name: string
  phone: string
  date: string
  time_slot: string
}

export async function createPendingBooking(payload: CreateBookingPayload): Promise<{ ok: boolean; error?: string }> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('bookings').insert({
      service_id: payload.service_id,
      stylist_name: payload.stylist_name || null,
      customer_name: payload.customer_name.trim(),
      phone: payload.phone.trim(),
      date: payload.date,
      time_slot: payload.time_slot,
      status: 'pending',
    })
    if (error) {
      return { ok: false, error: error.message }
    }
    return { ok: true }
  }

  const bookings = ensureDemoBookings()
  const alreadyTaken = bookings.some(
    (b) => b.date === payload.date && b.time_slot === payload.time_slot && (b.status === 'pending' || b.status === 'confirmed')
  )
  if (alreadyTaken) {
    return { ok: false, error: 'That time slot was just booked. Please pick another slot.' }
  }

  const newBooking: SalonBooking = {
    id: `bk-${Date.now()}`,
    service_id: payload.service_id,
    service_name: payload.service_name,
    service_price: payload.service_price,
    stylist_name: payload.stylist_name || null,
    customer_name: payload.customer_name.trim(),
    phone: payload.phone.trim(),
    date: payload.date,
    time_slot: payload.time_slot,
    status: 'pending',
    created_at: new Date().toISOString(),
  }

  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([newBooking, ...bookings]))
  return { ok: true }
}

export async function fetchAllBookingsForOwner(): Promise<SalonBooking[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('bookings')
      .select('id, service_id, stylist_name, customer_name, phone, date, time_slot, status, created_at, services(name, price)')
      .order('date', { ascending: true })
      .order('time_slot', { ascending: true })

    if (!error && data) {
      return data.map((row: Record<string, unknown>) => {
        const srv = row.services as { name?: string; price?: number } | null
        return {
          id: String(row.id),
          service_id: String(row.service_id),
          service_name: srv?.name ?? 'Salon Service',
          service_price: srv?.price ?? 0,
          stylist_name: (row.stylist_name as string | null) ?? null,
          customer_name: String(row.customer_name),
          phone: String(row.phone),
          date: String(row.date),
          time_slot: String(row.time_slot),
          status: row.status as BookingStatus,
          created_at: String(row.created_at),
        }
      })
    }
  }

  const services = ensureDemoServices()
  const bookings = ensureDemoBookings()
  return bookings.map((b) => {
    const srv = services.find((s) => s.id === b.service_id)
    return {
      ...b,
      service_name: b.service_name || srv?.name || 'Salon Service',
      service_price: b.service_price ?? srv?.price ?? 0,
    }
  })
}

export async function updateBookingStatusOrSlot(
  id: string,
  updates: Partial<Pick<SalonBooking, 'status' | 'date' | 'time_slot'>>
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('bookings').update(updates).eq('id', id)
    return !error
  }

  const bookings = ensureDemoBookings()
  const next = bookings.map((b) => (b.id === id ? { ...b, ...updates } : b))
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(next))
  return true
}

export async function upsertServiceForOwner(
  service: Omit<SalonService, 'id'> & { id?: string }
): Promise<SalonService | null> {
  if (isSupabaseConfigured && supabase) {
    if (service.id && !service.id.startsWith('srv-')) {
      const { data, error } = await supabase
        .from('services')
        .update({
          name: service.name,
          category: service.category,
          price: service.price,
          duration_minutes: service.duration_minutes,
          active: service.active,
        })
        .eq('id', service.id)
        .select()
        .single()
      return error ? null : (data as SalonService)
    } else {
      const { data, error } = await supabase
        .from('services')
        .insert({
          name: service.name,
          category: service.category,
          price: service.price,
          duration_minutes: service.duration_minutes,
          active: service.active,
        })
        .select()
        .single()
      return error ? null : (data as SalonService)
    }
  }

  const services = ensureDemoServices()
  if (service.id) {
    const updated: SalonService = {
      id: service.id,
      name: service.name,
      category: service.category as ServiceCategory,
      price: Number(service.price),
      duration_minutes: Number(service.duration_minutes),
      active: service.active,
    }
    const next = services.map((s) => (s.id === service.id ? updated : s))
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(next))
    return updated
  } else {
    const created: SalonService = {
      id: `srv-${Date.now()}`,
      name: service.name,
      category: service.category as ServiceCategory,
      price: Number(service.price),
      duration_minutes: Number(service.duration_minutes),
      active: service.active,
    }
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify([...services, created]))
    return created
  }
}

export function getDemoAdminSession(): boolean {
  try {
    return localStorage.getItem(DEMO_ADMIN_SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function setDemoAdminSession(loggedIn: boolean): void {
  try {
    if (loggedIn) {
      localStorage.setItem(DEMO_ADMIN_SESSION_KEY, 'true')
    } else {
      localStorage.removeItem(DEMO_ADMIN_SESSION_KEY)
    }
  } catch {
    // ignore storage failures
  }
}

export function buildWhatsAppEnquiryUrl(message?: string): string {
  const text = message || SALON_CONFIG.contact.whatsappDefaultMessage
  return `https://wa.me/${SALON_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(text)}`
}

export function buildWhatsAppBookingUrl(params: {
  serviceName: string
  date: string
  timeSlot: string
  customerName: string
  phone: string
  stylistName?: string | null
  offerCode?: string
}): string {
  const lines = [
    `Hello EditoLabs! We tried the ${SALON_CONFIG.brandName} demo booking flow and are interested in working with you for our website & booking system.`,
    '',
    `Demo Appointment Details:`,
    `• Service: ${params.serviceName}`,
    ...(params.stylistName ? [`• Stylist: ${params.stylistName}`] : []),
    `• Date: ${params.date}`,
    `• Time: ${params.timeSlot}`,
    `• Name: ${params.customerName}`,
    `• Phone: ${params.phone}`,
    ...(params.offerCode ? [`• Offer Code: ${params.offerCode}`] : []),
  ]
  return `https://wa.me/${SALON_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`
}

export function buildWhatsAppCustomerFollowupUrl(booking: SalonBooking, message?: string): string {
  const cleanPhone = booking.phone.replace(/\D/g, '')
  const e164 = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone
  const defaultMsg = `Hi ${booking.customer_name}, this is ${SALON_CONFIG.brandName} (Kankavli). Your appointment for ${booking.service_name || 'your service'} on ${booking.date} at ${booking.time_slot} is confirmed!`
  return `https://wa.me/${e164}?text=${encodeURIComponent(message || defaultMsg)}`
}
