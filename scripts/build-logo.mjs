import sharp from 'sharp'

const SRC =
  'C:/Users/shrey/.gemini/antigravity/brain/587f68bb-1e35-40b8-9c85-a7884687a9c8/.user_uploaded/media_1797002055695_d0214e94.jpg'

async function extractTransparent(extractOpt, mode, kind) {
  const { data, info } = await sharp(SRC)
    .extract(extractOpt)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const bgR = 12
  const bgG = 12
  const bgB = 14
  const out = Buffer.alloc(info.width * info.height * 4)

  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const dist = Math.max(Math.abs(r - bgR), Math.abs(g - bgG), Math.abs(b - bgB))

      if (dist <= 18) {
        out[i] = 0
        out[i + 1] = 0
        out[i + 2] = 0
        out[i + 3] = 0
        continue
      }

      const rampTop = kind === 'text' ? 110 : 78
      const alphaNorm = dist >= rampTop ? 1 : (dist - 18) / (rampTop - 18)
      const ur = Math.min(255, Math.max(0, Math.round((r - bgR * (1 - alphaNorm)) / alphaNorm)))
      const ug = Math.min(255, Math.max(0, Math.round((g - bgG * (1 - alphaNorm)) / alphaNorm)))
      const ub = Math.min(255, Math.max(0, Math.round((b - bgB * (1 - alphaNorm)) / alphaNorm)))
      const ua = Math.round(Math.pow(alphaNorm, 0.9) * 255)

      if (mode === 'light') {
        if (kind === 'text') {
          const isSub = y > info.height * 0.56
          out[i] = isSub ? 122 : 12
          out[i + 1] = isSub ? 46 : 10
          out[i + 2] = isSub ? 90 : 12
          out[i + 3] = ua
        } else {
          const minC = Math.min(ur, ug, ub)
          if (minC > 180) {
            out[i] = 158
            out[i + 1] = 46
            out[i + 2] = 110
            out[i + 3] = ua
          } else {
            out[i] = ur
            out[i + 1] = ug
            out[i + 2] = ub
            out[i + 3] = ua
          }
        }
      } else {
        if (kind === 'text') {
          const isSub = y > info.height * 0.56
          out[i] = isSub ? 224 : 245
          out[i + 1] = isSub ? 143 : 240
          out[i + 2] = isSub ? 189 : 246
          out[i + 3] = ua
        } else {
          out[i] = ur
          out[i + 1] = ug
          out[i + 2] = ub
          out[i + 3] = ua
        }
      }
    }
  }

  return sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer()
}

for (const mode of ['light', 'dark']) {
  const emblem = await extractTransparent(
    { left: 310, top: 245, width: 404, height: 328 },
    mode,
    'emblem'
  )
  const emblemResized = await sharp(emblem).resize(210, 170).png().toBuffer()

  const text = await extractTransparent(
    { left: 232, top: 614, width: 560, height: 164 },
    mode,
    'text'
  )
  const textResized = await sharp(text).resize(330, 96).png().toBuffer()

  await sharp({
    create: {
      width: 576,
      height: 184,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      { input: emblemResized, left: 4, top: 7 },
      { input: textResized, left: 232, top: 44 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(`public/images/aura-logo-${mode}.png`)
}

console.log('Rebuilt clean transparent PNG logos')
