export type ServiceCategory = 'Hair' | 'Skin' | 'Grooming' | 'Makeup' | 'Bridal'

export interface SalonService {
  id: string
  name: string
  category: ServiceCategory
  price: number
  duration_minutes: number
  active: boolean
  sort_order?: number
}

export interface ReviewItem {
  id: string
  name: string
  service: string
  rating: number
  timeAgo: string
  text: string
  isVideo?: boolean
  posterImage?: string
  videoUrl?: string
}

export interface ReelItem {
  id: string
  title: string
  tag: string
  duration: string
  poster: string
  /** Optional direct MP4/WebM URL; leave undefined to use the interactive poster + Instagram reel preview */
  videoUrl?: string
  /** Optional Instagram Reel URL or embed URL */
  instagramUrl: string
}

export interface TransformationItem {
  id: string
  label: string
  subtitle: string
  duration: string
  beforeImage: string
  afterImage: string
  beforeAlt: string
  afterAlt: string
}

export interface TeamMember {
  id: string
  name: string
  role: string
  experience: string
  specialty: string
  image: string
  alt: string
}

export interface GalleryItem {
  id: string
  image: string
  alt: string
  tag: string
  tall?: boolean
}

export interface OfferItem {
  id: string
  badge: string
  title: string
  detail: string
  code: string
}

/**
 * SINGLE SOURCE OF TRUTH FOR BRAND, THEME, CONTACT, AND CONTENT
 * Edit this file alone to rebrand the entire site for any salon.
 *
 * NOTE ON IMAGES: All images in /public/images/*.webp are AI-generated demo placeholders
 * (created with Nano Banana) and can be swapped directly by replacing the files with
 * real salon photography while keeping the same filenames.
 */
