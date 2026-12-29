import { projects, byId, stops, routeOf, preferredLanguage, passport, nextAt } from './ui/flight.js'
import { counter, renderBars, instructions, notify } from './ui/chrome.js'
import { mount as campus } from './world/world.js'

const stage = document.getElementById('stage')
const guide = document.getElementById('help')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let storage
try {
  storage = window.localStorage
} catch {}
const book = passport(storage)
const shortcuts = { enabled: book.read('shortcuts') !== 'off' }
const locale = () =>
  preferredLanguage(new URL(location.href).searchParams.get('lang'), book.read('lang'), navigator.language)
let lang = locale()
let still = reduced.matches || book.read('motion') === 'off'
let lights = book.read('lights') === 'on'
function currentRoute() {
  const next = routeOf(location.hash)
  if (next.page === 'map' && location.hash && !['#map', '#stage'].includes(location.hash)) {
    history.replaceState(history.state, '', location.pathname + location.search + '#map')
  }
  return next
}
let route = currentRoute()
let entry = history.state?.sky === 1 ? history.state : { sky: 1 }
let dispose,
  clearLights,
  sequence = 0
let view = {}
let code = ''
let visiting = false

const t = (en, zh) => (lang === 'zh' ? zh : en)
const name = (page) =>
  ({
    map: t('Sky Campus', '空中校园'),
    gallery: t('All projects', '全部项目'),
    log: t('Flight log', '飞行日志'),
    flight: t('Sky Mail', '云端邮差'),
    orbit: t('Night observatory', '夜间天文台'),
    arcade: t('Sky arcade', '云端游戏厅'),
  })[page]

function updateEntry(fields) {
  Object.assign(entry, fields)
  history.replaceState(entry, '')
}
function remember() {
  const active = document.activeElement
  const focus = active?.closest('[data-key],button,a')
  const key = focus?.dataset.key
  const candidates = [...document.querySelectorAll('a,button,input,select,summary,[tabindex="0"]')]
  const fields = { focus: key || null, index: candidates.indexOf(active), location: stage.scrollTop }
  if (route.page === 'log') fields.hadPass = book.found.size === projects.length
  updateEntry(fields)
}
function restore() {
  if (route.page === 'log' && entry.hadPass === false && book.found.size === projects.length) {
    updateEntry({ hadPass: true, location: 0 })
    stage.focus({ preventScroll: true })
    stage.scrollTop = 0
    return
  }
  const elements = [...document.querySelectorAll('a,button,input,select,summary,[tabindex="0"]')]
  const keyed = entry.focus && elements.find((e) => e.dataset.key === entry.focus)
  const target = keyed || elements[entry.index] || stage
  if (target.isConnected) target.focus({ preventScroll: true })
  stage.scrollTop = entry.location || 0
}

function go(page, id = null, replace = false) {
  const hash = '#' + page + (id ? '/' + id : '')
  const incoming = routeOf(hash)
  if (incoming.page !== page || incoming.id !== (id ?? undefined)) return
  guide.close()
  if (page === route.page && id === (route.id ?? null)) {
    stage.scrollTo(0, 0)
    stage.focus({ preventScroll: true })
    return
  }
  if (!replace) remember()
  entry = { sky: 1, back: replace ? entry.back : route }
  history[replace ? 'replaceState' : 'pushState'](entry, '', hash)
  route = incoming
  render('forward')
}

function back() {
  if (entry.back) {
    if (!visiting) {
      remember()
      visiting = true
      history.back()
    }
  } else if (route.page === 'demo') go('project', route.id, true)
  else if (route.page !== 'map') go('map', null, true)
}

function setLanguage(next) {
  remember()
  lang = next
  book.write('lang', next)
  const url = new URL(location.href)
  url.searchParams.set('lang', next)
  history.replaceState(entry, '', url)
  if (view.arrive) return view.arrive()
  if (view.localize) {
    labelPage()
    renderBars(context())
    view.localize(lang)
    document.getElementById('lang').focus({ preventScroll: true })
  } else if (route.page === 'log' && view.progress) {
    labelPage()
    renderBars(context())
    view.progress(context())
    document.getElementById('lang').focus({ preventScroll: true })
  } else render('restore')
}
function setMotion(disable, manual = true) {
  still = disable
  document.body.toggleAttribute('data-still', still)
  if (manual) book.write('motion', still ? 'off' : 'on')
  if (view.arrive) return view.arrive()
  if (route.page === 'demo' || route.page === 'flight') {
    if (still) view.reduce?.()
    return
  }
  if (['map', 'orbit', 'arcade'].includes(route.page)) {
    remember()
    render('restore').then(() => {
      if (manual) document.getElementById('motion')?.focus({ preventScroll: true })
    })
  } else {
    renderBars(context())
    if (manual) document.getElementById('motion')?.focus({ preventScroll: true })
  }
}

