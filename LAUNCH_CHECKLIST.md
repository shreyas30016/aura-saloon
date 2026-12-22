# Production Launch Checklist — Aura Unisex Salon & Studio

Complete every item below before pointing a custom domain or sharing the live URL with customers.

---

## 1. Replace Brand & Contact Values in `src/config.ts`

Every business setting lives in `src/config.ts`. Review and update each field:

- [ ] **Brand Identity (`brandName`, `shortName`, `tagline`, `city`)**
  - Confirm exact legal/display name (`"Aura Unisex Salon & Studio"`).
- [ ] **Logo (`logo.imageUrlLight`, `logo.imageUrlDark`, `logo.fullImageUrl`)**
  - Transparent PNG lockups are already in `public/images/aura-logo-light.png` and `public/images/aura-logo-dark.png`. Swap if the final logo artwork changes, and update `public/favicon.svg`.
- [ ] **Colors (`colors.light`, `colors.dark`)**
  - Confirm plum (`#7A2E5A`), hot pink (`#FF4D9D`), lilac (`#E9D5E2`), dark background (`#120F13`), dark card (`#1B161D`), and dark accent (`#E08FBD`) in both `src/config.ts` and `src/index.css`.
- [ ] **Phone Numbers (`contact.phonePrimary`, `contact.phoneSecondary`)**
  - Currently set to EditoLabs' demo number (`+91 878 857 2235`). Replace with the salon's real Front Desk and Bridal Desk phone numbers and update `index.html` JSON-LD `telephone`.
- [ ] **WhatsApp Number (`contact.whatsappNumber`, `contact.whatsappDisplay`)**
  - Currently routed to EditoLabs demo WhatsApp (`918788572235` / `+91 878 857 2235`) with a pre-filled EditoLabs demo inquiry message. Replace `whatsappNumber` in international format without `+` or spaces (e.g., `91XXXXXXXXXX`) and update `whatsappDefaultMessage` for the salon's real WhatsApp Business line before launch.
- [ ] **Email, Address & Google Maps Link (`contact.email`, `contact.addressLine1`, `contact.addressLine2`, `contact.mapUrl`)**
  - Replace with exact shop number, building/landmark, pin code in Kankavli, and exact Google Maps share/place URL. Also update `index.html` `PostalAddress` schema.
- [ ] **Instagram (`contact.instagramHandle`, `contact.instagramUrl`)**
  - Set the studio's real Instagram handle and profile URL.
- [ ] **Studio Hours (`hours.todayBadge`, `hours.summary`, `hours.weekly`)**
  - Update weekday/weekend opening & closing times and update `index.html` `openingHoursSpecification`.
- [ ] **Team Stylists (`team`)**
  - Replace placeholder names (`Aarav`, `Kavya`, `Meera`), experience years, specialties, and portraits (`public/images/team-1.webp`..`team-3.webp`) with your real stylists.
- [ ] **Reviews (`reviews`) & Trust Rating (`hero.trustRating`, `hero.trustCount`)**
  - Replace sample reviews with real verified Google reviews (and update `aggregateRating` in `index.html`). Add `videoUrl` to the video review item if publishing a real client clip.
- [ ] **Reels & Videos (`reels`)**
  - Add real MP4/WebM `videoUrl` clips (or real Instagram Reel links) and unique vertical `9:16` posters (`public/images/reel-1.webp`..`reel-3.webp`).
- [ ] **Offers & Time Slots (`offers`, `timeSlots`, `defaultServices`)**
  - Confirm active promo codes (`AURA20`, etc.), opening/closing slot intervals, and fallback rupee prices.
- [ ] **Missing / Transformation Images (`MISSING_IMAGES.md`)**
  - Replace all neutral branded placeholders listed in `MISSING_IMAGES.md` and set `showTransformations: true` once aligned before/after pairs are ready.

---

## 2. Set Up Supabase Database & Owner Auth

1. **Create a Supabase Project** at [supabase.com](https://supabase.com).
2. **Run Schema & RLS Migration:**
   - Open **SQL Editor** in your Supabase dashboard, paste `supabase/schema.sql`, and run it.
   - Verify RLS is enabled on `services` and `bookings`, and that `get_booked_slots(target_date)` is created.
3. **Seed Initial Services:**
   - Paste `supabase/seed.sql` into **SQL Editor** and run it to insert the 19 rupee-priced services (or customize before running).
4. **Create Owner Login Account:**
   - Go to **Authentication -> Users -> Add user** and create the salon owner's email and strong password for `/admin`.
   - Disable public email sign-ups in **Authentication -> Providers -> Email** so only owner accounts you invite/create can log into `/admin`.
5. **Configure Environment Variables (`.env`):**
   - Copy `.env.example` to `.env` for local testing:
     ```env
     VITE_SUPABASE_URL=https://your-project-ref.supabase.co
     VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
     ```

---

## 3. Deploy to Vercel

1. Push the project directory (`aura-salon/`) to GitHub (ensure `.env` is NOT committed; `.gitignore` ignores it).
2. Import the repository in **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings -> Environment Variables** and redeploy.
4. `vercel.json` is included so `/book` and `/admin` work directly on refresh without 404s.
5. After deploy, test:
   - Submitting a real booking on `/book` and confirming it appears in `/admin` (not `Local Demo Store`).
   - Signing into `/admin` with your Supabase owner email/password.
   - Updating a service price in `/admin` and confirming `/` reflects it on reload.
