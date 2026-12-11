import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Clock, ArrowRight } from 'lucide-react'
import { SALON_CONFIG, type SalonService, type ServiceCategory } from '../config'
import { fetchServices } from '../lib/salonStore'
import { RevealSection } from './MotionPrimitives'

export function ServicesSection() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('Hair')
  const [services, setServices] = useState<SalonService[]>([...SALON_CONFIG.defaultServices])
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    let active = true
    fetchServices(false).then((list) => {
      if (active && list.length > 0) {
        setServices(list)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const filtered = services.filter((s) => s.category === activeCategory && s.active)

  return (
    <RevealSection
      id="services"
      ariaLabelledBy="services-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              id="services-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl"
            >
              Services & transparent prices
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)] sm:text-lg">
              Clear starting rates in rupees before we begin. Every visit includes a quick
              consultation.
            </p>
          </div>

          <Link
            to="/book"
            className="btn-press inline-flex h-11 w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-5 text-sm font-semibold text-[var(--text)] hover:border-[#7A2E5A]/40"
          >
            View all slots
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Service categories"
          className="mt-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar"
        >
          {SALON_CONFIG.categories.map((cat) => {
            const selected = cat === activeCategory
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveCategory(cat)}
                className={`btn-press chip h-11 shrink-0 cursor-pointer rounded-full px-5 text-sm font-semibold ${
                  selected
                    ? 'bg-[#7A2E5A] text-white shadow-sm dark:bg-[#E08FBD] dark:text-[#120F13]'
                    : 'border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)] hover:border-[#7A2E5A]/40'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Service Rows */}
        <AnimatePresence mode="popLayout">
          <motion.div
            key={activeCategory}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mt-6 grid gap-4 md:grid-cols-2"
          >
            {filtered.length === 0 ? (
              <div className="col-span-full rounded-[20px] border border-[var(--border)] bg-[var(--bg-soft)] p-8 text-center text-sm text-[var(--text-secondary)]">
                No active services in {activeCategory} right now. Check other tabs or contact us on
                WhatsApp.
              </div>
            ) : (
              filtered.map((service) => (
                <div
                  key={service.id}
                  className="card-lift flex items-center justify-between gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs sm:p-6"
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-extrabold [overflow-wrap:anywhere] text-[var(--text)] sm:text-xl">
                      {service.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-[var(--text-secondary)]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#7A2E5A] dark:text-[#E08FBD]" />
                        {service.duration_minutes} mins
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-semibold text-[#7A2E5A] dark:text-[#E08FBD]">
                        From ₹{service.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/book?service=${encodeURIComponent(service.id)}`}
                    className="btn-press inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#E9D5E2] px-5 text-sm font-bold text-[#7A2E5A] hover:bg-[#7A2E5A] hover:text-white dark:bg-[#2D2231] dark:text-[#F5F0F6] dark:hover:bg-[#E08FBD] dark:hover:text-[#120F13]"
                  >
                    Book
                  </Link>
                </div>
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </RevealSection>
  )
}
