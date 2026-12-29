import { t } from '../locale.js'

const modes = {
  solid: {
    label: t('Solid', '纯色'), color: '#139976',
    explain: t('One RGBA color fills this entire tile.', '整个分块使用同一种 RGBA 颜色。')
  },
  rle: {
    label: t('Runs', '游程'), color: '#6745cb',
    explain: t('Each run uses two bytes for the repeat count and four for the RGBA color.',
      '每段连续相同的像素用 2 字节记录重复次数，另用 4 字节记录 RGBA 颜色。')
  },
  delta: {
    label: t('Delta', '差分'), color: '#d5741f',
    explain: t('After the first color, two bytes describe each small change. A larger jump uses FF followed by a new RGBA color.',
      '存下第一个颜色后，每次细微变化只用 2 字节记录差值。变化较大时，先写入 FF，再写入新的 RGBA 颜色。')
  },
  raw: {
    label: t('Raw', '原样'), color: '#414567',
    explain: t('Each pixel uses four bytes in red, green, blue and alpha order.', '每个像素占 4 字节，依次存储红、绿、蓝和透明度。')
  }
}

const $ = id => document.getElementById(id)
const number = n => n.toLocaleString(t('en-US', 'zh-CN'))
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

function imageCanvas(data) {
  const canvas = document.createElement('canvas')
  canvas.width = data.width
  canvas.height = data.height
  canvas.getContext('2d').putImageData(new ImageData(data.decoded, data.width, data.height), 0, 0)
  return canvas
}

function modeMap(data) {
  const map = document.createElement('canvas')
  map.width = data.width
  map.height = data.height
  const ctx = map.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, map.width, map.height)
  for (const tile of data.tiles) {
    ctx.fillStyle = modes[tile.mode].color
    ctx.globalAlpha = 0.42 + 0.58 * Math.min(1, tile.bytes / tile.rawBytes)
    ctx.fillRect(tile.x, tile.y, tile.width, tile.height)
  }
  return map
}

function showBytes(data, tile) {
  const hex = n => n.toString(16).padStart(2, '0').toUpperCase()
  const bytes = data.encoded.subarray(tile.offset, tile.offset + Math.min(tile.bytes, 96))
  $('tile-title').textContent = modes[tile.mode].label + t(' at ', '分块 · ') + tile.x + ', ' + tile.y
  $('range').textContent = t(
    number(tile.bytes) + ' bytes starting at file offset ' + number(tile.offset) + '.',
    '从文件偏移量 ' + number(tile.offset) + ' 开始，共 ' + number(tile.bytes) + ' 字节。'
  )
  $('example').textContent = modes[tile.mode].explain
  const tag = document.createElement('strong')
  tag.textContent = hex(bytes[0])
  $('dump').replaceChildren(tag, ' ' + Array.from(bytes.subarray(1), hex).join(' '))
  if (tile.bytes > bytes.length) $('dump').append(' …')
  $('dump-title').textContent = tile.bytes > bytes.length
    ? t('First 96 bytes in hex', '前 96 字节（十六进制）')
    : t('Hexadecimal bytes', '十六进制字节')
  $('binary').showModal()
}

