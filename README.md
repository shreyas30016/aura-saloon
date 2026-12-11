# Aura Unisex Salon & Studio — Website & Booking App

Production-ready website, multi-step booking flow, and owner dashboard for **Aura Unisex Salon & Studio** in Kankavli, Maharashtra, India.

Built with **React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion, React Router, and Supabase**.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

> **Demo Mode out of the box:** If `.env` is not configured yet, the site automatically uses pre-seeded rupee services and a localStorage-backed booking & owner dashboard demo so every flow works immediately.

---

## 1. Rebrand for Any Salon (`src/config.ts`)

Every brand-specific value lives in **one file**: `src/config.ts`:
- `brandName`, `shortName`, `tagline`, `city`
- `logo` (monogram + wordmark)
- `colors` (light and dark mode hex palette)
- `contact` (2 phone numbers, WhatsApp number, email, address, Google Maps link, Instagram handle & URL)
- `hours`, `hero`, `marqueeItems`, `transformations`, `reels`, `reviews`, `gallery`, `team`, `offers`, `timeSlots`

Edit `src/config.ts` alone to customize the site for any salon.

---

## 2. Swapping Demo AI Images for Real Salon Photos

All files inside `public/images/*.webp` are **demo placeholders** (created with Nano Banana AI generation; note that `after-1.webp`, `after-2.webp`, `gallery-3.webp`, `gallery-4.webp`, `gallery-8.webp`, `team-3.webp`, `reel-2.webp`, and `reel-3.webp` use derived crops from the generated studio assets after the image model reached its 5-hour quota).

To replace them with your salon's real photography, simply overwrite the matching filenames in `public/images/` (recommended WebP under 250 KB):
- `hero-main.webp` (3:4), `hero-float-1.webp` (1:1), `hero-float-2.webp` (1:1)
- `before-1.webp` & `after-1.webp` (16:10)
- `before-2.webp` & `after-2.webp` (16:10)
- `gallery-1.webp` through `gallery-8.webp` (3:4)
- `team-1.webp` through `team-3.webp` (3:4)
- `reel-1.webp` through `reel-3.webp` (9:16)

---

## 3. Supabase Database & Owner Auth Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql` (creates `services`, `bookings`, strict RLS policies, and the `get_booked_slots(target_date)` RPC so public visitors only see occupied time slots and never customer names or phone numbers).
3. Run `supabase/seed.sql` to populate 19 sample services with rupee (`₹`) pricing across Hair, Skin, Grooming, Makeup, and Bridal.
4. In **Authentication -> Users**, create your owner login (email + password) for `/admin`.
5. Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 4. Deploy to Vercel

`vercel.json` is included for clean client-side routing (`/book`, `/admin`).
1. Push this directory to GitHub (or deploy directly via Vercel CLI: `npx vercel`).
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings -> Environment Variables.
3. Build command: `npm run build` · Output directory: `dist`.
