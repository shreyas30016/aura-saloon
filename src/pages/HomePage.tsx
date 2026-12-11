import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Clock, Play, Star } from 'lucide-react'
import { SALON_CONFIG } from '../config'
import { AnimatedHeadline, CountUpMetric } from '../components/MotionPrimitives'
import { ServicesSection } from '../components/ServicesSection'
import { TransformationSlider } from '../components/TransformationSlider'
import { ReelsSection } from '../components/ReelsSection'
import { ReviewsSection } from '../components/ReviewsSection'
import { GallerySection, OffersStrip, TeamSection } from '../components/GalleryTeamOffers'

export function HomePage() {
  const reduceMotion = useReducedMotion()

  const scrollToReels = () => {
    const el = document.querySelector('#reels')
    el?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <main id="main-content">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-6 pb-12 sm:pt-10 sm:pb-16 lg:min-h-[calc(100svh-5rem)] lg:flex lg:items-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Copy */}
            <div className="lg:col-span-6">
              <AnimatedHeadline
                text={SALON_CONFIG.hero.headline}
                className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight text-[var(--text)] sm:text-6xl xl:text-[64px]"
              />

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {SALON_CONFIG.hero.subcopy}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/book"
                  className="btn-press inline-flex h-12 items-center justify-center rounded-full bg-[#7A2E5A] px-7 text-base font-semibold text-white shadow-lg shadow-[#7A2E5A]/25 hover:bg-[#642348] dark:bg-[#E08FBD] dark:text-[#120F13]"
                >
                  {SALON_CONFIG.hero.primaryCta}
                </Link>
                <button
                  type="button"
                  onClick={scrollToReels}
                  className="btn-press inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-soft)] px-6 text-base font-semibold text-[var(--text)] hover:border-[#FF4D9D]/50"
                >
                  <Play className="h-4 w-4 fill-current text-[#FF4D9D]" />
                  {SALON_CONFIG.hero.secondaryCta}
                </button>
              </div>

              {/* Trust line */}
              <div className="mt-7 flex flex-wrap items-center gap-2.5 text-sm font-medium text-[var(--text)]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-soft)] px-3 py-1 font-bold">
                  <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                  <CountUpMetric target={4.8} decimals={1} />
                </span>
                <span className="text-[var(--text-secondary)]">
                  rating | <strong className="text-[var(--text)]"><CountUpMetric target={500} suffix="+" /></strong> happy clients
                </span>
              </div>
            </div>

            {/* Right Visual Collage */}
            <div className="relative mx-auto w-full max-w-[460px] lg:col-span-6 lg:max-w-none">
              {/* Soft plum-to-pink glow behind */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[40px] bg-gradient-to-tr from-[#7A2E5A]/25 via-[#FF4D9D]/20 to-[#E9D5E2]/45 blur-3xl dark:from-[#7A2E5A]/35 dark:via-[#FF4D9D]/20 dark:to-transparent"
              />

              <div className="relative mx-auto max-w-[440px]">
                {/* Main 3:4 tall rounded photo */}
                <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--bg-soft)] shadow-2xl">
                  <img
                    src={SALON_CONFIG.hero.images.main}
                    alt={SALON_CONFIG.hero.images.mainAlt}
                    className="h-full w-full object-cover"
                    fetchPriority="high"
                  />
                </div>

                {/* Top sticker badge */}
                <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-2 text-xs font-bold text-[#0C0A0C] shadow-lg backdrop-blur-md sm:-left-6">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#7A2E5A]" />
                  {SALON_CONFIG.hero.badges.top}
                </div>

                {/* Floating square image 1 (top-right) */}
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
                  transition={
                    reduceMotion
                      ? undefined
                      : { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="absolute -right-2 top-14 z-10 h-24 w-24 overflow-hidden rounded-[20px] border-4 border-[var(--bg)] shadow-xl sm:-right-7 sm:h-32 sm:w-32"
                >
                  <img
                    src={SALON_CONFIG.hero.images.floatTop}
                    alt={SALON_CONFIG.hero.images.floatTopAlt}
                    className="h-full w-full object-cover"
                  />
                </motion.div>

                {/* Floating square image 2 (bottom-left) */}
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, 8, 0] }}
                  transition={
                    reduceMotion
                      ? undefined
                      : { duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }
                  }
                  className="absolute -left-2 bottom-14 z-10 h-24 w-24 overflow-hidden rounded-[20px] border-4 border-[var(--bg)] shadow-xl sm:-left-8 sm:h-32 sm:w-32"
                >
                  <img
                    src={SALON_CONFIG.hero.images.floatBottom}
                    alt={SALON_CONFIG.hero.images.floatBottomAlt}
                    className="h-full w-full object-cover"
                  />
                </motion.div>

                {/* Bottom sticker badge */}
                <div className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#0C0A0C]/88 px-3.5 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-md sm:left-auto sm:-right-4">
                  <Clock className="h-3.5 w-3.5 text-[#25D366]" />
                  {SALON_CONFIG.hero.badges.bottom}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SLOW MARQUEE STRIP */}
      <div
        aria-label="Popular salon services"
        className="overflow-hidden border-y border-[var(--border)] bg-[var(--bg-soft)] py-3.5"
      >
        <div className="animate-marquee items-center gap-8 whitespace-nowrap">
          {[...SALON_CONFIG.marqueeItems, ...SALON_CONFIG.marqueeItems].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-8 text-sm font-semibold text-[var(--text)]"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF4D9D]" />
            </span>
          ))}
        </div>
      </div>

      <ServicesSection />
      {SALON_CONFIG.showTransformations && <TransformationSlider />}
      <ReelsSection />
      <ReviewsSection />
      <GallerySection />
      <TeamSection />
      <OffersStrip />
    </main>
  )
}
