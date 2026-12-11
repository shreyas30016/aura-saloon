import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SALON_CONFIG } from '../config'
import { RevealSection } from './MotionPrimitives'

export function GallerySection() {
  return (
    <RevealSection
      id="gallery"
      ariaLabelledBy="gallery-heading"
      className="bg-[var(--bg-soft)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="gallery-heading"
              className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl"
            >
              Inside our studio
            </h2>
            <p className="mt-3 max-w-xl text-base text-[var(--text-secondary)]">
              Haircuts, balayage, bridal artistry, skin rituals, and crisp men’s fades.
              {/* Demo placeholder comment: gallery-1..8.webp are AI placeholders; swap files in /public/images */}
            </p>
          </div>
          <Link
            to="/book"
            className="btn-press inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[#7A2E5A] px-6 text-sm font-semibold text-white dark:bg-[#E08FBD] dark:text-[#120F13]"
          >
            Book your look
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Masonry Gallery */}
        <div className="mt-10 columns-2 gap-4 space-y-4 md:columns-4">
          {SALON_CONFIG.gallery.map((item) => (
            <figure
              key={item.id}
              className="photo-zoom group relative break-inside-avoid overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--card)]"
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className={`w-full object-cover ${item.tall ? 'aspect-[3/4]' : 'aspect-[4/4.3]'}`}
              />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-[#0C0A0C]/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                {item.tag}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </RevealSection>
  )
}

export function TeamSection() {
  return (
    <RevealSection
      id="team"
      ariaLabelledBy="team-heading"
      className="py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="team-heading"
            className="font-display text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl"
          >
            Meet the stylists
          </h2>
          <p className="mt-3 text-base text-[var(--text-secondary)] sm:text-lg">
            Pick who sits behind your chair — every booking lets you request your preferred artist.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SALON_CONFIG.team.map((member) => (
            <article
              key={member.id}
              className="card-lift photo-zoom flex min-w-0 flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--card)] shadow-xs"
            >
              <div className="aspect-[3/4] overflow-hidden bg-[var(--bg-soft)]">
                <img
                  src={member.image}
                  alt={member.alt}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5 lg:p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-extrabold text-[var(--text)]">
                      {member.name}
                    </h3>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--lilac)] px-3 py-1 text-xs font-semibold text-[#7A2E5A] dark:text-[#F5F0F6]">
                      {member.experience}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#7A2E5A] dark:text-[#E08FBD]">
                    {member.role}
                  </p>
                  <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{member.specialty}</p>
                </div>
                <Link
                  to={`/book?stylist=${encodeURIComponent(member.name)}`}
                  className="btn-press mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#7A2E5A] px-5 text-sm font-semibold text-white hover:bg-[#642349] dark:bg-[#E08FBD] dark:text-[#120F13]"
                >
                  Book with {member.name}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>
  )
}

export function OffersStrip() {
  return (
    <RevealSection ariaLabelledBy="offers-heading" className="pb-16 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[24px] bg-gradient-to-br from-[#7A2E5A] via-[#6B234E] to-[#FF4D9D] p-6 text-white shadow-xl sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2
                id="offers-heading"
                className="font-display text-2xl font-extrabold sm:text-3xl"
              >
                Save on your next studio session
              </h2>
            </div>
            <Link
              to="/book"
              className="btn-press inline-flex h-11 w-fit shrink-0 items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-[#0C0A0C]"
            >
              Claim & Book
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SALON_CONFIG.offers.map((offer) => (
              <Link
                key={offer.id}
                to={`/book?offer=${encodeURIComponent(offer.code)}`}
                className="card-lift flex min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border border-white/20 bg-white/10 p-5 backdrop-blur-md transition-colors hover:bg-white/15"
              >
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                    {offer.badge}
                  </span>
                  <h3 className="mt-3 font-display text-base leading-snug font-extrabold [overflow-wrap:anywhere] xl:text-lg">
                    {offer.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-white/85">{offer.detail}</p>
                </div>
                <p className="mt-4 text-xs font-semibold tracking-wider text-white/95">
                  Code: <span className="rounded bg-black/25 px-2 py-0.5">{offer.code}</span>
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </RevealSection>
  )
}
