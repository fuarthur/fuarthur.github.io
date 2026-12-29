import { cabinet, slots } from './cabinet.js'
import { lettering } from './lettering.js'
import { claw } from './claw.js'

const labels = {
  en: {
    title: 'Prize grab',
    instruction: 'Every toy hides a project. Pick one to try its demo.',
    random: 'Surprise me',
    catching: 'Grabbing…',
    play: 'Play demo',
    details: 'Project details',
    reset: 'Pick another toy',
    previous: 'Previous toy',
    next: 'Next toy',
    go: 'Grab selected toy',
    caught: 'You caught',
    grab: 'Grab',
    seen: 'discovered',
    fresh: 'new',
    toy: {
      cloud: 'Cloud',
      bunny: 'Bunny',
      frog: 'Frog',
      ghost: 'Ghost',
      duck: 'Duck',
      bear: 'Bear',
      strawberry: 'Strawberry',
      squid: 'Squid',
      cat: 'Cat',
      sprout: 'Sprout',
    },
  },
  zh: {
    title: '抓项目',
    instruction: '每个玩偶都藏着一个项目。挑一个，试试看。',
    random: '帮我挑一个',
    catching: '抓取中…',
    play: '体验演示',
    details: '项目详情',
    reset: '再选一个',
    previous: '上一个玩偶',
    next: '下一个玩偶',
    go: '抓取选中的玩偶',
    caught: '抓到了',
    grab: '抓取',
    seen: '已发现',
    fresh: '未发现',
    toy: {
      cloud: '云朵',
      bunny: '兔子',
      frog: '青蛙',
      ghost: '幽灵',
      duck: '小鸭',
      bear: '小熊',
      strawberry: '草莓',
      squid: '鱿鱼',
      cat: '小猫',
      sprout: '嫩芽',
    },
  },
}

const clawIcon = `<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
  <path d="M16 2V8M12 15 5 20 8 28 11 26M20 15 27 20 24 28 21 26M16 17V24"/>
  <rect x="10" y="8" width="12" height="8" rx="3"/>
</svg>`

function room(zh, words) {
  const toyButtons = slots
    .map(
      ({ x, y, id }) => `
    <button type="button" class="arc-pick" data-pick="${id}" style="left:${(x * 100) / 620}%;top:${(y * 100) / 740}%"></button>`
    )
    .join('')
  return `<div class="arc-room" lang="${zh ? 'zh-CN' : 'en'}">
    <div class="arc-scene">
      <div class="arc-copy">
        <div class="arc-intro">
          <h1><span class="arc-sr">${words.title}</span>${lettering(zh)}</h1>
          <p>${words.instruction}</p>
          <button class="arc-key arc-grab" type="button">${clawIcon}<span>${words.random}</span></button>
        </div>
        <div class="arc-result" hidden>
          <button type="button" class="arc-reset">
            <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none"><path d="M20 12H4M10 5L3 12L10 19"/></svg>
            ${words.reset}
          </button>
          <h1 lang="en"></h1>
          <p class="arc-hook"></p>
          <p class="arc-summary"></p>
          <div class="arc-actions">
            <button type="button" class="arc-key arc-play">
              <svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" fill="currentColor"><path d="M6 4L20 12L6 20Z"/></svg>
              ${words.play}
            </button>
            <button type="button" class="arc-details">${words.details}</button>
          </div>
        </div>
        <div class="arc-sr" role="status"></div>
      </div>
      <div class="arc-machine" role="group" aria-label="${words.title}">
        ${cabinet(zh)}
        <div class="arc-pile">${toyButtons}</div>
        <button type="button" class="arc-return" aria-label="${words.reset}" hidden></button>
        <button type="button" class="arc-prev" aria-label="${words.previous}"></button>
        <button type="button" class="arc-next" aria-label="${words.next}"></button>
        <button type="button" class="arc-go"></button>
      </div>
    </div>
  </div>`
}

