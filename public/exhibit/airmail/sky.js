function surface(width, height) {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  return layer.getContext('2d')
}

function stream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function clouds(width, height, scale, colors, seed) {
  const brush = surface(width, height)
  const rand = stream(seed)
  const depth = new Float32Array(width * height)
  const ball = (cx, cy, z, r) => {
    for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(height, cy + r); y++) {
      const half = r * r - (y - cy) ** 2
      const dx = Math.sqrt(half)
      for (let x = Math.ceil(cx - dx); x < cx + dx; x++) {
        const p = y * width + (x + width) % width
        depth[p] = Math.max(depth[p], z + Math.sqrt(half - (cx - x) ** 2))
      }
    }
  }
  const puff = (x, y, z, r, levels) => {
    ball(x, y, z, r)
    if (!levels) return
    for (let i = 0; i < 6; i++) {
      const a = (i + rand()) * Math.PI * 2 / 6
      puff(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .55, z + rand() * r * .62, r * (.21 + rand() * .27), levels - 1)
    }
  }
  for (let x = 0; x < width; x += scale * .57) {
    const rise = 1 + .43 * Math.cos(2 * Math.PI * x / width)
    const r = scale * (.62 + rand() * .52) * rise
    puff(x, height - rand() * r * .41, 1, r, 2)
  }
  for (let y = 1; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x
      const z = depth[p]
      if (!z) continue
      const top = depth[p - width]
      const side = depth[p + (x === width - 1 ? 1 - width : 1)]
      const light = (z - top) * .74 + (z - side) * .26 - .25
      const intensity = light + (rand() - .5) * .17 + .28 * (height - y) / scale
      const index = intensity > 1.22 ? 5 : intensity > .81 ? 4 : intensity > .46 ? 3 : intensity > .18 ? 2 : intensity > -.14 ? 1 : 0
      brush.fillStyle = colors[index]
      brush.fillRect(x, y, 1, 1)
    }
  }
  return brush.canvas
}

const island = [
  '.....................k',
  '.....................krrrr',
  '.....................krr',
  '....................okk',
  '...................orkkk',
  '..................okkkkkk',
  '...................kwwwk',
  '...................kwwyk',
  '..................kkkkkkk',
  '...................oankk',
  '...................oknkk',
  '...........b.......bakkk.....k',
  '.........bbbn......oakyk.....k',
  '........abbbnn.....bakkk....bkn',
  '.......bbbbbbnk....oankk....bkn',
  '.....b...ayknn...abbbnkk...bbkkk',
  '....bbk..aabyn..abbnnnkk...bbkkk',
  '...bbnkk.ayknn.aykayybkk..bbbkkn',
  '.abbbbnnkabbnkbaykaabnkkkbbnbknkkb..b',
  'aaayaaaaaaayaaayzzaaaaayaaayaaaaaayaaaa',
  '.bbbnnnnnnnbnbbbzzbbnbbkkbbbbbnnkbbnn',
  '...nbkkkbnbbkkkszznnbbnnkbkbbkkk.k..b',
  '....nkk.nbkkknbszznnkkknkkbbnkk..k',
  '....kk...nbnnnnszzkkknkkknnk.k',
  '.....k.....nkkkszzknknkkkn.k',
  '...........nnk.szzknkk.nk',
  '............kk.szz.knk..k',
  '.............k.szz.kkk',
  '...............ssz.kk',
  '...............szs..k',
  '...............ssz',
  '................sz',
  '................s.',
  '................s',
  '................z'
]

function lookout(ctx, x, y, size) {
  const shades = {
    k: '#424284', n: '#6355a1', b: '#8067a5', a: '#ae7899', o: '#eb8c70',
    w: '#fffabe', y: '#ffd282', s: '#ada6d9', z: '#f9d5c6', r: '#de6962'
  }
  island.forEach((row, rowIndex) => {
    for (const strip of row.matchAll(/([a-z])\1*/g)) {
      ctx.fillStyle = shades[strip[1]]
      ctx.fillRect(x + (strip.index - 19) * size, y + (rowIndex - 19) * size, strip[0].length * size, size)
    }
  })
}

export function sky(canvas) {
  const ctx = canvas.getContext('2d', {alpha: false})
  const pixel = Math.min(2.5, Math.max(1.5, canvas.clientWidth / 360))
  const w = canvas.width = Math.max(1, Math.round(canvas.clientWidth / pixel))
  const h = canvas.height = Math.max(1, Math.round(canvas.clientHeight / pixel))
  const background = surface(w, h)
  const colors = ['#071348', '#102476', '#1f3d9b', '#4156bd', '#6d71cd', '#bd86bc', '#ff9a83', '#ffd699', '#ffa77f', '#7966b8', '#4f509e']
  const sunset = background.createLinearGradient(0, 0, 0, h)
  colors.forEach((c, i) => sunset.addColorStop(i / (colors.length - 1), c))
  background.fillStyle = sunset
  background.fillRect(0, 0, w, h)
  const rand = stream(23)
  const stars = Array.from({length: Math.round(w * h / 440)}, () =>
    [Math.floor(rand() * w), Math.floor(rand() * h * .52), rand()])
  for (let i = 0; i < w * .45; i++) {
    const x = Math.floor(rand() * w)
    const y = Math.floor((.48 + rand() * .37) * h)
    background.fillStyle = rand() < .55 ? '#ffd6994a' : '#7e71bf33'
    background.fillRect(x, y, Math.floor(rand() * 40 + 2), 1 + Math.floor(rand() ** 4 * 3))
  }
  const radius = Math.max(6, Math.round(Math.min(w, h) * .047))
  background.fillStyle = '#ffe19b'
  for (let y = -radius; y < radius; y++) {
    for (let x = -radius; x < radius; x++) {
      if (x*x + y*y <= radius**2 && (x + radius*.52)**2 + (y + radius*.33)**2 > radius**2) {
        background.fillRect(Math.round(w * .905) + x, Math.round(h * .18) + y, 1, 1)
      }
    }
  }
  lookout(background, Math.round(.114 * w), Math.round(.685 * h), 1)
  lookout(background, Math.round(.861 * w), Math.round(.632 * h), w > 320 && h > 235 ? 2 : 1)
  const scale = Math.min(w, h)
  const layers = [
    clouds(w, h, scale * .186, ['#ac7da1','#cd8092','#e48889','#ff9c7f','#ffbb8f','#ffe0a1'], 103),
    clouds(w, h, scale * .159, ['#745e9d','#8e6da8','#b474a4','#e88197','#fe9f8a','#ffd899'], 114),
    clouds(w, h, scale * .117, ['#38367c','#4f4795','#6155a0','#8266b2','#b978a2','#eb93a6'], 21)
  ]
  return (time) => {
    ctx.drawImage(background.canvas, 0, 0)
    ctx.fillStyle = '#ffefa8'
    for (const [x, y, phase] of stars) {
      const brightness = Math.cos(time * (1 + phase) + x) * .34 + .56
      ctx.globalAlpha = brightness
      ctx.fillRect(x, y, 1, 1)
      if (phase > .92 && brightness > .48) {
        ctx.fillRect(x - 1, y, 3, 1)
        ctx.fillRect(x, y - 1, 1, 3)
      }
    }
    ctx.globalAlpha = 1
    layers.forEach((layer, i) => {
      const offset = Math.floor(time * (i + 1) ** 2 * 1.15) % w
      ctx.drawImage(layer, -offset, 0)
      if (offset) ctx.drawImage(layer, w - offset, 0)
    })
  }
}
