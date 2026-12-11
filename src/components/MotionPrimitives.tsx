import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

export function AnimatedHeadline({
  text,
  className = '',
}: {
  text: string
  className?: string
}) {
  const reduceMotion = useReducedMotion()
  const words = text.split(' ')

  if (reduceMotion) {
    return <h1 className={className}>{text}</h1>
  }

  return (
    <h1 className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '28%', opacity: 1 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.28,
              delay: Math.min(idx * 0.03, 0.16),
              ease: EASE_OUT,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h1>
  )
}

export function RevealSection({
  children,
  className = '',
  id,
  ariaLabelledBy,
}: {
  children: ReactNode
  className?: string
  id?: string
  ariaLabelledBy?: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={className}
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0.92, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: EASE_OUT }}
    >
      {children}
    </motion.section>
  )
}

export function CountUpMetric({
  target,
  decimals = 0,
  suffix = '',
}: {
  target: number
  decimals?: number
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const startVal = Number((target * 0.84).toFixed(decimals))
  const [display, setDisplay] = useState<string>(
    reduceMotion ? target.toFixed(decimals) : startVal.toFixed(decimals)
  )

  useEffect(() => {
    if (!isInView || reduceMotion) return

    let rafId = 0
    const duration = 450
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const val = startVal + (target - startVal) * eased
      setDisplay(val.toFixed(decimals))
      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        setDisplay(target.toFixed(decimals))
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isInView, target, decimals, reduceMotion, startVal])

  return (
    <span ref={ref} className="tabular-nums">
      {reduceMotion ? target.toFixed(decimals) : display}
      {suffix}
    </span>
  )
}

export function SuccessCheckCelebration() {
  const reduceMotion = useReducedMotion()
  const confettiDots = [
    { x: -46, y: -34, color: '#FF4D9D' },
    { x: 46, y: -36, color: '#7A2E5A' },
    { x: -54, y: 8, color: '#25D366' },
    { x: 54, y: 10, color: '#E08FBD' },
    { x: -24, y: -52, color: '#25D366' },
    { x: 26, y: -50, color: '#FF4D9D' },
  ]

  return (
    <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
      {!reduceMotion &&
        confettiDots.map((dot, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: dot.color }}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: [1, 1, 0], x: dot.x, y: dot.y, scale: [0.6, 1.15, 0.4] }}
            transition={{ duration: 0.65, delay: 0.12 + i * 0.03, ease: EASE_OUT }}
          />
        ))}

      <motion.div
        initial={reduceMotion ? { opacity: 1 } : { scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
        className="flex h-20 w-20 items-center justify-center rounded-full bg-[#25D366]/15 text-[#25D366]"
      >
        <svg viewBox="0 0 52 52" className="h-11 w-11" fill="none" aria-hidden="true">
          <circle cx="26" cy="26" r="22" stroke="currentColor" strokeWidth="3" opacity="0.3" />
          <motion.path
            d="M16 26.5l7 7 14-15"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.38, delay: 0.1, ease: EASE_OUT }}
          />
        </svg>
      </motion.div>
    </div>
  )
}
