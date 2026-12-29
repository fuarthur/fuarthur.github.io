import { lettering } from '../ui/icons.js'
import { landscape } from '../landscape/landscape.js'
import { pilot } from '../pilot/pilot.js'

const sky = new URL('../art/sky.webp', import.meta.url)
const clamp = (min, value, max) => Math.max(min, Math.min(value, max))
const px = (value) => value + 'px'

function node(tag, parent, name, text) {
  const el = document.createElement(tag)
  if (name) el.className = 'world-' + name
  if (text) el.textContent = text
  if (tag === 'button') el.type = 'button'
  parent.append(el)
  return el
}

function title(parent, t) {
  const hero = node('div', parent, 'hero')
  node('p', hero, 'hello', t('Welcome to', '欢迎来到'))
  const heading = node('h1', hero, 'title')
  node('span', heading, 'spoken', t('Sky Campus', '空中校园'))
  heading.insertAdjacentHTML('beforeend', `<svg aria-hidden="true" focusable="false" viewBox="-1 -1 93 17">
    <defs>
      <linearGradient id="daybreak" x2="0" y2="1">
        <stop stop-color="#fffef1"/><stop offset=".5" stop-color="#fff8d4"/>
        <stop offset=".5" stop-color="#ffe89c"/><stop offset="1" stop-color="#ffbd56"/>
      </linearGradient>
      <g id="campus-title" fill-rule="evenodd">
        <path d="${lettering.Sky}"/><path transform="translate(32)" d="${lettering.Campus}"/>
      </g>
    </defs>
    <g fill="#10173e" stroke="#10173e" stroke-width="1.45">
      <use href="#campus-title" y="1.75"/><use href="#campus-title" y=".8"/><use href="#campus-title"/>
    </g>
    <use href="#campus-title" y="1" fill="#da613c"/>
    <use href="#campus-title" y=".5" fill="#ff9d48"/>
    <use href="#campus-title" fill="url(#daybreak)"/>
  </svg>`)
  const intro = node('p', hero, 'intro')
  node('span', intro, '', t('Explore ten interactive projects.', '探索十个互动项目。'))
  node('span', intro, '', t('Collect a postcard at each stop.', '每个项目都藏着一张明信片。'))
  const button = node('button', hero, 'start')
  node('span', button, 'triangle').setAttribute('aria-hidden', 'true')
  node('span', button, 'label')
  return hero
}

function station(scene, stop) {
  const pin = node('button', scene, 'stop')
  pin.dataset.stop = stop.id
  const gem = node('span', pin, 'gem')
  gem.setAttribute('aria-hidden', 'true')
  node('span', gem, 'star')
  node('span', pin, 'tip')
  return pin
}

function updateStation(pin, stop, lang, found, t) {
  const count = stop.ids.filter((id) => found.has(id)).length
  const full = count === stop.ids.length
  const tally = count + '/' + stop.ids.length
  const label = stop[lang] + '  ' + tally
  pin.setAttribute('aria-label', stop[lang] + t(', ' + tally + ' discovered', '，已发现 ' + tally))
  pin.classList.toggle('world-done', full)
  const gem = pin.querySelector('.world-gem')
  gem.classList.toggle('world-charted', count > 0 && !full)
  gem.style.setProperty('--progress', count / stop.ids.length + 'turn')
  pin.querySelector('.world-tip').textContent = label
}

function position(el, x, y) {
  el.style.left = px(Math.round(x))
  el.style.top = px(Math.round(y))
}

