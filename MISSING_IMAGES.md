# Image Status & Optional Pair 2 Guide

All primary studio photography slots are now **100% populated with unique, optimized WebP assets (`< 250 KB`)** — zero neutral placeholders remain visible on the site:

- **Hero:** `hero-main.webp`, `hero-float-1.webp`, `hero-float-2.webp`
- **Before / After (`showTransformations: true`):** `before-1.webp`, `after-1.webp` (Keratin Gloss — aligned 1:1 pair)
- **Gallery:** `gallery-1.webp` through `gallery-8.webp` (8 unique studio results)
- **Team:** `team-1.webp` (Aarav), `team-2.webp` (Kavya), `team-3.webp` (Meera)
- **Reels:** `reel-1.webp`, `reel-2.webp`, `reel-3.webp` (3 unique 9:16 posters)

---

## Optional: Add Pair 2 — Men’s Textured Fade (`after-2.webp`)

`before-2.webp` is ready in `public/images/before-2.webp`. To enable the second transformation switcher chip (`Textured Fade`):

1. Edit `public/images/before-2.webp` directly (keeping the exact same man, pose, shirt, chair, camera angle, and background — changing only the hair to a clean textured fade) and save the result as `public/images/after-2.webp` (`1120 × 700` WebP, `< 250 KB`).
2. Uncomment the `fade` entry in `SALON_CONFIG.transformations` inside `src/config.ts`.
