import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Pause, Play, Star, Video, X } from 'lucide-react'
import { SALON_CONFIG, type ReviewItem } from '../config'
import { CountUpMetric, RevealSection } from './MotionPrimitives'

export function ReviewsSection() {
  const reviews = SALON_CONFIG.reviews
  const [activeIdx, setActiveIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [storyReview, setStoryReview] = useState<ReviewItem | null>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (paused || reduceMotion) return
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % reviews.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [paused, reduceMotion, reviews.length])

  const prev = () => setActiveIdx((i) => (i - 1 + reviews.length) % reviews.length)
  const next = () => setActiveIdx((i) => (i + 1) % reviews.length)

  return (
    <RevealSection
      id="reviews"
      ariaLabelledBy="reviews-heading"
      className="py-16 sm:py-24"
    >
      <div
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            {/* Google-style rating pill */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#0C0A0C] shadow-xs">
                G
              </span>
              <span className="font-display text-base font-extrabold text-[var(--text)]">
                <CountUpMetric target={4.8} decimals={1} />
              </span>
              <span className="flex items-center gap-0.5 text-[#F59E0B]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </span>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                (<CountUpMetric target={500} suffix="+" /> Google reviews)
              </span>
            </div>

            <h2
              id="reviews-heading"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl"
            >
              Kankavli’s trusted chair
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume auto-sliding reviews' : 'Pause auto-sliding reviews'}
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text)]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Auto-sliding Review Cards */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[0, 1, 2].map((offset) => {
            const review = reviews[(activeIdx + offset) % reviews.length]
            const isLead = offset === 0
            return (
              <motion.article
                key={`${review.id}-${offset}`}
                layout={!reduceMotion}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0.7, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                className={`card-lift flex min-w-0 flex-col justify-between rounded-[20px] border p-6 ${
                  isLead
                    ? 'border-[#7A2E5A]/35 bg-[var(--bg-soft)] shadow-md dark:border-[#E08FBD]/35'
                    : 'border-[var(--border)] bg-[var(--card)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-[#F59E0B]" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[var(--text-secondary)]">{review.timeAgo}</span>
                  </div>

                  {review.isVideo && review.posterImage && (
                    <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-2xl bg-[#0C0A0C]">
                      <img
                        src={review.posterImage}
                        alt={`Client highlight for ${review.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-85"
                      />
                      <button
                        type="button"
                        onClick={() => setStoryReview(review)}
                        aria-label={`Open client highlight from ${review.name}`}
                        className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/25 text-white transition-colors hover:bg-black/40"
                      >
                        <span className="flex items-center gap-2 rounded-full bg-[#0C0A0C]/80 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                          <Video className="h-4 w-4 text-[#FF4D9D]" />
                          {review.videoUrl ? 'Play video review' : 'View client story'}
                        </span>
                      </button>
                    </div>
                  )}

                  <p className="mt-4 text-sm leading-relaxed text-[var(--text)] sm:text-base">
                    “{review.text}”
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
                  <div>
                    <p className="font-display text-sm font-extrabold text-[var(--text)]">
                      {review.name}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{review.service}</p>
                  </div>
                  <span className="rounded-full bg-[var(--lilac)] px-2.5 py-1 text-[11px] font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                    Verified
                  </span>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>

      {storyReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Client story from ${storyReview.name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setStoryReview(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-display text-lg font-extrabold text-[var(--text)]">
                  {storyReview.name}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{storyReview.service}</p>
              </div>
              <button
                type="button"
                onClick={() => setStoryReview(null)}
                aria-label="Close client story"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {storyReview.videoUrl ? (
              <video
                src={storyReview.videoUrl}
                poster={storyReview.posterImage}
                controls
                autoPlay
                playsInline
                className="aspect-[16/10] w-full rounded-2xl bg-black object-cover"
              />
            ) : (
              storyReview.posterImage && (
                <img
                  src={storyReview.posterImage}
                  alt={storyReview.name}
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
              )
            )}

            <p className="mt-4 text-sm leading-relaxed text-[var(--text)]">
              “{storyReview.text}”
            </p>
            <Link
              to="/book"
              onClick={() => setStoryReview(null)}
              className="btn-press mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#7A2E5A] px-5 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
            >
              Book this service
            </Link>
          </div>
        </div>
      )}
    </RevealSection>
  )
}