function compose(scene, art, hero, stops, moon, lamp, plane) {
  const w = scene.clientWidth
  const h = scene.clientHeight
  if (!w || !h) return
  const stacked = w / h < 1.12 || w < 560
  scene.classList.toggle('world-stacked', stacked)
  const style = getComputedStyle(scene)
  const top = parseFloat(style.paddingTop)
  const bottom = parseFloat(style.paddingBottom)
  const width = stacked
    ? Math.max(w, Math.min(h, 2 * w, (w - 106) / 0.341))
    : Math.min(w * 1.105, Math.max(w, h * 1.78), h * 2.065)
  const height = (width * 941) / 1672
  const dx = stacked
    ? clamp(Math.max(w - width, 28 - width * 0.472), w * 0.5 - width * 0.688, 0)
    : width < w
      ? w - width
      : (w - width) * 0.42
  const headingHeight = hero.offsetHeight
  const shift = stacked
    ? (h - height * 0.915 - top - headingHeight) * 0.43
    : h * 0.44 - top - headingHeight / 2
  const introY = Math.round(Math.max(top + 3, top + shift))
  hero.style.top = px(introY)
  const safe = moon.offsetWidth / 2 + 3
  const firstPoint = stacked ? introY + headingHeight + safe + 13 : top + safe
  const dy = Math.max(h - height, firstPoint - height * 0.129)
  const x = (u) => dx + width * u
  const y = (v) => dy + height * v
  art.style.width = px(width)
  position(art, dx, dy)
  scene.classList.toggle('world-wide', dx > 0)
  const low = !stacked && h < 570
  const dock = x(0.39) > 40
  const anchors = {
    tower: [low && w < 620 ? 0.608 : 0.59, 0.224],
    scope: [0.92, 0.18],
    hall: [0.752, 0.526],
    mill: dock ? [w < 700 ? 0.413 : 0.377, low ? 0.568 : 0.605] : [0.55, 0.61],
  }
  const pinPad = Math.max(30, stops.tower.offsetWidth / 2)
  for (const [id, pin] of Object.entries(stops)) {
    const [u, v] = anchors[id]
    const left = clamp(pinPad, x(u), w - pinPad)
    const center = clamp(top + pinPad, y(v), h - bottom - pinPad)
    position(pin, left, center)
    pin.style.setProperty('--shift', px(clamp(87, left, w - 87) - left))
    pin.classList.toggle('world-below', center < top + pinPad + 35)
  }
  position(moon, clamp(safe, x(0.813), w - safe), y(0.129))
  position(lamp, x(0.472), y(0.367))
  if (stacked) {
    position(plane, w * 0.145, Math.max(introY + headingHeight + 29, y(0.052)))
  } else {
    const right = hero.offsetLeft + hero.offsetWidth
    const idleX = low ? Math.max(w * 0.433, right + plane.offsetWidth / 2 + 8) : w * 0.433
    position(plane, idleX, Math.max(top + plane.offsetHeight / 2 + 5, h * 0.198))
  }
}

function atmosphere(art, signal, still) {
  const image = node('img', art, 'painting')
  image.alt = ''
  image.draggable = false
  image.fetchPriority = 'high'
  const canvas = node('canvas', art, 'water')
  canvas.setAttribute('aria-hidden', 'true')
  let frame
  image.addEventListener(
    'load',
    () => {
      const draw = landscape(canvas)
      draw(0)
      if (still) return
      let last
      let elapsed = 0
      function paint(now) {
        if (last === undefined) last = now
        if (now - last >= 1000 / 24) {
          elapsed += now - last
          last = now
          draw(elapsed)
        }
        frame = requestAnimationFrame(paint)
      }
      function visibility() {
        cancelAnimationFrame(frame)
        last = undefined
        if (!document.hidden) frame = requestAnimationFrame(paint)
      }
      document.addEventListener('visibilitychange', visibility, { signal })
      visibility()
    },
    { signal, once: true }
  )
  image.src = sky
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
}

