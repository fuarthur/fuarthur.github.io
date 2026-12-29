const colors = {
  K: '#211c3a',
  v: '#433357',
  b: '#736687',
  s: '#9bb4d6',
  w: '#fffef3',
  m: '#fff3cb',
  a: '#ffdaa1',
  f: '#9e4729',
  t: '#ffae44',
  l: '#ef782e',
  y: '#ffdd72',
  g: '#f89f27',
  o: '#6d302e',
  R: '#ff4140',
  r: '#cd263c',
  B: '#881e41',
  H: '#ff7760',
  p: '#ff9a8a',
  c: '#7eecff',
  C: '#1d9fc3',
  h: '#275683',
  z: '#b0e8ff'
}

const airframe = [
  '...................KK..............KK',
  '...................KyK............KytK',
  '..................KmytKKKKKKKKKKKKtymK',
  '..................KtpttttltyltytltpptK',
  '..................KtppotKKKKKKtKKKKKpK',
  '..................KtpofKgyyyygKyyggyK......KKKKKKKKKKKKKKKKKKKK',
  '..................KKKKKKgwccCgKwcCCgK.....KwwwmmmwwwwmwwwwwmHHHK',
  '..................KvbbyKgccCCgKccChgK....KHHHRRRRmyyyyyyyyggRRRK',
  '..................KfoooKgCChhgKChhhgK...KKRRRrrrRgggggggggggRrK',
  '.................KlttlttKggggKKggggKtK...KrrrBBBBfffffffffffBK',
  '..................KltltttKKKKttKKKKttK....KKKKKKKKKKKKKKKKKKK',
  '.................KfltttttttmwwwmtttmmK........KsK.....KsK',
  '..................KlaammwKKwwwwwwKKwmK.........KsK...KsK',
  '................KKKtppwwwKKwwwmwwKKmpKK..KKK....KsK.KsK',
  '......KKKKK......KltmmwwwKKwwKKwwKKwmK...KwcK....KbvKK',
  '.....KwHHHRK....KKKammwwwwwKwKKwKwwmKKK..KwcK....KbvKK',
  '.....KHRRRRRK.....KKaaammmmmKwwKmmmK.....KzcCK..KbK.KbK',
  '.....KRwmyRRRK...KRRKaaammmmmmmmKK.......KcCCKKKKKKKKKKKKKKKK',
  '....KHRwmyRRRK....KrRrKKKKKKKKKKKKKKKK.KKKHHHHmmmmmmmmKymmgfgK',
  '....KRRwmyRRRRKKKKKKKrRRRrRRrrrrKwmwwmKKKKHHHHHHHHHHHHKyggfKbKK',
  '....KrRmygRrRRRHHHHHKKKKKKKKKKKKKamamaKHHHHHHHRRRRRRRRKyggfKszK',
  '..KKKKKKKKKKKRRRRRRKvvwvvKKHHRHRRKKKKKRRRRRRRRRRRRRRmgKyggfKbvK',
  '.KwHHHRmRRRrrKmmmmKvvwywvvKmmmmRRRRRRRRRRRRRRRRRRRRRmgKygffKsbK',
  'KHHHRRRyRRrrKyyyyyKmmwwwwmKyyyyyyyyyRRRRRRRRRRRRRRRRmgKyggfKbvK',
  '.KKKKKKKKKKKKgggggKvvwwwvvKgggggggggggggRRRRRRRRRRRRmgKygffKsbK',
  '..............KKRRKvvwmwvvKRRRRRRKKKKKKKKKKKKKKKKKKKKKKKgffKbvK',
  '..................KKKvvvvKrrrrrrKHHHHmmmmwwwwwwwwwmHHHHHKffKsbK',
  '....................KKKKKrrrrrrKHRRRRmyyymyyymyyyygHRRRKgffKbvK',
  '........................KBBBBBKHRrrRgyyygyyygyyyygRrrrKggffKvbK',
  '.............................KRrrrrggggggggggggggRrrrKKgffKKKK',
  '............................KBBBBBfooooffooooffoooooKKKKKKKK',
  '.............................KKKKKKKKKKKKKKKKKKKKKKK',
  '.......................................KbK..KbKK',
  '........................................KKbsbvK',
  '........................................KbsKKvvK',
  '........................................KvKwyKvK',
  '........................................KvKgyKvK',
  '........................................KKvKKvvK',
  '.........................................KKvvKK',
  '..........................................KKKK'
]

