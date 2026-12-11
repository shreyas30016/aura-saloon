import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  X,
} from 'lucide-react'
import { SALON_CONFIG, type SalonService, type ServiceCategory } from '../config'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import {
  buildWhatsAppCustomerFollowupUrl,
  fetchAllBookingsForOwner,
  fetchServices,
  getDemoAdminSession,
  setDemoAdminSession,
  updateBookingStatusOrSlot,
  upsertServiceForOwner,
  type BookingStatus,
  type SalonBooking,
} from '../lib/salonStore'

type FilterTab = 'All' | 'Pending' | 'Confirmed' | 'Completed'

function getLocalTodayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState('')

  // Login form
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  // Dashboard tabs
  const [panelTab, setPanelTab] = useState<'bookings' | 'services'>('bookings')
  const [statusFilter, setStatusFilter] = useState<FilterTab>('All')
  const [bookings, setBookings] = useState<SalonBooking[]>([])
  const [services, setServices] = useState<SalonService[]>([])
  const [loadingData, setLoadingData] = useState(false)

  // Reschedule modal/inline state
  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [rescheduleDate, setRescheduleDate] = useState<string>(getLocalTodayISO())
  const [rescheduleSlot, setRescheduleSlot] = useState<string>(SALON_CONFIG.timeSlots[0])

  // Service editing state
  const [editingService, setEditingService] = useState<Partial<SalonService> | null>(null)
  const [savingService, setSavingService] = useState(false)

  const todayISO = useMemo(() => getLocalTodayISO(), [])

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true)
    const [bks, srvs] = await Promise.all([fetchAllBookingsForOwner(), fetchServices(true)])
    setBookings(bks)
    setServices(srvs)
    setLoadingData(false)
  }, [])

  useEffect(() => {
    let active = true
    async function initAuth() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession()
        if (!active) return
        if (data.session) {
          setIsAuthenticated(true)
          setUserEmail(data.session.user.email || 'Owner')
          loadDashboardData()
        }
      } else {
        if (getDemoAdminSession()) {
          setIsAuthenticated(true)
          setUserEmail('owner-demo@aurakankavli.in')
          loadDashboardData()
        }
      }
      setAuthLoading(false)
    }
    initAuth()
    return () => {
      active = false
    }
  }, [loadDashboardData])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')

    if (isSupabaseConfigured && supabase) {
      setSigningIn(true)
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      setSigningIn(false)
      if (error || !data.session) {
        setAuthError(error?.message || 'Invalid email or password.')
        return
      }
      setIsAuthenticated(true)
      setUserEmail(data.session.user.email || email.trim())
      loadDashboardData()
      return
    }

    // Demo fallback when Supabase keys aren't configured yet
    if (!email.trim() || password.length < 4) {
      setAuthError('Enter any email and a 4+ character password to test Demo Mode.')
      return
    }
    setDemoAdminSession(true)
    setIsAuthenticated(true)
    setUserEmail(email.trim())
    loadDashboardData()
  }

  const handleDemoQuickEnter = () => {
    setDemoAdminSession(true)
    setIsAuthenticated(true)
    setUserEmail('owner-demo@aurakankavli.in')
    loadDashboardData()
  }

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    } else {
      setDemoAdminSession(false)
    }
    setIsAuthenticated(false)
    setUserEmail('')
  }

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    const ok = await updateBookingStatusOrSlot(id, { status })
    if (ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
    }
  }

  const handleRescheduleSave = async (id: string) => {
    const ok = await updateBookingStatusOrSlot(id, {
      date: rescheduleDate,
      time_slot: rescheduleSlot,
      status: 'confirmed',
    })
    if (ok) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id
            ? { ...b, date: rescheduleDate, time_slot: rescheduleSlot, status: 'confirmed' }
            : b
        )
      )
      setRescheduleId(null)
    }
  }

  const handleToggleServiceActive = async (srv: SalonService) => {
    const updated = await upsertServiceForOwner({ ...srv, active: !srv.active })
    if (updated) {
      setServices((prev) => prev.map((s) => (s.id === srv.id ? updated : s)))
    }
  }

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingService || !editingService.name?.trim()) return
    setSavingService(true)
    const saved = await upsertServiceForOwner({
      id: editingService.id,
      name: editingService.name.trim(),
      category: (editingService.category as ServiceCategory) || 'Hair',
      price: Number(editingService.price) || 499,
      duration_minutes: Number(editingService.duration_minutes) || 45,
      active: editingService.active ?? true,
    })
    setSavingService(false)
    if (saved) {
      setServices((prev) => {
        const exists = prev.some((s) => s.id === saved.id)
        return exists ? prev.map((s) => (s.id === saved.id ? saved : s)) : [...prev, saved]
      })
      setEditingService(null)
    }
  }

  const counts = useMemo(() => {
    return {
      All: bookings.length,
      Pending: bookings.filter((b) => b.status === 'pending').length,
      Confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      Completed: bookings.filter((b) => b.status === 'completed').length,
    }
  }, [bookings])

  const filteredBookings = useMemo(() => {
    if (statusFilter === 'All') return bookings
    return bookings.filter((b) => b.status === statusFilter.toLowerCase())
  }, [bookings, statusFilter])

  const todaysBookings = useMemo(
    () => filteredBookings.filter((b) => b.date === todayISO),
    [filteredBookings, todayISO]
  )
  const upcomingBookings = useMemo(
    () => filteredBookings.filter((b) => b.date > todayISO),
    [filteredBookings, todayISO]
  )

  if (authLoading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <p className="text-sm text-[var(--text-secondary)]">Checking owner session…</p>
      </main>
    )
  }

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="min-h-[calc(100svh-5rem)] bg-[var(--bg-soft)] py-12 sm:py-20">
        <div className="mx-auto max-w-md px-4">
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-7 shadow-lg sm:p-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7A2E5A] text-white dark:bg-[#E08FBD] dark:text-[#120F13]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-extrabold text-[var(--text)]">
              Owner Dashboard Login
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Sign in with your Supabase owner credentials to manage bookings and services.
            </p>

            {!isSupabaseConfigured && (
              <div className="mt-4 rounded-2xl border border-[#FF4D9D]/30 bg-[#E9D5E2]/40 p-3.5 text-xs text-[var(--text)] dark:bg-[#2D2231]">
                <strong>Local Demo Mode:</strong> Supabase keys are not set in <code>.env</code>.
                You can sign in with any credentials or preview the demo dashboard below.
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-semibold text-[var(--text)]">
                  Owner Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@aurakankavli.in"
                  className="mt-1.5 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-base text-[var(--text)]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-semibold text-[var(--text)]">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-base text-[var(--text)]"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="rounded-2xl bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-600 dark:text-red-300"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="btn-press h-12 w-full cursor-pointer rounded-full bg-[#7A2E5A] text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
              >
                {signingIn ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleDemoQuickEnter}
                className="btn-press mt-3 h-11 w-full cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-xs font-semibold text-[var(--text)]"
              >
                Open Demo Owner Preview
              </button>
            )}

            <div className="mt-6 text-center">
              <Link to="/" className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)]">
                ← Back to public website
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main id="main-content" className="min-h-[calc(100svh-5rem)] bg-[var(--bg)] py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[var(--lilac)] px-3 py-1 text-xs font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                {isSupabaseConfigured ? 'Live Supabase' : 'Local Demo Store'}
              </span>
              <span className="text-xs text-[var(--text-secondary)]">{userEmail}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--text)]">
              Studio Owner Dashboard
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadDashboardData}
              className="btn-press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-sm font-semibold text-[var(--text)]"
            >
              <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] px-4 text-sm font-semibold text-[var(--text)]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>

        {/* Panel Switcher */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPanelTab('bookings')}
              className={`btn-press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold ${
                panelTab === 'bookings'
                  ? 'bg-[#7A2E5A] text-white dark:bg-[#E08FBD] dark:text-[#120F13]'
                  : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
              }`}
            >
              <Calendar className="h-4 w-4" />
              Bookings ({bookings.length})
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('services')}
              className={`btn-press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-sm font-semibold ${
                panelTab === 'services'
                  ? 'bg-[#7A2E5A] text-white dark:bg-[#E08FBD] dark:text-[#120F13]'
                  : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
              }`}
            >
              <Scissors className="h-4 w-4" />
              Services ({services.length})
            </button>
          </div>
        </div>

        {panelTab === 'bookings' ? (
          <div className="mt-8 space-y-8">
            {/* Summary Stat Cards + Filters */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(['All', 'Pending', 'Confirmed', 'Completed'] as FilterTab[]).map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`btn-press cursor-pointer rounded-[20px] border p-4 text-left ${
                      active
                        ? 'border-[#7A2E5A] bg-[#E9D5E2]/45 dark:border-[#E08FBD] dark:bg-[#2D2231]'
                        : 'border-[var(--border)] bg-[var(--bg-soft)]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-secondary)]">{tab}</p>
                    <p className="mt-1 font-display tabular-nums text-2xl font-extrabold text-[var(--text)]">
                      {counts[tab]}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Today's Bookings */}
            <section aria-labelledby="today-bookings-heading">
              <h2
                id="today-bookings-heading"
                className="font-display text-xl font-extrabold text-[var(--text)]"
              >
                Today’s bookings ({todaysBookings.length})
              </h2>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {todaysBookings.length === 0 ? (
                  <p className="col-span-full rounded-[20px] border border-[var(--border)] bg-[var(--bg-soft)] p-6 text-sm text-[var(--text-secondary)]">
                    No bookings matching “{statusFilter}” for today ({todayISO}).
                  </p>
                ) : (
                  todaysBookings.map((bk) => (
                    <BookingCard
                      key={bk.id}
                      booking={bk}
                      isRescheduling={rescheduleId === bk.id}
                      rescheduleDate={rescheduleDate}
                      rescheduleSlot={rescheduleSlot}
                      onChangeRescheduleDate={setRescheduleDate}
                      onChangeRescheduleSlot={setRescheduleSlot}
                      onStartReschedule={() => {
                        setRescheduleId(bk.id)
                        setRescheduleDate(bk.date)
                        setRescheduleSlot(bk.time_slot)
                      }}
                      onCancelReschedule={() => setRescheduleId(null)}
                      onSaveReschedule={() => handleRescheduleSave(bk.id)}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                )}
              </div>
            </section>

            {/* Upcoming Bookings */}
            <section aria-labelledby="upcoming-bookings-heading">
              <h2
                id="upcoming-bookings-heading"
                className="font-display text-xl font-extrabold text-[var(--text)]"
              >
                Upcoming bookings ({upcomingBookings.length})
              </h2>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {upcomingBookings.length === 0 ? (
                  <p className="col-span-full rounded-[20px] border border-[var(--border)] bg-[var(--bg-soft)] p-6 text-sm text-[var(--text-secondary)]">
                    No upcoming bookings matching “{statusFilter}”.
                  </p>
                ) : (
                  upcomingBookings.map((bk) => (
                    <BookingCard
                      key={bk.id}
                      booking={bk}
                      isRescheduling={rescheduleId === bk.id}
                      rescheduleDate={rescheduleDate}
                      rescheduleSlot={rescheduleSlot}
                      onChangeRescheduleDate={setRescheduleDate}
                      onChangeRescheduleSlot={setRescheduleSlot}
                      onStartReschedule={() => {
                        setRescheduleId(bk.id)
                        setRescheduleDate(bk.date)
                        setRescheduleSlot(bk.time_slot)
                      }}
                      onCancelReschedule={() => setRescheduleId(null)}
                      onSaveReschedule={() => handleRescheduleSave(bk.id)}
                      onStatusChange={handleStatusChange}
                    />
                  ))
                )}
              </div>
            </section>
          </div>
        ) : (
          /* Services Editor Panel */
          <div className="mt-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-[var(--text)]">
                Manage services & rupee pricing
              </h2>
              <button
                type="button"
                onClick={() =>
                  setEditingService({
                    name: '',
                    category: 'Hair',
                    price: 599,
                    duration_minutes: 45,
                    active: true,
                  })
                }
                className="btn-press inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#7A2E5A] px-5 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
              >
                <Plus className="h-4 w-4" />
                Add service
              </button>
            </div>

            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="mb-6 rounded-[20px] border border-[#7A2E5A]/40 bg-[var(--bg-soft)] p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-[var(--text)]">
                    {editingService.id ? 'Edit service' : 'New service'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    aria-label="Close service editor"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--card)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Service Name
                    </label>
                    <input
                      type="text"
                      required
                      value={editingService.name || ''}
                      onChange={(e) =>
                        setEditingService((s) => ({ ...s, name: e.target.value }))
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Category
                    </label>
                    <select
                      value={editingService.category || 'Hair'}
                      onChange={(e) =>
                        setEditingService((s) => ({
                          ...s,
                          category: e.target.value as ServiceCategory,
                        }))
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-base"
                    >
                      {SALON_CONFIG.categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={editingService.price ?? 0}
                      onChange={(e) =>
                        setEditingService((s) => ({ ...s, price: Number(e.target.value) }))
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-base tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                      Duration (mins)
                    </label>
                    <input
                      type="number"
                      min={10}
                      required
                      value={editingService.duration_minutes ?? 45}
                      onChange={(e) =>
                        setEditingService((s) => ({
                          ...s,
                          duration_minutes: Number(e.target.value),
                        }))
                      }
                      className="mt-1 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-base tabular-nums"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="btn-press h-10 cursor-pointer rounded-full border border-[var(--border)] px-5 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingService}
                    className="btn-press h-10 cursor-pointer rounded-full bg-[#7A2E5A] px-6 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                  >
                    {savingService ? 'Saving…' : 'Save service'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid gap-3">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="flex flex-col justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--lilac)] px-2.5 py-0.5 text-xs font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                        {srv.category}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          srv.active
                            ? 'bg-[#25D366]/15 text-[#15803d] dark:text-[#4ade80]'
                            : 'bg-zinc-500/15 text-[var(--text-secondary)]'
                        }`}
                      >
                        {srv.active ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-extrabold text-[var(--text)]">
                      {srv.name}
                    </h3>
                    <p className="text-sm tabular-nums text-[var(--text-secondary)]">
                      ₹{srv.price.toLocaleString('en-IN')} · {srv.duration_minutes} mins
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleServiceActive(srv)}
                      className="btn-press h-10 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-xs font-semibold text-[var(--text)]"
                    >
                      {srv.active ? 'Turn off' : 'Turn on'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingService(srv)}
                      className="btn-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#7A2E5A] px-4 text-xs font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function BookingCard({
  booking,
  isRescheduling,
  rescheduleDate,
  rescheduleSlot,
  onChangeRescheduleDate,
  onChangeRescheduleSlot,
  onStartReschedule,
  onCancelReschedule,
  onSaveReschedule,
  onStatusChange,
}: {
  booking: SalonBooking
  isRescheduling: boolean
  rescheduleDate: string
  rescheduleSlot: string
  onChangeRescheduleDate: (d: string) => void
  onChangeRescheduleSlot: (s: string) => void
  onStartReschedule: () => void
  onCancelReschedule: () => void
  onSaveReschedule: () => void
  onStatusChange: (id: string, status: BookingStatus) => void
}) {
  const statusStyles: Record<BookingStatus, string> = {
    pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    confirmed: 'bg-[#25D366]/15 text-emerald-700 dark:text-emerald-300',
    completed: 'bg-[#7A2E5A]/15 text-[#7A2E5A] dark:text-[#E08FBD]',
    cancelled: 'bg-red-500/15 text-red-600 dark:text-red-300',
  }

  return (
    <article className="min-w-0 rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span
            className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
              statusStyles[booking.status]
            }`}
          >
            {booking.status}
          </span>
          <h3 className="mt-2 font-display text-lg font-extrabold [overflow-wrap:anywhere] text-[var(--text)]">
            {booking.customer_name}
          </h3>
          <p className="tabular-nums text-sm font-medium text-[var(--text-secondary)]">
            +91 {booking.phone}
          </p>
        </div>

        <div className="text-right text-sm">
          <p className="font-semibold text-[var(--text)]">{booking.date}</p>
          <p className="inline-flex items-center gap-1 tabular-nums text-[var(--text-secondary)]">
            <Clock className="h-3.5 w-3.5" />
            {booking.time_slot}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-[var(--bg-soft)] p-3.5 text-sm">
        <p className="font-semibold text-[var(--text)]">{booking.service_name}</p>
        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
          {booking.stylist_name ? `Stylist: ${booking.stylist_name} · ` : ''}
          From ₹{(booking.service_price ?? 0).toLocaleString('en-IN')}
        </p>
      </div>

      {isRescheduling ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-[#7A2E5A]/30 bg-[var(--bg-soft)] p-3.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              min={getLocalTodayISO()}
              value={rescheduleDate}
              onChange={(e) => onChangeRescheduleDate(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
            />
            <select
              value={rescheduleSlot}
              onChange={(e) => onChangeRescheduleSlot(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 text-sm"
            >
              {SALON_CONFIG.timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancelReschedule}
              className="h-9 cursor-pointer rounded-full border border-[var(--border)] px-4 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSaveReschedule}
              className="h-9 cursor-pointer rounded-full bg-[#7A2E5A] px-4 text-xs font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
            >
              Save slot
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {booking.status === 'pending' && (
            <button
              type="button"
              onClick={() => onStatusChange(booking.id, 'confirmed')}
              className="btn-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#7A2E5A] px-4 text-xs font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
            >
              <Check className="h-3.5 w-3.5" />
              Confirm
            </button>
          )}

          {booking.status === 'confirmed' && (
            <button
              type="button"
              onClick={() => onStatusChange(booking.id, 'completed')}
              className="btn-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#0C0A0C] px-4 text-xs font-semibold text-white dark:bg-[#F5F0F6] dark:text-[#120F13]"
            >
              <Check className="h-3.5 w-3.5" />
              Mark Completed
            </button>
          )}

          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
            <>
              <button
                type="button"
                onClick={onStartReschedule}
                className="btn-press h-10 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-xs font-semibold text-[var(--text)]"
              >
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(booking.id, 'cancelled')}
                className="btn-press h-10 cursor-pointer rounded-full border border-red-500/30 px-4 text-xs font-semibold text-red-600 dark:text-red-300"
              >
                Cancel
              </button>
            </>
          )}

          <a
            href={buildWhatsAppCustomerFollowupUrl(booking)}
            target="_blank"
            rel="noreferrer"
            className="btn-press inline-flex h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-bold text-[#0C0A0C]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Message on WhatsApp
          </a>
        </div>
      )}
    </article>
  )
}
