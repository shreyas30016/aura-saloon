import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftRight } from 'lucide-react'
import { SALON_CONFIG } from '../config'

export function TransformationSlider() {
  const [activeId, setActiveId] = useState<string>(SALON_CONFIG.transformations[0].id)
  const [position, setPosition] = useState<number>(52)
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const current =
    SALON_CONFIG.transformations.find((item) => item.id === activeId) ??
    SALON_CONFIG.transformations[0]

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.max(4, Math.min(96, Math.round(pct * 10) / 10)))
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    setIsDragging(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setPosition((p) => Math.max(4, p - 5))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setPosition((p) => Math.min(96, p + 5))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setPosition(4)
    } else if (e.key === 'End') {
      e.preventDefault()
      setPosition(96)
    }
  }

  return (
    <section
      id="transformations"
      className="bg-[var(--bg-soft)] py-16 sm:py-24"
      aria-labelledby="transformations-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              id="transformations-heading"
              className="font-display text-[22px] leading-tight font-extrabold tracking-tight text-[var(--text)] [overflow-wrap:anywhere] sm:text-5xl"
            >
              Sample transformations
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)] sm:text-lg">
              Drag the divider to compare before and after finishes.
              {SALON_CONFIG.transformations.length > 1 ? ' Switch looks below.' : ''}
            </p>
          </div>

          {/* Switcher chips */}
          {SALON_CONFIG.transformations.length > 1 && (
            <div
              role="tablist"
              aria-label="Choose transformation look"
              className="flex flex-wrap gap-2"
            >
              {SALON_CONFIG.transformations.map((item) => {
                const selected = item.id === current.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveId(item.id)
                      setPosition(52)
                    }}
                    className={`btn-press chip h-11 cursor-pointer rounded-full px-5 text-sm font-semibold ${
                      selected
                        ? 'bg-[#7A2E5A] text-white shadow-sm dark:bg-[#E08FBD] dark:text-[#120F13]'
                        : 'border border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:border-[#7A2E5A]/40'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Comparison Viewport */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              role="slider"
              tabIndex={0}
              aria-label={`Before and after comparison for ${current.label}`}
              aria-valuemin={4}
              aria-valuemax={96}
              aria-valuenow={Math.round(position)}
              aria-valuetext={`${Math.round(position)}% before image visible`}
              className="drag-handle relative aspect-[16/10] w-full cursor-ew-resize overflow-hidden rounded-[20px] border border-[var(--border)] bg-[#1B161D] shadow-xl select-none"
              style={{ touchAction: 'none' }}
            >
              {/* After layer (base) */}
              <img
                src={current.afterImage}
                alt={current.afterAlt}
                loading="lazy"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />

              {/* Before layer (clipped) */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  clipPath: `inset(0 ${100 - position}% 0 0)`,
                }}
              >
                <img
                  src={current.beforeImage}
                  alt={current.beforeAlt}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Corner tags */}
              <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#0C0A0C]/75 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                Before
              </span>
              <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#7A2E5A]/90 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                After
              </span>

              {/* Divider bar & drag knob */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#7A2E5A] text-white shadow-lg">
                  <ArrowLeftRight className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="rounded-[20px] border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8 lg:col-span-4">
            <span className="inline-block rounded-full bg-[var(--lilac)] px-3 py-1 text-xs font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
              {current.duration}
            </span>
            <h3 className="mt-4 font-display text-2xl font-extrabold text-[var(--text)]">
              {current.label}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {current.subtitle}
            </p>
            <p className="mt-4 rounded-2xl bg-[var(--bg-soft)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Includes a complimentary strand & scalp check, humidity-lock finish, and tailored home
              aftercare guidance.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/book"
                className="btn-press inline-flex h-12 items-center justify-center rounded-full bg-[#7A2E5A] px-6 text-sm font-semibold text-white hover:bg-[#632248] dark:bg-[#E08FBD] dark:text-[#120F13]"
              >
                Book {current.label}
              </Link>
              <p className="px-1 text-center text-xs text-[var(--text-secondary)]">
                Slide left or right to compare finishes
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