async function lightUp() {
  clearLights?.()
  clearLights = null
  const world = stage.querySelector('.world')
  if (!world || !lights) return
  const current = sequence
  const { illuminate } = await import('./aurora/aurora.js')
  if (lights && world.isConnected && current === sequence) {
    clearLights?.()
    clearLights = illuminate(world, { still })
  }
}

function toggleLights() {
  book.unlock('aurora')
  lights = !lights
  book.write('lights', lights ? 'on' : 'off')
  if (route.page !== 'map') go('map')
  else {
    const keep = document.activeElement?.id
    renderBars(context())
    if (keep === 'lights') document.querySelector('#lights').focus({ preventScroll: true })
    lightUp().catch(unavailable)
  }
  notify(
    lights ? t('Signal received. Look up!', '收到信号，抬头看！') : t('Lights out.', '极光已收起。'),
    'moon'
  )
}

function discover(id) {
  const fresh = book.find(id)
  counter(context())
  if (fresh && book.found.size === projects.length)
    notify(t('All ten! Your souvenir is in the flight log.', '十张集齐！快去飞行日志领取纪念票。'))
  return fresh
}

function resetFlight() {
  book.clear()
  lights = false
  go('map', null, true)
}

function context() {
  return {
    book,
    shortcuts,
    view,
    lang,
    t,
    still,
    lights,
    go,
    back,
    route,
    entry,
    setLanguage,
    setMotion,
    toggleLights,
    notify,
    resetFlight,
  }
}

function unavailable() {
  notify(t('Could not load this part of campus. Try reloading.', '这里暂时打不开，请重新加载。'))
}

function labelPage() {
  const { page, id } = route
  document.documentElement.lang = t('en', 'zh-CN')
  document.querySelector('.skip').textContent = t('Skip to content', '跳到内容')
  const title = id ? byId(id).name + (page === 'demo' ? t(' demo', ' 演示') : '') : name(page)
  document.title = page === 'map' ? title : title + ' · ' + name('map')
  stage.setAttribute('aria-label', title)
}

async function render(direction) {
  const current = ++sequence
  const { page, id } = route
  guide.close()
  code = ''
  dispose?.()
  clearLights?.()
  dispose = clearLights = null
  notify('')
  document.body.dataset.view = page
  document.body.toggleAttribute('data-still', still)
  view = {}
  labelPage()
  document.querySelector('meta[name=theme-color]').content =
    page === 'arcade' ? '#fff2d5' : page === 'map' ? '#091b5d' : '#111736'
  const ctx = context()
  renderBars(ctx)
  stage.replaceChildren()
  stage.scrollTop = 0
  stage.setAttribute('aria-busy', 'true')
  const canMount = () => current === sequence
  try {
    if (page === 'map') {
      dispose = campus(stage, {
        lang,
        still,
        view,
        stops,
        found: book.found,
        onSecret: (id) => go(id),
        onTravel: (stop) => go('project', nextAt(stop, book.found).id),
      })
      if (lights) lightUp().catch(unavailable)
    } else if (page === 'orbit' || page === 'arcade') {
      const { mount } = await (page === 'orbit' ? import('./orbit/orbit.js') : import('./arcade/arcade.js'))
      if (!canMount()) return
      const fresh = book.unlock(page)
      dispose = mount(stage, {
        lang,
        still,
        view,
        projects,
        found: new Set(book.found),
        chosen: entry.chosen ?? null,
        onDiscover: (id) => {
          entry.chosen = id
          if (id) discover(id)
        },
        onOpen: (id) => go('project', id),
        onPlay: (id) => go('demo', id),
      })
      if (fresh) notify(t('Secret room discovered', '发现隐藏房间'))
    } else if (page === 'flight') {
      const { mountFlight } = await import('./airmail/airmail.js')
      if (!canMount()) return
      book.unlock('flight')
      const space = document.createElement('div')
      space.className = 'air-space'
      stage.append(space)
      dispose = mountFlight(space, { lang, still, view, onWin: () => book.unlock('delivery') })
    } else if (page === 'demo') {
      const { player } = await import('./ui/player.js')
      if (!canMount()) return
      dispose = player(stage, ctx)
      discover(id)
    } else if (page === 'log') {
      const { log } = await import('./ui/log.js')
      if (!canMount()) return
      dispose = log(stage, ctx)
    } else {
      const views = await import('./ui/book.js')
      if (!canMount()) return
      if (id) ctx.fresh = discover(id)
      dispose = views[page](stage, ctx)
    }
    stage.removeAttribute('aria-busy')
    if (direction === 'restore') restore()
    else if (page === 'flight') stage.querySelector('.air-start')?.focus({ preventScroll: true })
    else if (direction !== 'first') stage.focus({ preventScroll: true })
    if (!still && direction === 'forward' && page !== 'demo') {
      const surface = stage.firstElementChild
      surface?.animate(
        [
          { opacity: 0.45, translate: '0 7px' },
          { opacity: 1, translate: 'none' },
        ],
        { duration: 260, easing: 'cubic-bezier(.2,.8,.25,1)' }
      )
    }
  } catch (err) {
    if (!canMount()) return
    console.error(err)
    stage.removeAttribute('aria-busy')
    stage.innerHTML = `<section class="offline"><h1>${t('This stop didn’t load', '这个地点暂时打不开')}</h1><p>${t('Check your connection and try again.', '请检查网络后重试。')}</p>
    <button class="action">${t('Try again', '重试')}</button>
    <a href="#map">${t('Campus map', '校园地图')}</a><a href="/exhibit/projects.html">${t('Project links', '项目链接')}</a></section>`
    stage.querySelector('button').onclick = () => render('first')
  }
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]')
  if (
    !link ||
    event.ctrlKey ||
    event.altKey ||
    event.shiftKey ||
    event.metaKey ||
    event.defaultPrevented ||
    event.button !== 0
  )
    return
  event.preventDefault()
  if (link.hash === '#stage') {
    stage.focus()
    return
  }
  const target = routeOf(link.hash)
  if (target.page === 'map' && entry.back?.page === 'map' && !guide.open) back()
  else go(target.page, target.id)
})