export function makeInspector() {
  const stage = $('stage')
  const ctx = stage.getContext('2d')
  const loupe = $('loupe')
  const magnifier = loupe.getContext('2d')
  let data, image, map, columns, scale, dx, dy
  let index = 0, zoom = 1, mapping = false, held = false

  function draw() {
    const tile = data.tiles[index]
    ctx.clearRect(0, 0, stage.width, stage.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(mapping ? map : image, dx, dy, data.width * scale, data.height * scale)
    const line = Math.max(2, Math.round(stage.width / 470))
    const x = Math.round(dx + tile.x * scale), y = Math.round(dy + tile.y * scale)
    const w = Math.max(line, Math.round(tile.width * scale)), h = Math.max(line, Math.round(tile.height * scale))
    ctx.lineWidth = line * 2
    ctx.strokeStyle = '#171935'
    ctx.strokeRect(x, y, w, h)
    ctx.lineWidth = line
    ctx.strokeStyle = held ? '#ffe05b' : '#fff'
    ctx.strokeRect(x, y, w, h)
  }

  function center() {
    const tile = data.tiles[index]
    scale = Math.min(stage.width / data.width, stage.height / data.height) * zoom
    function offset(limit, length, midpoint) {
      if (limit >= length * scale) return (limit - length * scale) / 2
      return clamp(limit / 2 - midpoint * scale, limit - length * scale, 0)
    }
    dx = offset(stage.width, data.width, tile.x + tile.width / 2)
    dy = offset(stage.height, data.height, tile.y + tile.height / 2)
  }

  function sizeCanvas() {
    const ratio = Math.min(devicePixelRatio || 1, 2)
    const w = Math.max(1, Math.round(stage.clientWidth * ratio))
    const h = Math.max(1, Math.round(stage.clientHeight * ratio))
    if (stage.width !== w || stage.height !== h) {
      stage.width = w
      stage.height = h
    }
  }

  function select(next, announce = true) {
    index = clamp(next, 0, data.tiles.length - 1)
    const tile = data.tiles[index]
    $('method').textContent = modes[tile.mode].label
    $('swatch').style.setProperty('--mode', modes[tile.mode].color)
    $('position').textContent = 'x ' + tile.x + ' · y ' + tile.y + ' · ' + tile.width + ' × ' + tile.height
    $('tileSize').textContent = number(tile.rawBytes) + ' B → ' + number(tile.bytes) + ' B'
    $('prev').disabled = index === 0
    $('next').disabled = index === data.tiles.length - 1
    const factor = loupe.width / Math.max(tile.width, tile.height)
    const width = Math.round(tile.width * factor), height = Math.round(tile.height * factor)
    magnifier.clearRect(0, 0, loupe.width, loupe.height)
    magnifier.imageSmoothingEnabled = false
    magnifier.drawImage(image, tile.x, tile.y, tile.width, tile.height, (loupe.width - width) / 2, (loupe.height - height) / 2, width, height)
    if (announce) {
      center()
      const label = t('Tile ' + (index + 1), '第 ' + (index + 1) + ' 块')
      $('updates').textContent = [label, $('method').textContent, $('position').textContent, $('tileSize').textContent].join(t('. ', '。'))
    }
    draw()
    $('instructions').textContent = held
      ? t('Selection held. Tap again or press Escape to release.', '已锁定。再点一次或按 Esc 解除锁定。')
      : mapping
        ? t('Dark shades use more bytes per pixel in each mode.', '同一模式下，颜色越深，每个像素占用的字节越多。')
        : t('Point, tap or use arrow keys to inspect a tile.', '悬停、轻点或按方向键查看分块。')
  }

  function at(x, y) {
    const col = clamp(Math.floor(x / data.tileSize), 0, columns - 1)
    const row = clamp(Math.floor(y / data.tileSize), 0, Math.ceil(data.height / data.tileSize) - 1)
    return row * columns + col
  }

  function fromPointer(event) {
    const box = stage.getBoundingClientRect()
    const x = ((event.clientX - box.left) * stage.width / box.width - dx) / scale
    const y = ((event.clientY - box.top) * stage.height / box.height - dy) / scale
    if (x >= 0 && x < data.width && y >= 0 && y < data.height) return at(x, y)
  }

  function setZoom(value) {
    zoom = clamp(value, 1, 8)
    center()
    draw()
    updateZoom()
  }

  function updateZoom() {
    $('out').disabled = zoom === 1
    $('in').disabled = zoom === 8
    $('level').textContent = zoom + '×'
  }

  function setMap(value) {
    mapping = value
    if (mapping && !map) map = modeMap(data)
    $('pixels').setAttribute('aria-pressed', String(!mapping))
    $('map').setAttribute('aria-pressed', String(mapping))
    select(index, false)
  }

  function displayModes() {
    $('modes').replaceChildren()
    for (const [id, mode] of Object.entries(modes)) {
      const indices = []
      data.tiles.forEach((tile, i) => { if (tile.mode === id) indices.push(i) })
      const button = document.createElement('button')
      const swatch = document.createElement('span')
      swatch.className = 'swatch'
      swatch.style.setProperty('--mode', mode.color)
      const count = document.createElement('span')
      count.className = 'count'
      count.textContent = number(indices.length)
      const unit = document.createElement('span')
      unit.className = 'sr'
      unit.textContent = t(indices.length === 1 ? ' tile' : ' tiles', ' 块')
      button.append(swatch, mode.label + ' ', count, unit)
      button.disabled = !indices.length
      button.addEventListener('click', () => {
        held = true
        select(indices.find(i => i > index) ?? indices[0])
        $('tileInfo').scrollIntoView({ block: 'nearest' })
      })
      $('modes').append(button)
    }
  }

  stage.addEventListener('pointermove', event => {
    if (held || event.pointerType === 'touch') return
    const next = fromPointer(event)
    if (next !== undefined && next !== index) select(next, false)
  })
  stage.addEventListener('click', event => {
    const next = fromPointer(event)
    if (next === undefined) return
    held = next !== index || !held
    select(next, false)
  })
  stage.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const col = index % columns
    switch (event.key) {
      case 'ArrowLeft': select(index - (col > 0 ? 1 : 0)); break
      case 'ArrowRight': select(index + (col + 1 < columns ? 1 : 0)); break
      case 'ArrowUp': select(index < columns ? index : index - columns); break
      case 'ArrowDown': select(index + columns < data.tiles.length ? index + columns : index); break
      case 'Home': select(0); break
      case 'End': select(data.tiles.length - 1); break
      case '+': case '=': setZoom(zoom * 2); break
      case '-': setZoom(zoom / 2); break
      case 'Escape': held = false; select(index, false); break
      default: return
    }
    event.preventDefault()
  })
  $('bytes').onclick = () => showBytes(data, data.tiles[index])
  $('prev').onclick = () => select(index - 1)
  $('next').onclick = () => select(index + 1)
  $('in').onclick = () => setZoom(zoom * 2)
  $('out').onclick = () => setZoom(zoom / 2)
  $('fit').onclick = () => setZoom(1)
  $('pixels').onclick = () => setMap(false)
  $('map').onclick = () => setMap(true)
  new ResizeObserver(() => {
    if (!data) return
    sizeCanvas()
    center()
    draw()
  }).observe(stage)

  return function show(result, reset) {
    const old = data?.tiles[index]
    data = result
    columns = Math.ceil(data.width / data.tileSize)
    map = null
    image = imageCanvas(data)
    if (reset || !old) {
      zoom = 1
      held = mapping = false
      index = at(data.width * .7, data.height * .48)
    } else index = at(old.x + old.width / 2, old.y + old.height / 2)
    displayModes()
    sizeCanvas()
    center()
    updateZoom()
    setMap(mapping)
  }
}
