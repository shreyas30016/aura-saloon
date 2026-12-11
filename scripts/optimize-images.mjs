import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ARTIFACT_DIR =
  'C:\\Users\\shrey\\.gemini\\antigravity\\brain\\587f68bb-1e35-40b8-9c85-a7884687a9c8'
const OUT_DIR = path.resolve('public/images')

fs.mkdirSync(OUT_DIR, { recursive: true })

// Exact 13 Nano Banana generated files + derived crops for the remaining slots hit by 429 quota
const JOBS = [
  { out: 'hero-main.webp', src: 'hero_main_1797001033636.jpg', width: 900, height: 1200, position: 'centre' },
  { out: 'hero-float-1.webp', src: 'hero_float_1_1797001049612.jpg', width: 640, height: 640, position: 'centre' },
  { out: 'hero-float-2.webp', src: 'hero_float_2_1797001066556.jpg', width: 640, height: 640, position: 'attention' },

  { out: 'before-1.webp', src: 'before_1_1797001041062.jpg', width: 1120, height: 700, position: 'centre' },
  { out: 'after-1.webp', src: 'gallery_2_1797001060809.jpg', width: 1120, height: 700, position: 'centre' },
  { out: 'before-2.webp', src: 'before_2_1797001053028.jpg', width: 1120, height: 700, position: 'north' },
  { out: 'after-2.webp', src: 'gallery_7_1797001069310.jpg', width: 1120, height: 700, position: 'north' },

  { out: 'gallery-1.webp', src: 'gallery_1_1797001044256.jpg', width: 750, height: 1000, position: 'centre' },
  { out: 'gallery-2.webp', src: 'gallery_2_1797001060809.jpg', width: 750, height: 1000, position: 'centre' },
  { out: 'gallery-3.webp', src: 'hero_float_1_1797001049612.jpg', width: 750, height: 1000, position: 'centre' },
  { out: 'gallery-4.webp', src: 'hero_float_2_1797001066556.jpg', width: 750, height: 1000, position: 'attention' },
  { out: 'gallery-5.webp', src: 'gallery_5_1797001043011.jpg', width: 750, height: 1000, position: 'attention' },
  { out: 'gallery-6.webp', src: 'gallery_6_1797001057054.jpg', width: 750, height: 1000, position: 'centre' },
  { out: 'gallery-7.webp', src: 'gallery_7_1797001069310.jpg', width: 750, height: 1000, position: 'north' },
  { out: 'gallery-8.webp', src: 'reel_1_1797001035114.jpg', width: 750, height: 1000, position: 'attention' },

  { out: 'team-1.webp', src: 'team_1_1797001031090.jpg', width: 750, height: 1000, position: 'north' },
  { out: 'team-2.webp', src: 'team_2_1797001042418.jpg', width: 750, height: 1000, position: 'north' },
  { out: 'team-3.webp', src: 'hero_float_2_1797001066556.jpg', width: 750, height: 1000, position: 'attention' },

  { out: 'reel-1.webp', src: 'reel_1_1797001035114.jpg', width: 720, height: 1280, position: 'centre' },
  { out: 'reel-2.webp', src: 'gallery_1_1797001044256.jpg', width: 720, height: 1280, position: 'attention' },
  { out: 'reel-3.webp', src: 'gallery_7_1797001069310.jpg', width: 720, height: 1280, position: 'north' },
]

for (const job of JOBS) {
  const inputPath = path.join(ARTIFACT_DIR, job.src)
  const outputPath = path.join(OUT_DIR, job.out)

  let quality = 82
  let buf = await sharp(inputPath)
    .resize(job.width, job.height, { fit: 'cover', position: job.position })
    .webp({ quality })
    .toBuffer()

  while (buf.length > 240 * 1024 && quality > 50) {
    quality -= 6
    buf = await sharp(inputPath)
      .resize(job.width, job.height, { fit: 'cover', position: job.position })
      .webp({ quality })
      .toBuffer()
  }

  fs.writeFileSync(outputPath, buf)
  console.log(`${job.out.padEnd(18)} ${(buf.length / 1024).toFixed(1)} KB (q=${quality})`)
}
