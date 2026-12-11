import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  MessageCircle,
  Phone,
  Scissors,
  User,
} from 'lucide-react'
import { SALON_CONFIG, type SalonService, type ServiceCategory } from '../config'
import {
  buildWhatsAppBookingUrl,
  createPendingBooking,
  fetchBookedSlotsForDate,
  fetchServices,
} from '../lib/salonStore'
import { SuccessCheckCelebration } from '../components/MotionPrimitives'

const STEPS = [
  { id: 1, label: 'Service', icon: Scissors },
  { id: 2, label: 'Date', icon: CalendarDays },
  { id: 3, label: 'Time slot', icon: Clock },
  { id: 4, label: 'Details', icon: User },
]

function toLocalISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatReadableDate(iso: string): string {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function parseSlotToMinutes(slot: string): number {
  const match = slot.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!match) return 0
  let hours = Number(match[1])
  const mins = Number(match[2])
  const period = match[3].toUpperCase()
  if (period === 'PM' && hours !== 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0
  return hours * 60 + mins
}

function isSlotPastForToday(slot: string, selectedDate: string, todayISO: string): boolean {
  if (selectedDate !== todayISO) return false
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  return parseSlotToMinutes(slot) <= currentMinutes
}

function getInitialDateState() {
  const today = new Date()
  const todayISO = toLocalISODate(today)
  const quickDates = Array.from({ length: 6 }).map((_, idx) => {
    const dt = new Date(today)
    dt.setDate(dt.getDate() + idx)
    const iso = toLocalISODate(dt)
    const label =
      idx === 0
        ? 'Today'
        : idx === 1
          ? 'Tomorrow'
          : dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    return { iso, label }
  })
  return { todayISO, quickDates }
}

export function BookPage() {
  const [searchParams] = useSearchParams()
  const reduceMotion = useReducedMotion()

  const [{ todayISO, quickDates }] = useState(getInitialDateState)

  const [services, setServices] = useState<SalonService[]>([...SALON_CONFIG.defaultServices])
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('Hair')
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    searchParams.get('service') || ''
  )
  const [selectedStylist, setSelectedStylist] = useState<string>(
    searchParams.get('stylist') || ''
  )
  const appliedOffer = searchParams.get('offer') || ''
  const [selectedDate, setSelectedDate] = useState<string>(todayISO)
  const [bookedSlots, setBookedSlots] = useState<string[]>([])
  const [loadedDate, setLoadedDate] = useState<string>('')
  const loadingSlots = loadedDate !== selectedDate
  const [selectedSlot, setSelectedSlot] = useState<string>('')

  const [customerName, setCustomerName] = useState<string>('')
  const [phone, setPhone] = useState<string>('')
  const [formError, setFormError] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)

  const [step, setStep] = useState<number>(1)
  const [direction, setDirection] = useState<number>(1)
  const [confirmedUrl, setConfirmedUrl] = useState<string>('')

  useEffect(() => {
    let mounted = true
    fetchServices(false).then((list) => {
      if (!mounted || list.length === 0) return
      setServices(list)

      const preselectedId = searchParams.get('service')
      if (preselectedId) {
        const match = list.find((s) => s.id === preselectedId)
        if (match) {
          setSelectedCategory(match.category)
          setSelectedServiceId(match.id)
          setStep(2)
          return
        }
      }
      setSelectedServiceId((prev) => prev || list[0].id)
    })
    return () => {
      mounted = false
    }
  }, [searchParams])

  useEffect(() => {
    if (!selectedDate) return
    let active = true
    fetchBookedSlotsForDate(selectedDate).then((slots) => {
      if (!active) return
      setBookedSlots(slots)
      setSelectedSlot((current) => (slots.includes(current) ? '' : current))
      setLoadedDate(selectedDate)
    })
    return () => {
      active = false
    }
  }, [selectedDate])

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || services[0],
    [services, selectedServiceId]
  )

  const availableSlots = useMemo(
    () =>
      SALON_CONFIG.timeSlots.filter(
        (slot) =>
          !bookedSlots.includes(slot) &&
          !isSlotPastForToday(slot, selectedDate, todayISO)
      ),
    [bookedSlots, selectedDate, todayISO]
  )

  const goToStep = (next: number) => {
    setFormError('')
    setDirection(next > step ? 1 : -1)
    setStep(next)
  }

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')

    const cleanName = customerName.trim()
    const cleanPhone = phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')

    if (!selectedService) {
      setFormError('Please select a service first.')
      return
    }
    if (!selectedDate || selectedDate < todayISO) {
      setFormError('Please choose today or an upcoming date.')
      return
    }
    if (!selectedSlot) {
      setFormError('Please choose an available time slot.')
      return
    }
    if (cleanName.length < 2) {
      setFormError('Please enter your full name.')
      return
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Enter a valid 10-digit Indian mobile number (starting with 6–9).')
      return
    }

    setSubmitting(true)
    const result = await createPendingBooking({
      service_id: selectedService.id,
      service_name: selectedService.name,
      service_price: selectedService.price,
      stylist_name: selectedStylist || null,
      customer_name: cleanName,
      phone: cleanPhone,
      date: selectedDate,
      time_slot: selectedSlot,
    })
    setSubmitting(false)

    if (!result.ok) {
      setFormError(result.error || 'Could not save booking. Please try again.')
      return
    }

    const waUrl = buildWhatsAppBookingUrl({
      serviceName: selectedService.name,
      stylistName: selectedStylist || null,
      date: formatReadableDate(selectedDate),
      timeSlot: selectedSlot,
      customerName: cleanName,
      phone: cleanPhone,
      offerCode: appliedOffer || undefined,
    })

    setConfirmedUrl(waUrl)
    setStep(5)

    // Launch WhatsApp handoff in a new tab (also kept as a prominent button below)
    try {
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    } catch {
      // ignore popup blocker; user can click the button directly
    }
  }

  const slideVariants = {
    enter: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { x: dir > 0 ? 28 : -28, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: (dir: number) =>
      reduceMotion ? { opacity: 0 } : { x: dir > 0 ? -28 : 28, opacity: 0 },
  }

  return (
    <main id="main-content" className="min-h-[calc(100svh-5rem)] bg-[var(--bg)] py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Aura home
            </Link>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
              Book your appointment
            </h1>
          </div>

          {step <= 4 && (
            <div className="text-sm font-semibold text-[var(--text-secondary)]">
              Step <span className="tabular-nums text-[var(--text)]">{step}</span> of 4
            </div>
          )}
        </div>

        {/* Progress Bar */}
        {step <= 4 && (
          <div className="mb-8">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7A2E5A] to-[#FF4D9D] transition-all duration-300"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {STEPS.map((s) => {
                const Icon = s.icon
                const active = step === s.id
                const done = step > s.id
                const clickable = s.id < step
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!clickable}
                    onClick={() => clickable && goToStep(s.id)}
                    className={`flex items-center justify-center gap-2 rounded-2xl border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'border-[#7A2E5A] bg-[#E9D5E2]/60 text-[#7A2E5A] dark:border-[#E08FBD] dark:bg-[#2D2231] dark:text-[#F5F0F6]'
                        : done
                          ? 'cursor-pointer border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
                          : 'border-transparent bg-[var(--bg-soft)]/60 text-[var(--text-secondary)] opacity-70'
                    }`}
                  >
                    {done ? <Check className="h-4 w-4 text-[#25D366]" /> : <Icon className="h-4 w-4" />}
                    <span className="hidden sm:inline">{s.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Interactive Steps */}
          <div className="min-w-0 lg:col-span-8">
            <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm sm:p-8">
              <AnimatePresence mode="wait" custom={direction}>
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">
                      1. Choose a service
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Select a category and tap the treatment you’d like to book.
                    </p>

                    <div className="mt-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                      {SALON_CONFIG.categories.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`btn-press chip h-10 shrink-0 cursor-pointer rounded-full px-4 text-sm font-semibold ${
                            selectedCategory === cat
                              ? 'bg-[#7A2E5A] text-white dark:bg-[#E08FBD] dark:text-[#120F13]'
                              : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 grid gap-3">
                      {services
                        .filter((s) => s.category === selectedCategory)
                        .map((srv) => {
                          const isSelected = srv.id === selectedServiceId
                          return (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => setSelectedServiceId(srv.id)}
                              className={`btn-press flex w-full cursor-pointer items-center justify-between gap-4 rounded-[20px] border p-4 text-left ${
                                isSelected
                                  ? 'border-[#7A2E5A] bg-[#E9D5E2]/40 dark:border-[#E08FBD] dark:bg-[#2D2231]'
                                  : 'border-[var(--border)] bg-[var(--bg-soft)]/50 hover:border-[#7A2E5A]/40'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="font-display text-base font-extrabold text-[var(--text)]">
                                  {srv.name}
                                </p>
                                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                                  {srv.duration_minutes} mins
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-3">
                                <span className="tabular-nums text-sm font-bold text-[#7A2E5A] dark:text-[#E08FBD]">
                                  ₹{srv.price.toLocaleString('en-IN')}
                                </span>
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                                    isSelected
                                      ? 'border-[#7A2E5A] bg-[#7A2E5A] text-white dark:border-[#E08FBD] dark:bg-[#E08FBD] dark:text-[#120F13]'
                                      : 'border-[var(--border)]'
                                  }`}
                                >
                                  {isSelected && <Check className="h-3.5 w-3.5" />}
                                </span>
                              </div>
                            </button>
                          )
                        })}
                    </div>

                    {/* Optional Stylist Picker */}
                    <div className="mt-6 border-t border-[var(--border)] pt-5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        Preferred stylist (optional)
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStylist('')}
                          className={`btn-press chip h-10 cursor-pointer rounded-full px-4 text-xs font-semibold ${
                            selectedStylist === ''
                              ? 'bg-[#0C0A0C] text-white dark:bg-[#F5F0F6] dark:text-[#120F13]'
                              : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
                          }`}
                        >
                          Any available stylist
                        </button>
                        {SALON_CONFIG.team.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => setSelectedStylist(member.name)}
                            className={`btn-press chip h-10 cursor-pointer rounded-full px-4 text-xs font-semibold ${
                              selectedStylist === member.name
                                ? 'bg-[#0C0A0C] text-white dark:bg-[#F5F0F6] dark:text-[#120F13]'
                                : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]'
                            }`}
                          >
                            {member.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="btn-press h-12 cursor-pointer rounded-full bg-[#7A2E5A] px-8 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                      >
                        Continue to Date →
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="step-2"
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">
                      2. Pick a date
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Past dates are disabled. Choose a quick date or pick from the calendar.
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {quickDates.map((d) => {
                        const active = selectedDate === d.iso
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => setSelectedDate(d.iso)}
                            className={`btn-press cursor-pointer rounded-[18px] border p-4 text-left ${
                              active
                                ? 'border-[#7A2E5A] bg-[#E9D5E2]/45 text-[#7A2E5A] dark:border-[#E08FBD] dark:bg-[#2D2231] dark:text-[#F5F0F6]'
                                : 'border-[var(--border)] bg-[var(--bg-soft)]/50 text-[var(--text)]'
                            }`}
                          >
                            <p className="font-display text-sm font-extrabold">{d.label}</p>
                            <p className="mt-0.5 text-xs opacity-75">{d.iso}</p>
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-6">
                      <label
                        htmlFor="booking-date-input"
                        className="block text-sm font-semibold text-[var(--text)]"
                      >
                        Or choose any upcoming date
                      </label>
                      <input
                        id="booking-date-input"
                        type="date"
                        min={todayISO}
                        value={selectedDate}
                        onChange={(e) => {
                          if (e.target.value >= todayISO) {
                            setSelectedDate(e.target.value)
                          }
                        }}
                        className="mt-2 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-base text-[var(--text)] sm:max-w-xs"
                      />
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="btn-press h-12 cursor-pointer rounded-full border border-[var(--border)] px-6 text-sm font-semibold text-[var(--text)]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="btn-press h-12 cursor-pointer rounded-full bg-[#7A2E5A] px-8 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                      >
                        Choose Time Slot →
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="step-3"
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">
                      3. Pick an available time slot
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      Showing open slots for {formatReadableDate(selectedDate)}. Already-booked
                      {selectedDate === todayISO ? ' and past' : ''} slots are hidden automatically.
                    </p>

                    {loadingSlots ? (
                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <div
                            key={i}
                            className="h-12 animate-pulse rounded-2xl bg-[var(--bg-soft)]"
                          />
                        ))}
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="mt-6 rounded-[20px] border border-[var(--border)] bg-[var(--bg-soft)] p-6 text-center">
                        <p className="font-display text-base font-extrabold text-[var(--text)]">
                          {selectedDate === todayISO
                            ? 'No remaining online slots for today'
                            : `All online slots are booked for ${formatReadableDate(selectedDate)}`}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          Please pick another date or message us on WhatsApp for walk-in
                          availability.
                        </p>
                        {selectedDate === todayISO && quickDates[1] && (
                          <button
                            type="button"
                            onClick={() => setSelectedDate(quickDates[1].iso)}
                            className="btn-press mt-4 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#7A2E5A] px-6 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                          >
                            Switch to Tomorrow
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {availableSlots.map((slot) => {
                          const active = selectedSlot === slot
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`btn-press h-12 cursor-pointer rounded-2xl border text-sm font-semibold tabular-nums ${
                                active
                                  ? 'border-[#7A2E5A] bg-[#7A2E5A] text-white dark:border-[#E08FBD] dark:bg-[#E08FBD] dark:text-[#120F13]'
                                  : 'border-[var(--border)] bg-[var(--bg-soft)]/50 text-[var(--text)] hover:border-[#7A2E5A]/45'
                              }`}
                            >
                              {slot}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    <div className="mt-8 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="btn-press h-12 cursor-pointer rounded-full border border-[var(--border)] px-6 text-sm font-semibold text-[var(--text)]"
                      >
                        ← Back
                      </button>
                      <button
                        type="button"
                        disabled={!selectedSlot}
                        onClick={() => goToStep(4)}
                        className="btn-press h-12 cursor-pointer rounded-full bg-[#7A2E5A] px-8 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#E08FBD] dark:text-[#120F13]"
                      >
                        Your Details →
                      </button>
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.form
                    key="step-4"
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                    onSubmit={handleConfirmBooking}
                    noValidate
                  >
                    <h2 className="font-display text-2xl font-extrabold text-[var(--text)]">
                      4. Name & WhatsApp phone
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      We’ll save your request as pending and open WhatsApp with your details ready.
                    </p>

                    <div className="mt-6 space-y-5">
                      <div>
                        <label
                          htmlFor="customer-name"
                          className="block text-sm font-semibold text-[var(--text)]"
                        >
                          Full Name
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          required
                          autoComplete="name"
                          placeholder="e.g. Sneha Sawant"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="mt-2 h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] px-4 text-base text-[var(--text)] placeholder:text-[var(--text-secondary)]/60"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="customer-phone"
                          className="block text-sm font-semibold text-[var(--text)]"
                        >
                          10-Digit Indian Mobile Number
                        </label>
                        <div className="mt-2 flex items-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]">
                          <span className="border-r border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)]">
                            +91
                          </span>
                          <input
                            id="customer-phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            required
                            autoComplete="tel-national"
                            placeholder="9823456102"
                            value={phone}
                            onChange={(e) =>
                              setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                            }
                            className="h-12 w-full bg-transparent px-4 text-base tabular-nums text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none"
                          />
                        </div>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                          <Phone className="h-3.5 w-3.5" />
                          Used only for your appointment confirmation & reminders.
                        </p>
                      </div>
                    </div>

                    {formError && (
                      <p
                        role="alert"
                        className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-300"
                      >
                        {formError}
                      </p>
                    )}

                    <div className="mt-8 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="btn-press h-12 cursor-pointer rounded-full border border-[var(--border)] px-6 text-sm font-semibold text-[var(--text)]"
                      >
                        ← Back
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-press inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#25D366] px-7 text-sm font-bold text-[#0C0A0C] shadow-md disabled:opacity-60"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {submitting ? 'Saving booking…' : 'Confirm & Open WhatsApp'}
                      </button>
                    </div>
                  </motion.form>
                )}

                {step === 5 && (
                  <motion.div
                    key="step-5"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
                    className="py-6 text-center"
                  >
                    <SuccessCheckCelebration />
                    <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--lilac)] px-3.5 py-1 text-xs font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                      Booking request saved (pending)
                    </span>
                    <h2 className="mt-3 font-display text-2xl font-extrabold text-[var(--text)] sm:text-3xl">
                      See you soon, {customerName}!
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
                      Your slot for <strong>{selectedService?.name}</strong> on{' '}
                      <strong>{formatReadableDate(selectedDate)}</strong> at{' '}
                      <strong>{selectedSlot}</strong> is reserved pending desk confirmation.
                    </p>

                    <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <a
                        href={confirmedUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-press inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 text-sm font-bold text-[#0C0A0C] sm:w-auto"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Send WhatsApp Message
                      </a>
                      <Link
                        to="/"
                        className="btn-press inline-flex h-12 w-full items-center justify-center rounded-full border border-[var(--border)] px-7 text-sm font-semibold text-[var(--text)] sm:w-auto"
                      >
                        Return Home
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Live Summary */}
          <aside className="min-w-0 lg:col-span-4">
            <div className="sticky top-24 rounded-[24px] border border-[var(--border)] bg-[var(--bg-soft)] p-6">
              <h3 className="font-display text-lg font-extrabold text-[var(--text)]">
                Appointment summary
              </h3>

              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
                  <dt className="text-[var(--text-secondary)]">Service</dt>
                  <dd className="text-right font-semibold text-[var(--text)]">
                    {selectedService ? selectedService.name : 'Not selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-3">
                  <dt className="text-[var(--text-secondary)]">Stylist</dt>
                  <dd className="font-semibold text-[var(--text)]">
                    {selectedStylist || 'Any available'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-3">
                  <dt className="text-[var(--text-secondary)]">Date</dt>
                  <dd className="font-semibold text-[var(--text)]">
                    {formatReadableDate(selectedDate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-3">
                  <dt className="text-[var(--text-secondary)]">Time</dt>
                  <dd className="tabular-nums font-semibold text-[var(--text)]">
                    {selectedSlot || 'Not picked yet'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 pt-1">
                  <dt className="font-semibold text-[var(--text)]">Estimated starting price</dt>
                  <dd className="font-display tabular-nums text-xl font-extrabold text-[#7A2E5A] dark:text-[#E08FBD]">
                    ₹{selectedService ? selectedService.price.toLocaleString('en-IN') : '—'}
                  </dd>
                </div>
                {appliedOffer && (
                  <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-3">
                    <dt className="text-[var(--text-secondary)]">Offer code</dt>
                    <dd className="rounded-full bg-[var(--lilac)] px-3 py-0.5 text-xs font-bold text-[#7A2E5A] dark:text-[#F5F0F6]">
                      {appliedOffer}
                    </dd>
                  </div>
                )}
              </dl>

              <p className="mt-5 rounded-2xl bg-[var(--card)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                Pay directly at the studio after your service. Free rescheduling via WhatsApp up to
                2 hours before your slot.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
