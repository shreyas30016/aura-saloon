import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const OUT_DIR = path.resolve('public/images')
fs.mkdirSync(OUT_DIR, { recursive: true })

function makePlaceholderSvg({ width, height, title, subtitle, dark = false, topShift = false }) {
  const bg1 = dark ? '#1B161D' : '#F6F3F7'
  const bg2 = dark ? '#2A1D2C' : '#E9D5E2'
  const ring = dark ? 'rgba(224,143,189,0.28)' : 'rgba(122,46,90,0.18)'
  const ink = dark ? '#F5F0F6' : '#0C0A0C'
  const muted = dark ? '#B7ACB9' : '#6B6470'
  const accent = dark ? '#E08FBD' : '#7A2E5A'

  const cx = Math.round(width / 2)
  const cy = topShift ? Math.round(height * 0.25) : Math.round(height / 2) - 44

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="${ring}" stroke-width="3"/>
    <ellipse cx="${cx}" cy="${cy}" rx="86" ry="28" transform="rotate(-18 ${cx} ${cy})" fill="none" stroke="#FF4D9D" stroke-opacity="0.55" stroke-width="3"/>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="46" font-weight="800" fill="${accent}">A</text>
    <text x="${cx}" y="${cy + 114}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="700" fill="${ink}">${title}</text>
    <text x="${cx}" y="${cy + 154}" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="18" font-weight="500" fill="${muted}">${subtitle}</text>
  </svg>`
}

const PLACEHOLDERS = [
  {
    file: 'gallery-3.webp',
    width: 750,
    height: 1000,
    title: 'Dimensional Balayage',
    subtitle: 'Studio Photo Coming Soon',
    dark: false,
  },
  {
    file: 'gallery-4.webp',
    width: 750,
    height: 1000,
    title: 'Bridal Artistry',
    subtitle: 'Studio Photo Coming Soon',
    dark: false,
  },
  {
    file: 'gallery-8.webp',
    width: 750,
    height: 1000,
    title: 'Keratin Mirror Gloss',
    subtitle: 'Studio Photo Coming Soon',
    dark: false,
  },
  {
    file: 'team-3.webp',
    width: 750,
    height: 1000,
    title: 'Meera · Lead Artist',
    subtitle: 'Portrait Coming Soon',
    dark: false,
  },
  {
    file: 'reel-2.webp',
    width: 720,
    height: 1280,
    title: 'Bridal Soft-Glam',
    subtitle: 'Studio Reel Coming Soon',
    dark: true,
    topShift: true,
  },
  {
    file: 'reel-3.webp',
    width: 720,
    height: 1280,
    title: 'Textured Fade',
    subtitle: 'Studio Reel Coming Soon',
    dark: true,
    topShift: true,
  },
  {
    file: 'after-1.webp',
    width: 1120,
    height: 700,
    title: 'Keratin Gloss After',
    subtitle: 'Aligned Photo Pending',
    dark: false,
  },
  {
    file: 'after-2.webp',
    width: 1120,
    height: 700,
    title: 'Textured Fade After',
    subtitle: 'Aligned Photo Pending',
    dark: false,
  },
]

for (const item of PLACEHOLDERS) {
  const svg = makePlaceholderSvg(item)
  const buf = await sharp(Buffer.from(svg)).webp({ quality: 88 }).toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, item.file), buf)
  console.log(`${item.file.padEnd(16)} ${(buf.length / 1024).toFixed(1)} KB`)
}
