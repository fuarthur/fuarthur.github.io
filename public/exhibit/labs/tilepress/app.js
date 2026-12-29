import { t } from '../locale.js'
import { makeInspector } from './inspector.js'
import { sample, pattern, fromFile } from './sources.js'

const $ = id => document.getElementById(id)
const number = n => n.toLocaleString(t('en-US', 'zh-CN'))
const samples = document.querySelectorAll('[data-sample]')
const sizes = document.querySelectorAll('[name=size]')
const showTiles = makeInspector()
let codec, source, result
let request = 0

$('help').onclick = () => $('guide').showModal()

function comparison(r) {
  const difference = r.encodedBytes - r.rawBytes
  if (difference === 0) return t('Same size', '大小不变')
  const percent = 100 * Math.abs(difference) / r.rawBytes
  const amount = percent < 0.1 ? number(Math.abs(difference)) + t(' B', ' 字节') : percent.toFixed(1) + '%'
  return difference < 0 ? t(amount + ' smaller', '缩小 ' + amount) : t(amount + ' larger', '增大 ' + amount)
}

function report(r) {
  $('total').textContent = number(r.tiles.length) + t(r.tiles.length === 1 ? ' tile' : ' tiles', ' 块')
  $('dimensions').textContent = r.width + ' × ' + r.height + ' px'
  $('difference').textContent = comparison(r)
  $('difference').classList.toggle('grown', r.encodedBytes > r.rawBytes)
  $('raw').textContent = number(r.rawBytes) + ' B'
  $('encoded').textContent = number(r.encodedBytes) + ' B'
  const maximum = Math.max(r.rawBytes, r.encodedBytes)
  $('rawBar').style.width = (100 * r.rawBytes / maximum) + '%'
  $('storedBar').style.width = (100 * r.encodedBytes / maximum) + '%'
  $('overhead').textContent = t(
    'Includes a ' + r.headerBytes + '-byte header and one byte per tile to record the mode.',
    '文件头 ' + r.headerBytes + ' 字节，每块的模式标记 1 字节。'
  )
  $('modeTip').textContent = source.sample === 'observatory' && r.tileSize !== 4
    ? t('Choose 4 px to see all four modes.', '把边长设为 4 像素即可看到全部四种模式。')
    : t('Choose a mode to find a matching tile.', '选择一种模式，定位使用它的分块。')
  const proof = $('proof')
  const mismatch = r.mismatches > 0
  proof.classList.toggle('bad', mismatch)
  $('download').disabled = mismatch
  const pixels = r.width * r.height
  proof.querySelector('span').textContent = r.mismatches === null
    ? t('Archive decoded. No original to compare.', '已解码 .tp 文件，没有原图可供核对。')
    : mismatch
      ? number(r.mismatches) + t(' mismatched pixels. Try another tile size.', ' 个像素不一致，请换个分块边长再试。')
      : number(pixels) + t(pixels === 1 ? ' pixel matches' : ' pixels match', ' 个像素全部一致')
  $('updates').textContent = [source.title, $('total').textContent, $('difference').textContent, proof.textContent].join(t('. ', '。'))
}

function display(input, size, reset) {
  const original = input.image
  const next = reset && original.archive
    ? original.archive : codec.compress(original.data, original.width, original.height, size)
  result = next
  source = input
  $('message').hidden = true
  $('filename').hidden = !!source.sample
  $('filename').textContent = source.title + ' · ' + next.width + ' × ' + next.height + ' px'
  for (const button of samples) button.setAttribute('aria-pressed', String(button.dataset.sample === input.sample))
  for (const radio of sizes) radio.checked = Number(radio.value) === next.tileSize
  report(result)
  showTiles(result, reset)
}

function error(message) {
  $('message').textContent = message
  $('message').hidden = false
}

async function openSource(button, file, size) {
  const version = ++request
  try {
    const id = button?.dataset.sample
    const image = file ? await fromFile(file, codec) : await sample(id)
    if (version !== request) return
    $('lab').hidden = false
    display({ title: file ? file.name : button.textContent, sample: id, image }, size, true)
  } catch (e) {
    if (version !== request) return
    if (!result) throw e
    error(file && /\.tp$/i.test(file.name)
      ? t('Cannot decode this .tp file. Open an intact archive made by TilePress, up to 5 MiB.',
          '无法解码这个 .tp 文件。请选择由 TilePress 生成的完整文件，大小不超过 5 MiB。')
      : e.message)
  }
}

for (const button of samples) {
  button.onclick = () => openSource(button, null, result.tileSize)
}
for (const id of ['gradient', 'noise']) {
  const canvas = $(id)
  canvas.getContext('2d').putImageData(pattern(id, canvas.width, canvas.height), 0, 0)
}

for (const radio of sizes) {
  radio.onchange = () => {
    request++
    try {
      display(source, Number(radio.value), false)
    } catch {
      for (const item of sizes) item.checked = result.tileSize === Number(item.value)
      error(t('Could not pack those tiles. Choose a smaller image and try again.', '分块编码失败。请换一张小一点的图片再试。'))
    }
  }
}
$('open').onclick = () => $('file').click()
$('file').onchange = event => {
  const file = event.target.files[0]
  event.target.value = ''
  if (file) openSource(null, file, result.tileSize)
}
$('reset').onclick = () => openSource(samples[0], null, 16)
$('download').onclick = () => {
  const file = new Blob([result.encoded], { type: 'application/octet-stream' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = 'tilepress-' + result.width + 'x' + result.height + '-' + result.tileSize + '.tp'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000)
}

async function start() {
  try {
    const { createCodec } = await import('./codec.js')
    codec = await createCodec()
    await openSource(samples[0], null, 16)
  } catch {
    $('lab').hidden = true
    error(t('The image lab could not start. Check your connection and reload in a browser with WebAssembly enabled.',
      '图像实验室启动失败。请检查网络连接，确认浏览器已启用 WebAssembly 后刷新页面。'))
  } finally {
    $('loading').hidden = true
    document.querySelector('main').dataset.demoReady = ''
  }
}
start()