export const SALON_CONFIG = {
  brandName: 'Aura Unisex Salon & Studio',
  shortName: 'Aura',
  tagline: 'Kankavli’s modern unisex hair, skin & bridal studio',
  city: 'Kankavli, Maharashtra',

  /** Set to true once aligned before/after transformation image pairs are ready */
  showTransformations: true,

  logo: {
    markText: 'A',
    wordmark: 'Aura',
    submark: 'Unisex Salon & Studio',
    imageUrlLight: '/images/aura-logo-light.png',
    imageUrlDark: '/images/aura-logo-dark.png',
    fullImageUrl: '/images/aura-logo.webp',
  },

  colors: {
    light: {
      background: '#FFFFFF',
      softSection: '#F6F3F7',
      text: '#0C0A0C',
      secondaryText: '#6B6470',
      plumAccent: '#7A2E5A',
      hotPinkPop: '#FF4D9D',
      lilac: '#E9D5E2',
      whatsappGreen: '#25D366',
      reelsBlack: '#0C0A0C',
    },
    dark: {
      background: '#120F13',
      card: '#1B161D',
      text: '#F5F0F6',
      secondaryText: '#B7ACB9',
      accent: '#E08FBD',
    },
  },

  contact: {
    phonePrimary: '+91 878 857 2235',
    phoneSecondary: '+91 878 857 2235',
    // Route demo phone & WhatsApp inquiries to EditoLabs (+91 878 857 2235)
    whatsappNumber: '918788572235',
    whatsappDisplay: '+91 878 857 2235',
    whatsappDefaultMessage:
      'Hello EditoLabs! We viewed the Aura Unisex Salon & Studio demo website and we are interested in working with you for our website & booking system.',
    email: 'hello@aurakankavli.in',
    addressLine1: 'Shop 4 & 5, Ground Floor, Konkan Arcade',
    addressLine2: 'Near ST Stand, Mumbai–Goa Highway, Kankavli, Maharashtra 416602',
    mapUrl:
      'https://www.google.com/maps/search/?api=1&query=Konkan+Arcade+Near+ST+Stand+Kankavli+Maharashtra+416602',
    instagramHandle: '@aura.kankavli',
    instagramUrl: 'https://www.instagram.com/aura.kankavli/',
  },

  hours: {
    todayBadge: 'Open today until 8 PM',
    summary: 'Mon – Sun: 10:00 AM – 8:00 PM',
    weekly: [
      { days: 'Monday – Friday', time: '10:00 AM – 8:00 PM' },
      { days: 'Saturday – Sunday', time: '9:30 AM – 8:30 PM' },
    ],
  },

  hero: {
    headline: 'Walk in tired. Walk out sorted.',
    subcopy:
      'Precision haircuts, frizz-free keratin gloss, clean fades, glowing skin rituals, and bridal artistry — right in the heart of Kankavli.',
    primaryCta: 'Book appointment',
    secondaryCta: 'Watch reels',
    trustRating: '4.8',
    trustCount: 500,
    trustLabel: 'rating | 500+ happy clients',
    badges: {
      top: 'Free hair consultation',
      bottom: 'Open today until 8 PM',
    },
    images: {
      main: '/images/hero-main.webp',
      mainAlt:
        'Stylist blow-drying a smiling young woman’s long hair in front of a warm lit mirror at Aura Unisex Salon in Kankavli',
      floatTop: '/images/hero-float-1.webp',
      floatTopAlt: 'Close-up of glossy brown wavy hair with soft caramel highlights',
      floatBottom: '/images/hero-float-2.webp',
      floatBottomAlt: 'Confident young Indian woman with a natural glowing makeup finish',
    },
  },

  marqueeItems: [
    'Precision Haircuts',
    'Keratin Gloss',
    'Dimensional Balayage',
    'Textured Men’s Fade',
    'Hydra-Glow Facials',
    'Bridal Artistry',
    'Beard Sculpting',
    'Gel Manicure',
  ],

  categories: ['Hair', 'Skin', 'Grooming', 'Makeup', 'Bridal'] as ServiceCategory[],

  defaultServices: [
    { id: 'srv-1', name: 'Signature Haircut & Blow-Dry', category: 'Hair', price: 499, duration_minutes: 45, active: true },
    { id: 'srv-2', name: 'Keratin Gloss Smooth Therapy', category: 'Hair', price: 2999, duration_minutes: 150, active: true },
    { id: 'srv-3', name: 'Balayage & Dimensional Colour', category: 'Hair', price: 3499, duration_minutes: 180, active: true },
    { id: 'srv-4', name: 'Global Hair Colour (Ammonia-Free)', category: 'Hair', price: 1999, duration_minutes: 90, active: true },
    { id: 'srv-5', name: 'Deep Nourish Hair Spa', category: 'Hair', price: 799, duration_minutes: 45, active: true },

    { id: 'srv-6', name: 'Hydra-Glow Signature Facial', category: 'Skin', price: 1299, duration_minutes: 60, active: true },
    { id: 'srv-7', name: 'De-Tan & Brightening Cleanup', category: 'Skin', price: 699, duration_minutes: 40, active: true },
    { id: 'srv-8', name: 'O3+ Radiance Ritual', category: 'Skin', price: 1799, duration_minutes: 60, active: true },
    { id: 'srv-9', name: 'Gel Manicure & Cuticle Care', category: 'Skin', price: 799, duration_minutes: 45, active: true },

    { id: 'srv-10', name: 'Textured Fade & Styling', category: 'Grooming', price: 349, duration_minutes: 35, active: true },
    { id: 'srv-11', name: 'Beard Sculpt & Hot Towel Shave', category: 'Grooming', price: 249, duration_minutes: 25, active: true },
    { id: 'srv-12', name: 'Men’s Haircut + Charcoal Cleanup', category: 'Grooming', price: 799, duration_minutes: 60, active: true },
    { id: 'srv-13', name: 'Express Scalp Massage & Wash', category: 'Grooming', price: 299, duration_minutes: 25, active: true },

    { id: 'srv-14', name: 'Soft-Glam Party Makeup', category: 'Makeup', price: 2499, duration_minutes: 75, active: true },
    { id: 'srv-15', name: 'Engagement / Haldi Look', category: 'Makeup', price: 4999, duration_minutes: 120, active: true },
    { id: 'srv-16', name: 'Saree / Lehenga Draping & Hair', category: 'Makeup', price: 999, duration_minutes: 45, active: true },

    { id: 'srv-17', name: 'HD Bridal Makeup + Hair + Drape', category: 'Bridal', price: 11999, duration_minutes: 180, active: true },
    { id: 'srv-18', name: 'Airbrush Bridal Studio Package', category: 'Bridal', price: 15999, duration_minutes: 210, active: true },
    { id: 'srv-19', name: 'Pre-Bridal 3-Day Glow Prep', category: 'Bridal', price: 5499, duration_minutes: 120, active: true },
  ] as SalonService[],

  transformations: [
    {
      id: 'keratin',
      label: 'Keratin Gloss',
      subtitle: 'Frizz-tamed mirror smoothness engineered for Konkan humidity',
      duration: '2.5 hrs · From ₹2,999',
      beforeImage: '/images/before-1.webp',
      afterImage: '/images/after-1.webp',
      beforeAlt: 'Sample transformation before: dry frizzy hair seen from behind in salon chair',
      afterAlt: 'Sample transformation after: smooth, glossy keratin-treated straight hair',
    },
    /* Uncomment once aligned Pair 2 (before-2.webp / after-2.webp) is ready:
    {
      id: 'fade',
      label: 'Textured Fade',
      subtitle: 'Clean temple taper, natural crown texture, sharp neckline',
      duration: '35 mins · From ₹349',
      beforeImage: '/images/before-2.webp',
      afterImage: '/images/after-2.webp',
      beforeAlt: 'Sample transformation before: overgrown unstyled men’s hair in salon chair',
      afterAlt: 'Sample transformation after: clean textured men’s fade haircut',
    },
    */
  ] as TransformationItem[],

  reels: [
    {
      id: 'reel-1',
      title: 'Monsoon-Proof Keratin Gloss',
      tag: 'Hair Therapy',
      duration: '0:28',
      poster: '/images/reel-1.webp',
      instagramUrl: 'https://www.instagram.com/aura.kankavli/',
    },
    {
      id: 'reel-2',
      title: 'Kankavli Bridal Soft-Glam',
      tag: 'Bridal Studio',
      duration: '0:34',
      poster: '/images/reel-2.webp',
      instagramUrl: 'https://www.instagram.com/aura.kankavli/',
    },
    {
      id: 'reel-3',
      title: 'Razor-Sharp Textured Fade',
      tag: 'Men’s Grooming',
      duration: '0:21',
      poster: '/images/reel-3.webp',
      instagramUrl: 'https://www.instagram.com/aura.kankavli/',
    },
  ] as ReelItem[],

  reviews: [
    {
      id: 'rev-1',
      name: 'Sneha Sawant',
      service: 'Keratin Gloss & Haircut',
      rating: 5,
      timeAgo: '2 weeks ago',
      text: 'Finally a salon in Kankavli where you don’t have to travel to Kolhapur or Goa for good hair. My frizz is completely gone even in coastal weather.',
    },
    {
      id: 'rev-2',
      name: 'Rohan Parab',
      service: 'Textured Fade & Beard Sculpt',
      rating: 5,
      timeAgo: '1 month ago',
      text: 'Booked my slot online in 30 seconds and had zero waiting time. Aarav nailed the fade and didn’t push unnecessary products.',
      isVideo: true,
      posterImage: '/images/reel-3.webp',
    },
    {
      id: 'rev-3',
      name: 'Priyanka Rane',
      service: 'HD Bridal Studio Package',
      rating: 5,
      timeAgo: '3 weeks ago',
      text: 'Got my engagement and wedding look done by Meera. Skin looked like real skin all evening—lightweight, long-lasting, and super hygienic studio.',
    },
    {
      id: 'rev-4',
      name: 'Omkar Naik',
      service: 'Men’s Haircut + Charcoal Cleanup',
      rating: 5,
      timeAgo: '1 month ago',
      text: 'Clean space, warm staff, transparent rupee pricing before they start. Easily the cleanest unisex salon near ST Stand.',
    },
    {
      id: 'rev-5',
      name: 'Tanvi Deshmukh',
      service: 'Balayage & Hair Spa',
      rating: 4.8,
      timeAgo: '5 days ago',
      text: 'Loved the free hair consultation before colouring. They suggested warm caramel tones that suit Indian skin without harsh bleaching.',
    },
  ] as ReviewItem[],

  gallery: [
    { id: 'gal-1', image: '/images/gallery-1.webp', alt: 'Layered women’s haircut with bouncy salon blowout finish', tag: 'Cut & Blow-Dry', tall: true },
    { id: 'gal-2', image: '/images/gallery-2.webp', alt: 'Chocolate caramel global hair colour with mirror shine', tag: 'Hair Colour' },
    { id: 'gal-3', image: '/images/gallery-3.webp', alt: 'Warm honey balayage waves on dark hair', tag: 'Balayage', tall: true },
    { id: 'gal-4', image: '/images/gallery-4.webp', alt: 'Radiant Indian bridal soft-glam makeup with gold jewelry', tag: 'Bridal Look' },
    { id: 'gal-5', image: '/images/gallery-5.webp', alt: 'Glowing dewy skin after hydrating facial ritual', tag: 'Hydra Facial' },
    { id: 'gal-6', image: '/images/gallery-6.webp', alt: 'Glossy sheer pink and plum gel manicure on neat hands', tag: 'Nail Care', tall: true },
    { id: 'gal-7', image: '/images/gallery-7.webp', alt: 'Sharp men’s taper fade haircut and sculpted beard', tag: 'Men’s Grooming' },
    { id: 'gal-8', image: '/images/gallery-8.webp', alt: 'Sleek keratin gloss smooth hair transformation result', tag: 'Keratin Gloss' },
  ] as GalleryItem[],

  team: [
    {
      id: 'team-1',
      name: 'Aarav',
      role: 'Lead Hair & Fade Director',
      experience: '8 yrs experience',
      specialty: 'Textured fades, precision cuts & keratin smoothing',
      image: '/images/team-1.webp',
      alt: 'Portrait of Aarav, male lead hair stylist wearing a black salon apron',
    },
    {
      id: 'team-2',
      name: 'Kavya',
      role: 'Senior Colour & Texture Specialist',
      experience: '6 yrs experience',
      specialty: 'Balayage, ammonia-free colour & restorative hair spa',
      image: '/images/team-2.webp',
      alt: 'Portrait of Kavya, female senior colour specialist wearing a black salon apron',
    },
    {
      id: 'team-3',
      name: 'Meera',
      role: 'Bridal & Skin Artistry Lead',
      experience: '7 yrs experience',
      specialty: 'HD bridal makeup, soft glam & hydra-glow facials',
      image: '/images/team-3.webp',
      alt: 'Portrait of Meera, female bridal makeup and skincare artist wearing a black salon apron',
    },
  ] as TeamMember[],

  offers: [
    {
      id: 'off-1',
      badge: 'Weekday Special',
      title: '20% off Hair Spa with any Haircut',
      detail: 'Valid Tue–Thu between 10 AM & 4 PM',
      code: 'AURA20',
    },
    {
      id: 'off-2',
      badge: 'First Visit',
      title: 'Free Hair & Scalp Analysis',
      detail: 'Included with every consultation',
      code: 'FREECONSULT',
    },
    {
      id: 'off-3',
      badge: 'Bridal Season',
      title: '₹1,500 off Bridal Trial + Pre-Bridal Prep',
      detail: 'Book 30 days ahead for priority dates',
      code: 'BRIDALAURA',
    },
  ] as OfferItem[],

  timeSlots: [
    '10:00 AM',
    '10:45 AM',
    '11:30 AM',
    '12:15 PM',
    '01:00 PM',
    '02:30 PM',
    '03:15 PM',
    '04:00 PM',
    '04:45 PM',
    '05:30 PM',
    '06:15 PM',
    '07:00 PM',
  ],
} as const
