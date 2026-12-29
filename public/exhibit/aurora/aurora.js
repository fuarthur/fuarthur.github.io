const { sin, cos, max, min, floor, round } = Math

function smooth(x) {
  x = max(0, min(1, x))
  return x * x * (3 - 2 * x)
}

function gaussian(x) {
  return Math.exp(-x * x)
}

const bands = Array.from({ length: 129 }, (_, i) => {
  const h = i / 128
  const core = gaussian((h - 0.123) / 0.029)
  const green = gaussian((h - 0.16) / 0.139)
  const cyan = gaussian((h - 0.29) / 0.205)
  const violet = gaussian((h - 0.578) / 0.205)
  const tail = smooth(h * 11)
  return [
    (0.42 * core + 0.78 * violet) * tail,
    (1.1 * core + 1.24 * green + 0.28 * cyan + 0.2 * violet) * tail,
    (0.9 * core + 0.28 * green + 0.8 * cyan + 1.1 * violet) * tail,
  ]
})

function curtain(pixels, width, height, t, distant, mobile) {
  const phase = distant ? 4.61 : 0
  const margin = width * (mobile ? 0.6 : 0.15)
  for (let i = -floor(margin); i <= width * 3 + margin; i++) {
    const u = i / (3 * width)
    const wave = (mobile ? 10 : 8.4) * u + phase + 0.17 * t
    const fold = 27 * u - 0.38 * t + phase + 1.5 * sin(wave)
    const pleat = 60 * u - 0.27 * t + 0.56 * sin(2 * fold)
    const x = u + 0.03 * sin(fold) + 0.005 * sin(pleat)
    const trough = 0.047 * cos(wave) + 0.031 * cos(fold) + 0.008 * cos(pleat)
    const center = mobile
      ? 0.22 - 0.073 * sin(3.1 * x + 0.27)
      : 0.182 + 0.103 * gaussian((x - 0.53) * 9)
    const tail = center + trough - (distant ? 0.044 : 0)
    const heightFraction = 0.255 + 0.047 * sin(fold - t * 0.26) + 0.031 * sin(5 * pleat + t * 0.2)
    const slant = ((0.47 - x) * 0.58 - 0.046) * min(1, width / height)
    const pulse = 0.72 + 0.28 * sin(2.8 * wave - t * 0.25)
    const ray =
      1 +
      0.25 * cos(220 * u + 0.34 * t) +
      0.4 * cos(560 * u - t + 2 * sin(pleat)) +
      0.21 * cos(1274 * u + t)
    const glow = pulse * ray * (distant ? 24 : 59)
    const bottom = tail * height
    const reach = heightFraction * height
    for (let y = min(floor(0.44 * height), floor(bottom)); y >= max(0, bottom - reach); y--) {
      const rise = bottom - y
      const projection = x * width + rise * slant
      const col = floor(projection)
      if (col < 0 || col >= width - 1) continue
      const color = bands[floor((128 * rise) / reach)]
      const offset = (y * width + col) * 4
      const right = (projection - col) * glow
      const left = glow - right
      pixels[offset] += color[0] * left
      pixels[offset + 1] += color[1] * left
      pixels[offset + 2] += color[2] * left
      pixels[offset + 4] += color[0] * right
      pixels[offset + 5] += color[1] * right
      pixels[offset + 6] += color[2] * right
    }
  }
}

function sky(width, height, ctx, mobile, compact) {
  const image = ctx.createImageData(width, Math.ceil(height * 0.45))
  const weights = new Float32Array(image.width * image.height)
  const pixels = new Float32Array(image.data.length)
  for (let i = 0; i < weights.length; i++) {
    const x = (i % width) / width
    const y = floor(i / width) / height
    const edge = 1 - smooth((y - 0.32) / 0.13)
    const header = mobile
      ? 0.18 + 0.82 * smooth((y - 0.05) / 0.08)
      : 0.23 + 0.77 * smooth((y - 0.025) / 0.085)
    const cover = mobile
      ? 1 - 0.88 * smooth((y - 0.09) / 0.08) * smooth((0.52 - Math.abs(x - 0.5)) * 4)
      : (1 - 0.79 * smooth((x - 0.54) / 0.14)) *
        (1 - 0.87 * smooth((y - 0.17) / 0.1) * (1 - smooth((x - 0.32) / 0.17)))
    const underControls = 0.6 * (1 - smooth((y - 0.075) / 0.05)) * (1 - smooth((x - 0.18) / 0.11))
    const gap = mobile
      ? gaussian((x - 0.823) * 12) * gaussian((y - 0.128) * 18)
      : gaussian((x - 0.284) * 16) * gaussian((y - 0.163) * 14)
    weights[i] = edge * header * cover * (1 - 0.5 * gap) * (1 - underControls)
  }
  return (t, still) => {
    pixels.fill(0)
    curtain(pixels, width, height, t, true, mobile)
    curtain(pixels, width, height, t, false, mobile)
    for (let i = 0; i < weights.length; i++) {
      const p = i * 4
      const peak = max(pixels[p], pixels[p + 1], pixels[p + 2])
      if (peak < 1) {
        image.data[p + 3] = 0
        continue
      }
      image.data[p] = (255 * pixels[p]) / peak
      image.data[p + 1] = (255 * pixels[p + 1]) / peak
      image.data[p + 2] = (255 * pixels[p + 2]) / peak
      image.data[p + 3] = (weights[i] * 255 * peak) / (152 + peak)
    }
    ctx.putImageData(image, 0, 0)
    constellation(ctx, width, height, t, still, mobile, compact)
  }
}