const spinner = [
  '...KKK....',
  '..KymgK...',
  '.KmyyggK..',
  'KyygggggK.',
  '.KgggggK..',
  '..KffgK...',
  '...KKK....'
]

const ripples = [
  [7, 7, 6, 6, 6, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12, 13, 14, 14, 14, 14],
  [6, 6, 6, 6, 7, 7, 8, 8, 8, 8, 8, 9, 10, 11, 12, 13, 14, 14, 14, 14],
  [6, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 10, 11, 12, 13, 14, 14, 14],
  [8, 8, 8, 8, 8, 8, 8, 7, 7, 7, 7, 8, 9, 10, 11, 12, 13, 14, 14, 14],
  [9, 9, 9, 8, 8, 7, 7, 6, 6, 7, 7, 8, 9, 10, 11, 12, 13, 14, 14, 14],
  [8, 8, 7, 7, 6, 6, 6, 6, 7, 7, 8, 9, 10, 11, 12, 13, 14, 14, 14, 14]
]

function scarf(heights) {
  const hem = ['K', 'KRK', 'KRRK']
  return Array.from({ length: 20 }, (_, y) => heights.map((top, x) => {
    const thread = hem[x] ?? (x >= 7 && x < 13 ? 'KRRrK' : 'KHRrK')
    return thread[y - top] ?? '.'
  }).join(''))
}

function propeller(index) {
  const angle = index * Math.PI / 6
  const projected = Math.round(15 * Math.cos(angle))
  const shift = 3 * Math.sin(angle)
  return Array.from({ length: 31 }, (_, y) => {
    if (!projected) return Math.abs(y - 15) === 1 ? 'KggK....KggK' : ''
    const t = (15 - y) / projected
    const radius = Math.abs(t)
    if (radius > 1) return ''
    let strip = 'KbsK'
    if (radius === 1) strip = 'KK'
    else if (radius > 0.92) strip = 'KwyK'
    else if (radius > 0.82) strip = 'KygK'
    else if (radius > 0.70) strip = 'KvvK'
    return '.'.repeat(Math.round(6 - strip.length / 2 + t * shift)) + strip
  })
}

function svg(tag, attributes = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  return element
}

function paint(rows, x = 0, y = 0) {
  const layer = svg('g')
  const paths = new Map()
  rows.forEach((row, index) => {
    for (const match of row.matchAll(/([A-Za-z])\1*/g)) {
      const [run, shade] = match
      const strip = `M${x + match.index} ${y + index}h${run.length}v1h-${run.length}z`
      paths.set(shade, (paths.get(shade) || '') + strip)
    }
  })
  for (const [shade, d] of paths) layer.append(svg('path', { fill: colors[shade], d }))
  return layer
}

function film(name, frames, x, y, width) {
  const height = frames[0].length
  const clip = svg('svg', { x, y, width, height, overflow: 'hidden' })
  const reel = paint(frames.flat())
  reel.setAttribute('class', name)
  clip.append(reel)
  return clip
}

export function pilot() {
  const plane = svg('svg', {
    class: 'sky-pilot',
    'aria-hidden': 'true',
    focusable: 'false',
    viewBox: '0 0 72 40',
    width: 72,
    height: 40,
    'shape-rendering': 'crispEdges'
  })
  const blink = paint(['ww......ww', 'KK......KK', 'ww......ww'], 25, 12)
  blink.setAttribute('class', 'pilot-blink')
  plane.append(
    film('pilot-scarf', ripples.map(scarf), 0, 0, 20),
    paint(airframe),
    blink,
    film('pilot-propeller', Array.from({ length: 6 }, (_, i) => propeller(i)), 60, 8, 12),
    paint(spinner, 62, 20)
  )
  return plane
}