export function mount(root, { lang, still, projects, found, chosen, onDiscover, onPlay, onOpen, view = {} }) {
  const words = labels[lang]
  const catalog = new Map(projects.map((p) => [p.id, p]))
  const seen = new Set(found)
  const events = new AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const query = (selector) => root.querySelector('.arc-' + selector)
  const quiet = still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const initial = slots.findIndex((slot) => slot.id === chosen)
  const first = slots.findIndex((slot) => slot.kind === 'cat')

  root.innerHTML = room(lang === 'zh', words)
  const arcade = query('room')
  const art = query('art')
  const machine = query('machine')
  const arm = claw(art, quiet)
  const status = arcade.querySelector('[role="status"]')
  const pickers = Array.from(machine.querySelectorAll('[data-pick]'))
  const grab = query('grab')
  const go = query('go')
  const play = query('play')
  let index = initial === -1 ? first : initial
  let phase = initial === -1 ? 'ready' : 'caught'
  arcade.classList.toggle('arc-still', quiet)
  arcade.classList.toggle('arc-restored', initial !== -1)

  function label(i) {
    const { id, kind } = slots[i]
    return `${words.toy[kind]}, ${catalog.get(id).name}, ${seen.has(id) ? words.seen : words.fresh}`
  }

  function mark() {
    pickers.forEach((button, i) => {
      const slot = art.querySelector(`[data-slot="${slots[i].id}"]`)
      slot.classList.toggle('arc-seen', seen.has(slots[i].id))
      button.setAttribute('aria-label', `${words.grab} ${label(i)}`)
    })
  }

  function update() {
    const caught = phase === 'caught'
    const busy = phase === 'grabbing'
    arcade.dataset.phase = phase
    query('intro').hidden = caught
    query('result').hidden = !caught
    query('pile').hidden = caught
    query('return').hidden = !caught
    grab.querySelector('span').textContent = busy ? words.catching : words.random
    for (const button of arcade.querySelectorAll('button')) {
      button.setAttribute('aria-disabled', String(busy))
    }
    machine.setAttribute('aria-busy', String(busy))
    go.setAttribute('aria-label', caught ? words.random : `${words.go}, ${label(index)}`)
    if (caught) {
      const project = catalog.get(slots[index].id)
      query('result h1').textContent = project.name
      query('hook').textContent = project[lang].hook
      query('summary').textContent = project[lang].summary
    }
  }

  function select(i, instant = false) {
    if (phase !== 'ready') return
    index = i
    arm.aim(slots[i], instant)
    go.setAttribute('aria-label', `${words.go}, ${label(i)}`)
  }

  function reset(i, focusButton) {
    if (phase === 'grabbing') return
    const wasCaught = phase === 'caught'
    phase = 'ready'
    arm.clear()
    select(i)
    status.textContent = label(i)
    update()
    if (focusButton) pickers[i].focus({ preventScroll: true })
    if (wasCaught) onDiscover(null)
  }

  function take(i) {
    if (phase === 'grabbing') return
    const slot = slots[i]
    index = i
    phase = 'grabbing'
    arcade.classList.remove('arc-restored')
    update()
    arm.lift(slot, () => {
      phase = 'caught'
      seen.add(slot.id)
      mark()
      update()
      status.textContent = `${words.caught} ${catalog.get(slot.id).name}`
      if (arcade.contains(document.activeElement) || document.activeElement === document.body) {
        root.scrollTop = 0
        play.focus({ preventScroll: true })
      }
      onDiscover(slot.id)
    })
  }

  function surprise() {
    const unseen = slots.filter((slot) => !seen.has(slot.id))
    const choices = unseen.length ? unseen : slots.filter((_, i) => i !== index)
    take(slots.indexOf(choices[Math.floor(Math.random() * choices.length)]))
  }

  function step(offset, focusButton = false) {
    reset((index + offset + slots.length) % slots.length, focusButton)
  }

  pickers.forEach((button, i) => {
    listen(button, 'pointerenter', (event) => {
      if (event.pointerType === 'mouse') select(i)
    })
    listen(button, 'focus', () => select(i))
    listen(button, 'click', () => take(i))
  })
  listen(machine, 'keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      step(event.key === 'ArrowRight' ? 1 : -1, true)
    }
  })
  listen(query('prev'), 'click', () => step(-1))
  listen(query('next'), 'click', () => step(1))
  listen(go, 'click', () => (phase === 'caught' ? surprise() : take(index)))
  listen(grab, 'click', surprise)
  listen(query('reset'), 'click', () => step(1, true))
  listen(query('return'), 'click', () => step(1, true))
  listen(play, 'click', () => onPlay(slots[index].id))
  listen(query('details'), 'click', () => onOpen(slots[index].id))

  if (initial === -1) select(first, true)
  else {
    arm.lift(slots[index])
    seen.add(chosen)
  }
  view.progress = ({ book }) => {
    seen.clear()
    book.found.forEach((id) => seen.add(id))
    mark()
    update()
  }
  mark()
  update()
  return () => {
    events.abort()
    arm.clear()
    arcade.remove()
  }
}
