import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, Moon, Sun, X, MessageCircle } from 'lucide-react'
import { SALON_CONFIG } from '../config'

const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#gallery' },
  { label: 'Reels', href: '#reels' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

interface HeaderProps {
  dark: boolean
  onToggleTheme: () => void
}

export function Header({ dark, onToggleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const handleNavClick = (href: string) => {
    setMenuOpen(false)
    if (location.pathname !== '/') {
      navigate(`/${href}`)
      return
    }
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
    }
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#7A2E5A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-40 transition-shadow duration-200 ${
          scrolled
            ? 'border-b border-[var(--border)] bg-white/95 shadow-xs backdrop-blur-md dark:bg-[#120F13]/95'
            : 'border-b border-transparent bg-white/92 backdrop-blur-md dark:bg-[#120F13]/92'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            to="/"
            className="group flex items-center rounded-xl py-1 focus-visible:outline-offset-4"
            aria-label={`${SALON_CONFIG.brandName} home`}
          >
            <img
              src={dark ? SALON_CONFIG.logo.imageUrlDark : SALON_CONFIG.logo.imageUrlLight}
              alt={SALON_CONFIG.brandName}
              className="h-9 w-auto object-contain transition-transform duration-150 group-hover:scale-[1.02] sm:h-11"
            />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => handleNavClick(item.href)}
                className="btn-press cursor-pointer rounded-full px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)] hover:border-[#7A2E5A]/40 dark:hover:border-[#E08FBD]/40"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/book"
              onClick={() => setMenuOpen(false)}
              className="btn-press hidden h-11 shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-[#7A2E5A] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[#66234a] dark:bg-[#E08FBD] dark:text-[#120F13] dark:hover:bg-[#ea9fcb] sm:inline-flex"
            >
              Book now
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)] md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed header height spacer */}
      <div
        aria-hidden="true"
        className="h-16 sm:h-20"
        style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}
      />

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-nav-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.2 }}
            className="fixed inset-0 z-50 bg-[#0C0A0C]/55 backdrop-blur-sm md:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.24, ease: [0.23, 1, 0.32, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="mx-3 mt-3 rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl"
              style={{ marginTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-display text-lg font-extrabold text-[var(--text)]">
                  {SALON_CONFIG.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="btn-press flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text)]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavClick(item.href)}
                    className="btn-press flex h-12 w-full items-center justify-between rounded-2xl px-4 text-left text-base font-medium text-[var(--text)] hover:bg-[var(--bg-soft)]"
                  >
                    <span>{item.label}</span>
                    <span className="text-xs text-[var(--text-secondary)]">→</span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-4">
                <Link
                  to="/book"
                  onClick={() => setMenuOpen(false)}
                  className="btn-press flex h-12 w-full items-center justify-center rounded-full bg-[#7A2E5A] px-6 text-base font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
                >
                  Book now
                </Link>
                <a
                  href={`https://wa.me/${SALON_CONFIG.contact.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-base font-semibold text-[#0C0A0C]"
                >
                  <MessageCircle className="h-5 w-5" />
                  Chat on WhatsApp
                </a>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating WhatsApp Button */}
      <a
        href={`https://wa.me/${SALON_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
          `Hi ${SALON_CONFIG.shortName}! I'd like to enquire about an appointment.`
        )}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Message Aura Unisex Salon on WhatsApp"
        className="btn-press fixed right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-bold text-[#0C0A0C] shadow-lg shadow-black/20 md:hidden"
        style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <MessageCircle className="h-5 w-5 fill-current" />
        <span>WhatsApp</span>
      </a>
    </>
  )
}
