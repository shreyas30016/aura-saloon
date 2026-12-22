import { Link } from 'react-router-dom'
import { Clock, MapPin, Phone, MessageCircle, Lock } from 'lucide-react'
import { SALON_CONFIG } from '../config'
import { buildWhatsAppEnquiryUrl } from '../lib/salonStore'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer
      id="contact"
      className="border-t border-[var(--border)] bg-[var(--bg-soft)] pt-14 pb-24 sm:pt-16 md:pb-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & address */}
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={SALON_CONFIG.logo.imageUrlLight}
                alt={SALON_CONFIG.brandName}
                loading="lazy"
                className="h-11 w-auto object-contain dark:hidden"
              />
              <img
                src={SALON_CONFIG.logo.imageUrlDark}
                alt={SALON_CONFIG.brandName}
                loading="lazy"
                className="hidden h-11 w-auto object-contain dark:block"
              />
              <div>
                <h2 className="font-display text-xl font-extrabold text-[var(--text)] sm:text-2xl">
                  {SALON_CONFIG.brandName}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">{SALON_CONFIG.tagline}</p>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-3 text-sm text-[var(--text-secondary)]">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#7A2E5A] dark:text-[#E08FBD]" />
              <div>
                <p className="font-medium text-[var(--text)]">{SALON_CONFIG.contact.addressLine1}</p>
                <p>{SALON_CONFIG.contact.addressLine2}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={SALON_CONFIG.contact.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-press inline-flex h-11 items-center gap-2 rounded-full bg-[#7A2E5A] px-5 text-sm font-semibold text-white hover:bg-[#642348] dark:bg-[#E08FBD] dark:text-[#120F13]"
              >
                <MapPin className="h-4 w-4" />
                Open in Google Maps
              </a>
              <a
                href={SALON_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-press inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-semibold text-[var(--text)] hover:border-[#FF4D9D]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 text-[#FF4D9D]"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                {SALON_CONFIG.contact.instagramHandle}
              </a>
            </div>
          </div>

          {/* Phones & WhatsApp */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-base font-extrabold text-[var(--text)]">
              Call or WhatsApp
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${SALON_CONFIG.contact.phonePrimary.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2.5 font-medium text-[var(--text)] hover:text-[#7A2E5A] dark:hover:text-[#E08FBD]"
                >
                  <Phone className="h-4 w-4 text-[#7A2E5A] dark:text-[#E08FBD]" />
                  <span className="tabular-nums">{SALON_CONFIG.contact.phonePrimary}</span>
                  <span className="rounded-full bg-[var(--lilac)] px-2 py-0.5 text-[11px] font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                    Front Desk
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${SALON_CONFIG.contact.phoneSecondary.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-2.5 font-medium text-[var(--text)] hover:text-[#7A2E5A] dark:hover:text-[#E08FBD]"
                >
                  <Phone className="h-4 w-4 text-[#7A2E5A] dark:text-[#E08FBD]" />
                  <span className="tabular-nums">{SALON_CONFIG.contact.phoneSecondary}</span>
                  <span className="rounded-full bg-[var(--lilac)] px-2 py-0.5 text-[11px] font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                    Bridal Desk
                  </span>
                </a>
              </li>
              <li className="pt-1">
                <a
                  href={buildWhatsAppEnquiryUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-press inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-bold text-[#0C0A0C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Booking Desk
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-extrabold text-[var(--text)]">
              Studio Hours
            </h3>
            <div className="mt-4 space-y-2.5 text-sm">
              {SALON_CONFIG.hours.weekly.map((row) => (
                <div key={row.days} className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#7A2E5A] dark:text-[#E08FBD]" />
                  <div>
                    <p className="font-medium text-[var(--text)]">{row.days}</p>
                    <p className="tabular-nums text-[var(--text-secondary)]">{row.time}</p>
                  </div>
                </div>
              ))}
              <div className="pt-3">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7A2E5A] underline decoration-[#FF4D9D]/50 underline-offset-4 hover:text-[#FF4D9D] dark:text-[#E08FBD]"
                >
                  Reserve a slot online →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} {SALON_CONFIG.brandName}. Kankavli, Maharashtra.
            {/* Demo notice: Images in /public/images are AI-generated placeholders and can be replaced directly with studio photos. */}
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
            >
              <Lock className="h-3.5 w-3.5" />
              Owner Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
