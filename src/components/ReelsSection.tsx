import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Play, ExternalLink, X } from 'lucide-react'
import { SALON_CONFIG, type ReelItem } from '../config'
import { RevealSection } from './MotionPrimitives'

function reelTagDescription(tag: string): string {
  if (tag.includes('Hair')) return 'Frizz-free keratin gloss & precision blow-dry at our Kankavli studio.'
  if (tag.includes('Bridal')) return 'Lightweight HD bridal finish engineered for all-day comfort.'
  return 'Clean temple taper fade, beard detailing & hot towel finish.'
}

export function ReelsSection() {
  const reels = SALON_CONFIG.reels
  const [activeIndex, setActiveIndex] = useState<number>(1)
  const [unmutedId, setUnmutedId] = useState<string | null>(null)
  const [modalReel, setModalReel] = useState<ReelItem | null>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({})

  const handleSelectReel = (idx: number, reel: ReelItem) => {
    setActiveIndex(idx)
    if (reel.videoUrl) {
      const vid = videoRefs.current[reel.id]
      const nextUnmuted = unmutedId === reel.id ? null : reel.id
      setUnmutedId(nextUnmuted)
      if (vid) {
        vid.muted = nextUnmuted !== reel.id
        vid.play().catch(() => {})
      }
    } else {
      setUnmutedId((prev) => (prev === reel.id ? null : reel.id))
      setModalReel(reel)
    }
  }

  const scrollTrack = (direction: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(reels.length - 1, activeIndex + direction))
    setActiveIndex(nextIdx)
    const el = trackRef.current
    if (el) {
      const card = el.children[nextIdx] as HTMLElement | undefined
      card?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }

  return (
    <RevealSection
      id="reels"
      ariaLabelledBy="reels-heading"
      className="bg-[#0C0A0C] py-16 text-[#F5F0F6] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D9D]/15 px-3.5 py-1.5 text-xs font-semibold text-[#FF4D9D]">
              {SALON_CONFIG.contact.instagramHandle}
            </span>
            <h2
              id="reels-heading"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
            >
              Fresh from our reels
            </h2>
            <p className="mt-3 max-w-xl text-base text-[#B7ACB9]">
              Vertical studio clips straight from the chair. Tap the centre reel to play with sound
              or swipe across.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTrack(-1)}
              aria-label="Previous reel"
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack(1)}
              aria-label="Next reel"
              className="btn-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal 9:16 Carousel */}
        <div
          ref={trackRef}
          className="mt-10 flex items-center gap-5 overflow-x-auto pb-4 snap-x snap-mandatory md:grid md:grid-cols-3 md:items-center md:gap-7 md:overflow-visible no-scrollbar"
          style={{ touchAction: 'pan-y' }}
        >
          {reels.map((reel, idx) => {
            const isCenter = idx === activeIndex
            const isSoundOn = unmutedId === reel.id
            return (
              <article
                key={reel.id}
                className={`snap-center shrink-0 transition-transform duration-300 ${
                  isCenter
                    ? 'w-[78vw] max-w-[330px] md:w-full md:max-w-none md:scale-[1.04]'
                    : 'w-[70vw] max-w-[290px] opacity-85 md:w-full md:max-w-none md:scale-95 md:hover:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectReel(idx, reel)}
                  aria-label={`Play reel: ${reel.title}`}
                  className={`group relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[20px] border text-left ${
                    isCenter
                      ? 'border-[#FF4D9D]/70 shadow-[0_24px_60px_-15px_rgba(255,77,157,0.35)]'
                      : 'border-white/15'
                  }`}
                >
                  {reel.videoUrl ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[reel.id] = el
                      }}
                      src={reel.videoUrl}
                      poster={reel.poster}
                      autoPlay={isCenter}
                      muted={!isSoundOn}
                      loop
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={reel.poster}
                      alt={`${reel.title} — ${reel.tag} reel cover`}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-700 ${
                        isCenter ? 'scale-[1.03]' : 'group-hover:scale-105'
                      }`}
                    />
                  )}

                  {/* Subtle gradient overlay for readable text */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0A0C]/90 via-transparent to-[#0C0A0C]/30" />

                  {/* Top status bar */}
                  <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                    <span className="rounded-full bg-[#0C0A0C]/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      {reel.tag}
                    </span>
                    {reel.videoUrl && (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0C0A0C]/70 text-white backdrop-blur-md">
                        {isSoundOn ? <Volume2 className="h-4 w-4 text-[#FF4D9D]" /> : <VolumeX className="h-4 w-4" />}
                      </span>
                    )}
                  </div>

                  {/* Center play indicator */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-full border border-white/30 backdrop-blur-md transition-transform duration-200 group-hover:scale-110 ${
                        isCenter ? 'bg-[#FF4D9D]/90 text-white' : 'bg-[#0C0A0C]/65 text-white'
                      }`}
                    >
                      <Play className="ml-0.5 h-6 w-6 fill-current" />
                    </span>
                  </div>

                  {/* Bottom title */}
                  <div className="absolute inset-x-4 bottom-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-white/75">
                      <span>{reel.videoUrl ? (isCenter ? 'Playing muted · Tap for sound' : 'Tap to play') : 'Studio Reel'}</span>
                      <span className="tabular-nums">{reel.duration}</span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-extrabold text-white">
                      {reel.title}
                    </h3>
                  </div>
                </button>
              </article>
            )
          })}
        </div>
      </div>

      {/* Reel Preview Dialog (for Instagram-linked posters without direct MP4) */}
      {modalReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalReel.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setModalReel(null)}
        >
          <div
            className="relative w-full max-w-sm overflow-hidden rounded-[24px] border border-white/15 bg-[#1B161D] p-4 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-[#FF4D9D]">{modalReel.tag}</span>
                <h3 className="font-display text-lg font-extrabold">{modalReel.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalReel(null)}
                aria-label="Close reel preview"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[18px] bg-black">
              <img
                src={modalReel.poster}
                alt={modalReel.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-4">
                <p className="text-xs text-white/85">
                  {reelTagDescription(modalReel.tag)}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link
                    to="/book"
                    onClick={() => setModalReel(null)}
                    className="btn-press inline-flex h-11 items-center justify-center rounded-full bg-white px-3 text-xs font-bold text-[#0C0A0C]"
                  >
                    Book this look
                  </Link>
                  <a
                    href={modalReel.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-press inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#FF4D9D] px-3 text-xs font-bold text-white"
                  >
                    Instagram
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </RevealSection>
  )
}
