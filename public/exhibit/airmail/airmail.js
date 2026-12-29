import { pilot } from '../pilot/pilot.js'
import { sky } from './sky.js'

const text = {
  en: {
    title: 'Sky Mail',
    start: 'Take off',
    intro: 'Catch five letters on the way home.',
    turns: 'No timer',
    aim: 'Tap the sky or use ↑ and ↓ to steer.',
    choose: 'Choose the height of the letter.',
    pause: 'Pause',
    paused: 'Flight paused',
    resume: 'Continue flying',
    retry: 'That letter will circle back.',
    higher: 'Try a little higher.',
    lower: 'Try a little lower.',
    levels: ['High', 'Mid', 'Low'],
    target: 'Next letter',
    caught: 'Letters caught',
    earned: 'You found a secret star!',
    again: 'Fly again',
  },
  zh: {
    title: '云端邮差',
    start: '起飞',
    intro: '回家路上，接住五封信。',
    turns: '不限时',
    aim: '轻点天空或用 ↑ ↓ 键调整高度。',
    choose: '选出信封所在的高度。',
    pause: '暂停',
    paused: '飞行暂停',
    resume: '继续飞行',
    retry: '别急，这封信还会飞回来。',
    higher: '再往上飞一点。',
    lower: '再往下飞一点。',
    levels: ['高空', '半空', '低空'],
    target: '下一封信',
    caught: '已接住',
    earned: '你找到了隐藏的星星！',
    again: '再飞一次',
  },
}

const route = [0.275, 0.49, 0.705]
const goal = 5
const artwork = (name) => new URL(name + '.svg', import.meta.url).href

