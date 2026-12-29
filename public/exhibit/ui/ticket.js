import { lettering } from './icons.js'

const ink = '#151837'
const paper = '#fff9e5'
const gold = '#ffdc76'

const sparkle = new Path2D('M-1 -7h2v3h1v2h2v1h3v2H4v1H2v2H1v3h-2V4h-1V2h-2V1h-3v-2h3v-1h2v-2h1Z')

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Missing ticket illustration'))
    image.src = src
  })
}

function title(ctx, text, x, y) {
  const word = new Path2D(lettering[text])
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(9, 11)
  ctx.lineWidth = 1.25
  ctx.strokeStyle = ink
  const paint = ctx.createLinearGradient(0, 0, 0, 11)
  paint.addColorStop(0, '#fffeed')
  paint.addColorStop(0.72, paper)
  paint.addColorStop(1, '#ffe294')
  for (const offset of [2, 1, 0]) {
    ctx.save()
    ctx.translate(0, offset)
    ctx.stroke(word)
    ctx.restore()
  }
  for (const [offset, color] of [
    [2, ink],
    [0.86, '#f48456'],
    [0.43, gold],
    [0, paint],
  ]) {
    ctx.save()
    ctx.translate(0, offset)
    if (offset === 0) {
      ctx.lineWidth = 0.7
      ctx.stroke(word)
    }
    ctx.fillStyle = color
    ctx.fill(word, 'evenodd')
    ctx.restore()
  }
  ctx.restore()
}

function glint(ctx, x, y, size, color) {
  ctx.save()
  ctx.fillStyle = color
  ctx.translate(x, y)
  ctx.scale(size, size)
  ctx.fill(sparkle)
  ctx.restore()
}

function label(ctx, text, x, y, size, color, align = 'left', weight = 800) {
  ctx.font =
    weight +
    ' ' +
    size +
    'px Figtree,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif'
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.fillText(text, x, y)
}

function shape(ctx) {
  const outline = new Path2D()
  outline.moveTo(62, 8)
  outline.arc(1536, 8, 54, Math.PI, 0, true)
  outline.arcTo(2040, 8, 2040, 62, 54)
  outline.arcTo(2040, 1016, 1986, 1016, 54)
  outline.arc(1536, 1016, 54, 0, Math.PI, true)
  outline.arcTo(8, 1016, 8, 962, 54)
  outline.arcTo(8, 8, 62, 8, 54)
  outline.closePath()
  ctx.save()
  ctx.clip(outline)
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 2048, 1024)
  ctx.fillStyle = gold
  ctx.fillRect(1536, 0, 512, 1024)
  ctx.restore()
  ctx.strokeStyle = ink
  ctx.lineWidth = 14
  ctx.stroke(outline)
  ctx.strokeStyle = '#935f2c'
  ctx.lineWidth = 5
  ctx.setLineDash([18, 16])
  ctx.beginPath()
  ctx.moveTo(1536, 67)
  ctx.lineTo(1536, 957)
  ctx.stroke()
  ctx.setLineDash([])
}

function stamp(ctx, cat) {
  ctx.save()
  ctx.translate(1790, 219)
  ctx.rotate(-Math.PI / 24)
  ctx.fillStyle = ink
  ctx.beginPath()
  ctx.arc(0, 0, 161, 0, 2 * Math.PI)
  ctx.fill()
  ctx.strokeStyle = paper
  ctx.lineWidth = 5
  ctx.setLineDash([10, 10])
  ctx.beginPath()
  ctx.arc(0, 0, 146, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#374e9a'
  ctx.beginPath()
  ctx.arc(0, 0, 132, 0, Math.PI * 2)
  ctx.fill()
  glint(ctx, -104, -20, 1.6, gold)
  glint(ctx, 102, 2, 1.7, gold)
  glint(ctx, -12, -99, 1.4, paper)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(cat, -96, -85, 192, 192)
  ctx.restore()
}

function stub(ctx, cat, chinese, stars, secrets) {
  stamp(ctx, cat)
  const progress = [
    [chinese ? '项目' : 'Projects', 10, 10],
    [chinese ? '金星' : 'Stars', stars, 10],
    [chinese ? '彩蛋' : 'Secrets', secrets, 5],
  ]
  for (const [i, [name, found, total]] of progress.entries()) {
    const y = 491 + i * 156
    label(ctx, name, 1600, y, 49, ink)
    label(ctx, found + '/' + total, 1973, y, 53, ink, 'right', 890)
    for (let j = 0; j < total; j++) {
      glint(ctx, 1617 + 40 * j, y + 53, 2, j < found ? ink : '#d69a46')
    }
  }
  ctx.save()
  ctx.translate(1580, 913)
  ctx.transform(1, 0, -0.45, 1, 0, 0)
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#de563a' : '#253164'
    ctx.fillRect(i * 43 + 11, 0, 23, 40)
  }
  ctx.restore()
}

function route(ctx) {
  ctx.save()
  ctx.translate(385, 174)
  ctx.beginPath()
  ctx.moveTo(0, 16)
  ctx.bezierCurveTo(83, -30, 118, 65, 196, 14)
  ctx.bezierCurveTo(260, -30, 172, -68, 169, -8)
  ctx.bezierCurveTo(164, 33, 257, 38, 311, -13)
  ctx.setLineDash([10, 12])
  ctx.strokeStyle = paper
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.translate(345, -37)
  ctx.rotate(-0.5)
  ctx.fillStyle = gold
  ctx.fill(
    new Path2D('M-29 -6L39 -23L20 21L-1 10L-12 22L-13 4ZM-11 2L-8 15L-4 7L28 -16Z'),
    'evenodd',
  )
  ctx.restore()
}

export async function ticket({ lang, stars, secrets }) {
  const [sky, cat] = await Promise.all([
    loadImage('/exhibit/art/sky.webp'),
    loadImage('/exhibit/pilot/avatar.svg'),
    document.fonts.load('800 48px Figtree'),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  const chinese = lang === 'zh'
  shape(ctx)
  ctx.drawImage(sky, 42, 42, 1452, 818)
  title(ctx, 'Sky', 108, 120)
  title(ctx, 'Campus', 108, 281)
  route(ctx)
  ctx.save()
  ctx.shadowColor = ink
  ctx.shadowOffsetY = 3
  ctx.shadowBlur = 6
  label(ctx, chinese ? '空中校园纪念登机牌' : 'Boarding pass', 106, 507, chinese ? 50 : 65, paper)
  ctx.restore()
  label(ctx, 'SC-10', 72, 964, 70, ink, 'left', 880)
  label(ctx, chinese ? '校园环游' : 'Campus tour', 1464, 960, 57, ink, 'right', 760)
  for (let i = 0; i < 4; i++) {
    glint(ctx, 519 + 100 * i, 932, i % 2 === 0 ? 3 : 2, '#be5537')
  }
  stub(ctx, cat, chinese, stars, secrets)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG export failed'))),
      'image/png',
    )
  })
}