function center(el) {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

function fly(plane, target, line, signal, land) {
  const origin = center(plane)
  const end = center(target)
  const dx = end.x - origin.x
  const dy = end.y - origin.y
  const length = Math.hypot(dx, dy)
  const bend = clamp(40, length * 0.26, 138)
  const rise = Math.min(origin.y - 28, bend)
  const turn = Math.max(0, dy * 0.46 - dx * 0.2)
  const duration = clamp(460, 385 + length * 0.32, 588)
  const started = performance.now()
  const left = plane.offsetLeft
  const top = plane.offsetTop
  let trace = []
  let frame
  function point(t) {
    const s = 1 - t
    return {
      x: dx * t + 3 * t * s * (turn + bend * s),
      y: dy * t * t * (3 - 2 * t) - 3 * s * t * (rise * s + turn * t),
    }
  }
  function advance(now) {
    const t = clamp(0, (now - started) / duration, 1)
    const { x, y } = point(t)
    const next = point(t + 0.015)
    const bank = (Math.atan2(next.y - y, next.x - x) * 180) / Math.PI
    const size = 1 - 0.94 * t ** 3
    plane.style.transform =
      'translate(' + px(x) + ',' + px(y) + ') rotate(' + bank + 'deg) scale(' + size + ')'
    trace.push([now, left + x, top + y])
    trace = trace.filter(([time]) => now - time < 292)
    line.setAttribute('points', trace.map(([, u, v]) => u + ',' + v).join(' '))
    if (t < 1) {
      frame = requestAnimationFrame(advance)
    } else {
      line.style.opacity = 0
      plane.style.opacity = 0
      target.classList.add('world-arrive')
    }
  }
  plane.classList.add('world-away')
  target.classList.add('world-bound')
  frame = requestAnimationFrame(advance)
  const timer = setTimeout(land, duration + 144)
  signal.addEventListener('abort', () => {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  })
}

export function mount(root, { lang, still, stops, found, onTravel, onSecret, view = {} }) {
  const controller = new AbortController()
  const { signal } = controller
  const t = (en, zh) => (lang === 'zh' ? zh : en)
  const scroll = node('div', root, 'scroll')
  const scene = node('div', scroll)
  scene.className = 'world'
  if (still) scene.setAttribute('data-still', '')
  const quiet = Boolean(scene.closest('[data-still]'))
  const plate = node('div', scene, 'plate')
  const art = node('div', plate, 'art')
  atmosphere(art, signal, quiet)
  let next
  const hero = title(scene, t)
  const pins = Object.fromEntries(stops.map((stop) => [stop.id, station(scene, stop)]))
  view.progress = () => {
    next = stops.find((stop) => stop.ids.some((id) => !found.has(id)))
    hero.querySelector('.world-label').textContent = next
      ? t('Start exploring', '开始探索')
      : t('Explore again', '再次探索')
    stops.forEach((stop) => updateStation(pins[stop.id], stop, lang, found, t))
  }
  view.progress()
  function secret(id, text) {
    const trigger = node('button', scene, 'secret')
    trigger.dataset.secret = id
    trigger.setAttribute('aria-label', text)
    return trigger
  }
  const moon = secret('orbit', t('Crescent moon', '弯月'))
  const lamp = secret('arcade', t('Lighthouse lantern', '灯塔上的灯'))
  const plane = secret('flight', t('Cat in a biplane', '开飞机的小猫'))
  plane.append(pilot())
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  path.setAttribute('class', 'world-path')
  path.setAttribute('aria-hidden', 'true')
  const line = document.createElementNS(path.namespaceURI, 'polyline')
  path.append(line)
  scene.append(path)
  const layout = () => compose(scene, art, hero, pins, moon, lamp, plane)
  layout()
  const observer = new ResizeObserver(layout)
  observer.observe(scene)
  observer.observe(hero)
  scene.addEventListener(
    'click',
    (event) => {
      const active = event.target.closest('button')
      if (!active || scene.hasAttribute('aria-busy')) return
      if (active.dataset.secret) {
        onSecret(active.dataset.secret)
        return
      }
      const id = active.dataset.stop || (next ?? stops[0]).id
      scene.setAttribute('aria-busy', 'true')
      view.arrive = () => onTravel(id)
      if (quiet) view.arrive()
      else fly(plane, pins[id], line, signal, view.arrive)
    },
    { signal }
  )
  return () => {
    observer.disconnect()
    controller.abort()
    scroll.remove()
  }
}