const cat = [
  [24, 30],
  [7, 30],
  [7, 27],
  [8, 20],
  [5, 15],
  [5, 10],
  [5, 3],
  [11, 7],
  [17, 7],
  [23, 3],
  [23, 12],
  [22, 16],
  [19, 19],
  [24, 24],
  [24, 30],
  [29, 30],
  [33, 26],
  [32, 22],
  [29, 22],
]

function constellation(c, w, h, t, still, mobile, compact) {
  const scale = min(w * (mobile ? 0.15 : 0.052), h * (mobile ? 0.054 : 0.099)) / 34
  const x = round((mobile ? 0.83 : 0.29) * w - scale * 19)
  const y = round((compact ? 0.04 : mobile ? 0.128 : 0.165) * h - scale * 17)
  const progress = still ? 1 : smooth((t - 0.3) / 3.1)
  const step = progress * (cat.length - 1)
  const points = cat.map(([u, v]) => [round(x + u * scale), round(y + v * scale)])
  c.save()
  c.beginPath()
  for (let i = 0; i <= step; i++) {
    c.lineTo(...points[i])
  }
  if (progress < 1) {
    const i = floor(step)
    const [a, b] = points[i],
      [d, e] = points[i + 1]
    c.lineTo(a + (step - i) * (d - a), b + (step - i) * (e - b))
  }
  c.strokeStyle = '#c4ecffe0'
  c.lineWidth = max(0.9, scale * 0.8)
  c.stroke()
  c.fillStyle = '#fff8cc'
  const star = max(1, round(scale * 1.38))
  for (let i = 0; i < points.length; i++) {
    const [px, py] = points[i]
    const bright = i === 1 || i === 6 || i === 9 || i === 18
    c.globalAlpha = (i <= step ? 1 : 0.35) * (0.85 + 0.15 * sin(t * 1.8 + i))
    if (bright) {
      c.fillRect(px - star - 1, py, 2 * star + 3, 1)
      c.fillRect(px, py - star - 1, 1, 2 * star + 3)
    }
    c.fillRect(px - floor(star / 2), py - floor(star / 2), star, star)
  }
  c.globalAlpha = progress
  for (const px of [10, 17]) c.fillRect(round(x + px * scale), round(y + 12 * scale), star, star + 1)
  c.fillRect(round(x + 14 * scale), round(y + 15 * scale), max(1, star - 1), 1)
  c.restore()
}

export function illuminate(host, { still }) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;mix-blend-mode:screen;image-rendering:pixelated'
  host.append(canvas)
  const ctx = canvas.getContext('2d')
  let paint
  let frame
  let elapsed = 0
  let previous

  function measure() {
    const size = max(1.6, host.clientWidth / 720, host.clientHeight / 636)
    const w = max(1, round(host.clientWidth / size))
    const h = max(1, round(host.clientHeight / size))
    if (paint && w === canvas.width && h === canvas.height) return
    canvas.width = w
    canvas.height = h
    const mobile = host.classList.contains('world-stacked') || w <= h
    const compact = mobile && host.clientHeight < 480
    paint = sky(w, h, ctx, mobile, compact)
    paint(elapsed, still)
  }

  function tick(now) {
    if (previous === undefined || now - previous >= 1000 / 18) {
      if (previous !== undefined) elapsed += min(0.2, (now - previous) / 1000)
      previous = now
      paint(elapsed, still)
    }
    frame = requestAnimationFrame(tick)
  }

  function visible() {
    cancelAnimationFrame(frame)
    previous = undefined
    if (!document.hidden && !still) frame = requestAnimationFrame(tick)
  }

  const observer = new ResizeObserver(measure)
  observer.observe(host)
  measure()
  document.addEventListener('visibilitychange', visible)
  visible()
  return () => {
    observer.disconnect()
    document.removeEventListener('visibilitychange', visible)
    cancelAnimationFrame(frame)
    canvas.remove()
  }
}