window.addEventListener('popstate', () => {
  visiting = false
  if (history.state?.sky !== 1) history.replaceState({ sky: 1 }, '')
  entry = history.state
  route = currentRoute()
  const url = new URL(location.href)
  if (url.searchParams.has('lang') && url.searchParams.get('lang') !== lang) {
    url.searchParams.set('lang', lang)
    history.replaceState(entry, '', url)
  }
  render('restore')
})

document.addEventListener('keydown', (e) => {
  if (
    e.defaultPrevented ||
    e.repeat ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.isComposing ||
    document.querySelector('dialog[open]')
  )
    return
  const key = e.key.toLowerCase()
  if (e.key !== 'Escape' && e.target.matches('input,textarea,select,[contenteditable=true]')) return
  if (key === 'escape' && route.page !== 'map') {
    e.preventDefault()
    back()
    return
  }
  if (route.page === 'demo' || !shortcuts.enabled) return
  if (key === '?') {
    code = ''
    instructions(context())
    return
  }
  if (route.page === 'map') {
    code = (code + key).slice(-3)
    if (code === 'sky') {
      code = ''
      toggleLights()
      return
    }
  }
  if (key === 'g') go('gallery')
  if (key === 'l') go('log')
})
function syncProgress() {
  const complete = book.found.size === projects.length
  const hadLights = book.unlocked.has('aurora')
  const changed = book.sync()
  const active = book.saved ? book.read('lights') === 'on' && book.unlocked.has('aurora') : lights
  const relight = lights !== active
  if (!changed && !relight) return
  lights = active
  if (route.page === 'map') {
    if (
      relight ||
      complete !== (book.found.size === projects.length) ||
      hadLights !== book.unlocked.has('aurora')
    ) {
      const focused = document.activeElement
      const control = focused.id
      renderBars(context())
      if (!focused.isConnected && control) document.getElementById(control)?.focus({ preventScroll: true })
    }
    if (relight) lightUp().catch(unavailable)
  }
  view.progress?.(context())
  counter(context())
}
window.addEventListener('storage', (e) => {
  if (e.key === null || e.key.startsWith(book.prefix)) syncProgress()
})
reduced.addEventListener('change', (e) => {
  if (e.matches && !still) setMotion(true, false)
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) syncProgress()
})
history.scrollRestoration = 'manual'
updateEntry({})
render('first')
console.info(
  '%c  ✦  SKY CAMPUS   /   SC-10  ',
  'background:#111738;color:#ffda78;font:bold 17px monospace;padding:8px 12px;border:2px solid #f4b46b;border-radius:5px'
)
console.info(
  '  /\\_/\\     Ground control to pilot…\n ( o.o )    Type S K Y on the map, outside the console.\n  > ^ <     回到地图页面，依次按下 S K Y。\n            Touchscreen? Try the radio in the flight log. 手机端试试飞行日志里的电台。'
)