export function mountFlight(container, { lang, still, onWin, view = {} }) {
  let words = text[lang]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const root = document.createElement('section')
  root.className = 'airmail'
  root.lang = lang === 'zh' ? 'zh-CN' : 'en'
  root.setAttribute('aria-label', words.title)
  root.innerHTML = `
    <h1 class="sr">${words.title}</h1>
    <canvas aria-hidden="true"></canvas>
    <div class="air-path" aria-hidden="true">
      <div class="air-route"></div>
      <div class="air-plane"></div>
      <img class="air-letter" alt="" src="${artwork('letter')}">
    </div>
    <div class="air-cover">
      <h2><img src="${artwork(lang)}" alt="${words.title}"></h2>
      <p>${words.intro}</p>
      <button class="air-main air-start" type="button">${words.start}</button>
      <label class="air-choice"><input type="checkbox">${words.turns}</label>
    </div>
    <div class="air-game">
      <div class="air-count">${'<i></i>'.repeat(goal)}<b></b></div>
      <button class="air-pause" type="button" aria-label="${words.pause}"></button>
      <p class="air-instruction"></p>
      <div class="air-keys" role="group" tabindex="-1">
        ${words.levels.map((level, i) => `<button type="button" aria-keyshortcuts="${i + 1}">${level}</button>`).join('')}
      </div>
    </div>
    <div class="air-break">
      <h2>${words.paused}</h2>
      <button class="air-main air-resume" type="button">${words.resume}</button>
    </div>
    <div class="air-reward">
      <article>
        <img src="${artwork('star')}" alt="">
        <h2>${words.earned}</h2>
        <p lang="en">All five letters made it home.</p>
        <p lang="zh-CN">五封信都顺利送达了。</p>
        <strong>Sky Mail</strong>
      </article>
      <button class="air-main air-replay" type="button">${words.again}</button>
    </div>
    <p role="status" class="air-reader"></p>`
  container.append(root)
  const get = (selector) => root.querySelector(selector)
  const canvas = get('canvas')
  const airspace = get('.air-path')
  const plane = get('.air-plane')
  const mail = get('.air-letter')
  const track = get('.air-route')
  const keys = get('.air-keys')
  const check = get('input')
  const pause = get('.air-pause')
  const hint = get('.air-instruction')
  const status = get('.air-reader')
  const controller = new AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal })
  const focus = (el) => el.focus({ preventScroll: true })
  plane.append(pilot())

  const flight = { phase: 'cover', lane: 1, y: 0.49, speed: 0, target: 0, count: 0, progress: 0 }
  const calm = () => still || reduced.matches || check.checked
  let drawSky
  let time = 0
  let lastFrame
  let frame
  let reach
  let flash
  let next

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    drawSky = sky(canvas)
    reach = (plane.offsetWidth * 0.43 + mail.offsetWidth * 0.43) / root.clientWidth
    paint()
  }

  function position(thing, x, y, tilt = 0) {
    thing.style.left = x * 100 + '%'
    thing.style.top = y * 100 + '%'
    thing.style.transform = 'translate(-50%, -50%) rotate(' + tilt + 'deg)'
  }

  function mailX() {
    return 0.885 - 0.66 * Math.max(0, flight.progress)
  }

  function paint() {
    const sway = calm() ? 0 : Math.sin(time * 2.5)
    drawSky?.(time)
    if (flight.phase === 'cover') {
      position(plane, 0.3, 0.493 + sway * 0.018, -4 + 2 * sway)
      position(mail, 0.708, 0.452 - sway * 0.024, 8 - 4 * sway)
    } else {
      position(plane, 0.225, flight.y + sway * 0.009, Math.max(-25, Math.min(25, flight.speed * 16)))
      const x = calm() ? 0.77 : mailX()
      position(mail, x, route[flight.target] - sway * 0.015, -sway * 6)
      mail.hidden = !calm() && flight.progress < 0
    }
  }

  function display(phase) {
    flight.phase = phase
    root.dataset.phase = phase
    root.toggleAttribute('data-still', !!(calm() || document.hidden || phase === 'paused'))
    get('.air-choice').hidden = still || reduced.matches
    cancelAnimationFrame(frame)
    lastFrame = null
    paint()
    if (!root.hasAttribute('data-still') && phase !== 'won') frame = requestAnimationFrame(tick)
  }

  function markLane() {
    Array.from(keys.children).forEach((key, i) => {
      if (calm()) key.removeAttribute('aria-pressed')
      else key.setAttribute('aria-pressed', String(i === flight.lane))
    })
  }

  function report(missed = false) {
    get('.air-count b').textContent = flight.count + ' / ' + goal
    root
      .querySelectorAll('.air-count i')
      .forEach((icon, i) => icon.classList.toggle('air-full', i < flight.count))
    const tip = calm() ? words.choose : words.aim
    const retry = calm() ? (flight.target < flight.lane ? words.higher : words.lower) : words.retry
    hint.textContent = missed ? retry : tip
    keys.setAttribute('aria-label', tip)
    pause.hidden = calm()
    track.style.top = route[flight.target] * 100 + '%'
    status.textContent = [
      missed ? retry : '',
      words.caught,
      flight.count + ' / ' + goal,
      words.target,
      words.levels[flight.target],
    ].join(' ')
    markLane()
    paint()
  }

  function takeOff() {
    const first = Math.random() < 0.5 ? 0 : 2
    const other = Math.random() < 0.5 ? 0 : 2
    next = [first, 2 - first, 1, other, 2 - other]
    Object.assign(flight, { lane: 1, y: 0.49, speed: 0, count: 0, target: first, progress: 0 })
    display('flying')
    report()
    focus(keys)
  }

  function pickup(caught) {
    if (caught) {
      flight.count++
      if (flight.count === goal) {
        display('won')
        status.textContent = words.earned
        focus(get('.air-replay'))
        onWin()
        return
      }
      if (!calm()) {
        plane.classList.add('air-glow')
        clearTimeout(flash)
        flash = setTimeout(() => plane.classList.remove('air-glow'), 420)
      }
    }
    flight.target = next[flight.count]
    flight.progress = calm() ? 0 : -0.105
    report(!caught)
  }

  function tick(now) {
    const dt = lastFrame == null ? 0 : Math.min(0.05, (now - lastFrame) / 1000)
    lastFrame = now
    time += dt
    if (flight.phase === 'flying') {
      flight.speed += (110 * (route[flight.lane] - flight.y) - 17 * flight.speed) * dt
      flight.y += flight.speed * dt
      flight.progress += dt / (2.52 - 0.22 * flight.count)
      if (flight.progress > 0.23 && hint.textContent !== words.aim) hint.textContent = words.aim
      const dx = mailX() - 0.225
      if (Math.abs(dx) <= reach && Math.abs(flight.y - route[flight.target]) < 0.073) {
        pickup(true)
        if (flight.phase === 'won') return
      } else if (mailX() < -0.11) {
        pickup(false)
      }
    }
    paint()
    frame = requestAnimationFrame(tick)
  }

  function steer(lane) {
    if (flight.phase !== 'flying') return
    flight.lane = Math.max(0, Math.min(route.length - 1, lane))
    if (calm()) {
      flight.y = route[flight.lane]
      pickup(flight.lane === flight.target)
    } else {
      markLane()
    }
  }

  function point(event) {
    const bounds = airspace.getBoundingClientRect()
    const y = (event.clientY - bounds.top) / bounds.height
    steer(Math.round((y - route[0]) / (route[1] - route[0])))
  }

  function suspend() {
    display('paused')
    focus(get('.air-resume'))
  }

  function resume() {
    display('flying')
    report()
    focus(keys)
  }

  listen(get('.air-start'), 'click', takeOff)
  listen(get('.air-replay'), 'click', takeOff)
  listen(get('.air-resume'), 'click', resume)
  listen(pause, 'click', suspend)
  listen(check, 'change', () => display('cover'))
  listen(reduced, 'change', () => {
    if (reduced.matches && flight.phase !== 'cover') {
      check.checked = true
      flight.y = route[flight.lane]
      flight.speed = 0
    }
    display(flight.phase)
    if (flight.phase === 'flying') report()
  })
  Array.from(keys.children).forEach((button, i) => listen(button, 'click', () => steer(i)))
  listen(canvas, 'pointerdown', (event) => {
    if (flight.phase !== 'flying' || !event.isPrimary || event.button !== 0) return
    event.preventDefault()
    canvas.setPointerCapture(event.pointerId)
    focus(keys)
    point(event)
  })
  listen(canvas, 'pointermove', (event) => {
    if (!calm() && canvas.hasPointerCapture(event.pointerId)) point(event)
  })
  listen(root, 'keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || flight.phase !== 'flying') return
    if (['1', '2', '3'].includes(event.key)) steer(Number(event.key) - 1)
    else if (event.key === 'ArrowUp') steer(flight.lane - 1)
    else if (event.key === 'ArrowDown') steer(flight.lane + 1)
    else if (event.key.toLowerCase() === 'p' && !calm()) suspend()
    else return
    event.preventDefault()
    event.stopPropagation()
  })
  listen(document, 'visibilitychange', () => {
    if (document.hidden && flight.phase === 'flying' && !calm()) suspend()
    else display(flight.phase)
  })

  view.localize = (code) => {
    words = text[code]
    root.lang = code === 'zh' ? 'zh-CN' : 'en'
    root.setAttribute('aria-label', words.title)
    get('h1').textContent = words.title
    const title = get('.air-cover img')
    title.src = artwork(code)
    title.alt = words.title
    get('.air-cover p').textContent = words.intro
    get('.air-start').textContent = words.start
    get('.air-choice').lastChild.textContent = words.turns
    pause.setAttribute('aria-label', words.pause)
    get('.air-break h2').textContent = words.paused
    get('.air-resume').textContent = words.resume
    get('.air-reward h2').textContent = words.earned
    get('.air-replay').textContent = words.again
    Array.from(keys.children).forEach((button, i) => {
      button.textContent = words.levels[i]
    })
    if (flight.phase === 'flying' || flight.phase === 'paused') report()
    if (flight.phase === 'won') status.textContent = words.earned
  }
  view.reduce = () => {
    still = true
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(root)
  display('cover')
  return () => {
    cancelAnimationFrame(frame)
    clearTimeout(flash)
    resizeObserver.disconnect()
    controller.abort()
    root.remove()
  }
}
