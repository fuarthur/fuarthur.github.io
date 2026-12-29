const slots = [
  { x: 50, y: 50, size: 34, tilt: -23, tint: '#5addff', rings: true },
  { x: 17, y: 21, size: 11, tilt: -17, tint: '#ffa06c' },
  { x: 77, y: 15, size: 9, tilt: 26, tint: '#e6aae6', rings: true },
  { x: 92, y: 43, size: 11, tilt: 16, tint: '#76e8c7' },
  { x: 57, y: 90, size: 7, tilt: -28, tint: '#abddff' },
  { x: 18, y: 78, size: 12, tilt: -21, tint: '#ffb86c' },
  { x: 45, y: 9, size: 7, tilt: 12, tint: '#c1df8f' },
  { x: 81, y: 73, size: 10, tilt: -8, tint: '#ed7c94' },
  { x: 8, y: 50, size: 8, tilt: -32, tint: '#7bddee' },
  { x: 36, y: 91, size: 6, tilt: 24, tint: '#ffb429' },
]

const copy = {
  en: {
    heading: 'Night observatory',
    hint: 'Choose a planet to discover a project. Each visit leaves a little flag.',
    launch: 'Find a new planet',
    again: 'Fly again',
    back: 'All planets',
    play: 'Play demo',
    details: 'Project details',
    next: 'Next planet',
    previous: 'Previous planet',
    visited: 'visited',
    fresh: 'unexplored',
  },
  zh: {
    heading: '夜间天文台',
    hint: '点一颗星球，探索一个项目。去过的星球会插上一面小旗。',
    launch: '飞往新星球',
    again: '再次启航',
    back: '全部星球',
    play: '体验演示',
    details: '项目详情',
    next: '下一颗星球',
    previous: '上一颗星球',
    visited: '已探索',
    fresh: '尚未探索',
  },
}

const marks = {
  launch:
    '<path d="M8 12l-5-1 4-4 4 .4M13 17l1 5 4-4-.4-4M6 13Q12 1 22 2Q22 13 12 18Z M5 16l-3 6 6-3"/><circle cx="15.5" cy="8.5" r="2.2"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/>',
  previous: '<path d="m15 5-7 7 7 7"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="m10 5-7 7 7 7M3 12h18"/>',
  flag: '<path d="M6 21V3" stroke-width="2"/><path fill="currentColor" d="M6 3L20 8L6 13Z"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 0Q13 11 23 12Q13 13 12 24Q11 13 1 12Q11 11 12 0Z"/>',
}

function icon(kind) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24">${marks[kind]}</svg>`
}

function orbits() {
  const tilt = (-23 * Math.PI) / 180
  const rings = slots.slice(1).map(({ x, y }, i) => {
    const dx = (x - 50) * 10
    const dy = (y - 50) * 8.6
    const ratio = [0.52, 0.4, 0.55, 0.58, 0.49, 0.65, 0.67, 0.59, 0.5][i]
    const rx = Math.hypot(
      dx * Math.cos(tilt) + dy * Math.sin(tilt),
      (dy * Math.cos(tilt) - dx * Math.sin(tilt)) / ratio
    )
    const ry = rx * ratio
    const ticks = Array.from({ length: 12 }, (_, j) => {
      const angle = ((j + i * 0.34) * Math.PI) / 6
      return `<circle cx="${(rx * Math.cos(angle)).toFixed(1)}" cy="${(ry * Math.sin(angle)).toFixed(1)}" r="${j % 3 ? 1.1 : 2}"/>`
    }).join('')
    return `<ellipse rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>${ticks}`
  })
  return `<svg class="orb-tracks" viewBox="0 0 1000 860" aria-hidden="true">
    <g transform="translate(500 430) rotate(-23)">${rings.join('')}</g>
  </svg>`
}

function starlight() {
  const trails = []
  const dots = []
  for (let i = 0; i < 100; i++) {
    const angle = i * 2.39996
    const radius = 180 + ((i * 173) % 507)
    const x = Math.round(Math.cos(angle) * radius)
    const y = Math.round(Math.sin(angle) * radius)
    const scale = 0.74 + 0.17 * Math.cos(i)
    trails.push(`<path d="M${Math.round(x * scale)} ${Math.round(y * scale)}L${x} ${y}"/>`)
    if (i % 4 === 0) {
      dots.push(`<path transform="translate(${x} ${y})" d="M-4 0Q0 0 0 -8Q0 0 4 0Q0 0 0 8Q0 0 -4 0Z"/>`)
    }
  }
  return `<svg class="orb-light" viewBox="-500 -430 1000 860" aria-hidden="true">
    <g class="orb-specks">${dots.join('')}</g>
    <g class="orb-trails">${trails.join('')}</g>
  </svg>`
}

function planet(index, project, words, visited) {
  const { x, y, size, tilt, tint, rings } = slots[index]
  const target = document.createElement('button')
  target.type = 'button'
  target.className = rings ? 'orb-world orb-ringed' : 'orb-world'
  target.innerHTML = `
    <span class="orb-disc">
      <img alt="" draggable="false">
      <span class="orb-marker">${icon('flag')}</span>
    </span>
    <span class="orb-label"></span>`
  const label = target.querySelector('.orb-label')
  label.textContent = project.name
  if (x < 25) label.style.left = '0'
  if (x > 75) label.style.right = '0'
  if (y > 70) label.classList.add('orb-above')
  const art = target.querySelector('img')
  art.src = new URL(`./art/${index}.webp`, import.meta.url).href
  art.style.width = rings ? '230%' : '160%'
  target.style.setProperty('--orb-x', x + '%')
  target.style.setProperty('--orb-y', y + '%')
  target.style.setProperty('--orb-basis', size + 'cqw')
  target.style.setProperty('--orb-tilt', tilt + 'deg')
  target.style.setProperty('--orb-tint', tint)
  target.classList.toggle('orb-seen', visited)
  target.setAttribute('aria-label', `${project.name}, ${visited ? words.visited : words.fresh}`)
  return target
}

export function mount(root, { lang, still, projects, found, chosen, onDiscover, onPlay, onOpen, view = {} }) {
  const words = copy[lang]
  const visited = new Set(found)
  let current = projects.findIndex((project) => project.id === chosen)
  if (current >= 0) visited.add(chosen)
  const events = new AbortController()
  const { signal } = events
  const room = document.createElement('section')
  room.className = 'orb-room'
  room.lang = lang === 'zh' ? 'zh-CN' : 'en'
  room.classList.toggle('orb-still', still)
  room.innerHTML = `
    <div class="orb-view">
      <div class="orb-sky"></div>
      <div class="orb-copy">
        <div class="orb-info">
          <button class="orb-back" type="button">${icon('back')}${words.back}</button>
          <h1></h1>
          <p class="orb-hook"></p>
          <p class="orb-story"></p>
          <p class="orb-tech"></p>
        </div>
        <div class="orb-actions">
          <button type="button" class="orb-go">
            ${icon('launch')}${icon('play')}<span></span>
          </button>
          <button type="button" class="orb-details">${words.details}${icon('next')}</button>
        </div>
      </div>
      <div class="orb-stage">
        <div class="orb-field">
          ${orbits()}
          ${starlight()}
          <div class="orb-sun">${icon('star')}</div>
          <div class="orb-targets"></div>
        </div>
      </div>
      <div class="orb-switch">
        <button type="button" aria-label="${words.previous}">${icon('previous')}</button>
        <span aria-hidden="true">${words.next}</span>
        <button type="button" aria-label="${words.next}">${icon('next')}</button>
      </div>
      <p class="orb-status" role="status"></p>
    </div>`

  const get = (selector) => room.querySelector(selector)
  const back = get('.orb-back')
  const title = get('h1')
  const hook = get('.orb-hook')
  const story = get('.orb-story')
  const tech = get('.orb-tech')
  const primary = get('.orb-go')
  const details = get('.orb-details')
  const chart = get('.orb-targets')
  const controls = get('.orb-switch')
  const status = get('.orb-status')
  const field = get('.orb-field')
  const trails = get('.orb-trails')
  const motion = !still && !matchMedia('(prefers-reduced-motion: reduce)').matches
  let flight

  const targets = projects.map((project, index) => {
    const button = planet(index, project, words, visited.has(project.id))
    button.addEventListener('click', () => select(index), { signal })
    chart.append(button)
    return button
  })

  function render() {
    const project = projects[current]
    room.classList.toggle('orb-near', !!project)
    room.classList.toggle('orb-long', !!project && project.name.length > 15)
    chart.inert = !!project
    back.hidden = details.hidden = hook.hidden = tech.hidden = controls.hidden = !project
    title.textContent = project?.name ?? words.heading
    hook.textContent = project?.[lang].hook ?? ''
    story.textContent = project?.[lang].summary ?? words.hint
    tech.textContent = project?.tech.join('   /   ') ?? ''
    const complete = projects.every((p) => visited.has(p.id))
    get('.orb-go span').textContent = project ? words.play : complete ? words.again : words.launch
    targets.forEach((target, index) => target.classList.toggle('orb-selected', index === current))
  }

  function select(index, moveFocus = true) {
    if (index === current) return
    room.classList.add('orb-travelled')
    const prior = current
    current = index
    const project = projects[index]
    if (project) {
      visited.add(project.id)
      targets[index].classList.add('orb-seen')
      targets[index].setAttribute('aria-label', `${project.name}, ${words.visited}`)
    }
    render()
    if (motion) {
      flight?.cancel()
      flight = trails.animate(
        [
          { transform: 'scale(.6)', opacity: 0 },
          { opacity: 0.62, offset: 0.46 },
          { transform: 'scale(1.56)', opacity: 0 },
        ],
        { duration: 775, easing: 'ease-in-out' }
      )
    }
    status.textContent = project ? `${project.name}. ${project[lang].hook}` : words.heading
    if (moveFocus) {
      const destination = project ? primary : targets[prior]
      destination.focus({ preventScroll: true })
    }
    onDiscover(project?.id ?? null)
  }

  function step(delta) {
    const origin = current < 0 && delta < 0 ? 0 : current
    select((origin + delta + projects.length) % projects.length, current < 0)
  }

  back.addEventListener('click', () => select(-1), { signal })
  details.addEventListener('click', () => onOpen(projects[current].id), { signal })
  primary.addEventListener(
    'click',
    () => {
      if (current >= 0) onPlay(projects[current].id)
      else
        select(
          Math.max(
            0,
            projects.findIndex((p) => !visited.has(p.id))
          )
        )
    },
    { signal }
  )
  controls.firstElementChild.addEventListener('click', () => step(-1), { signal })
  controls.lastElementChild.addEventListener('click', () => step(1), { signal })
  room.addEventListener(
    'keydown',
    (event) => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.isComposing || event.defaultPrevented)
        return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault()
        step(event.key === 'ArrowRight' ? 1 : -1)
      }
    },
    { signal }
  )

  if (motion) {
    room.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return
        const bounds = room.getBoundingClientRect()
        const x = (0.5 - (e.clientX - bounds.left) / bounds.width) * 15
        const y = (0.5 - (e.clientY - bounds.top) / bounds.height) * 13
        field.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      },
      { signal }
    )
    room.addEventListener(
      'pointerleave',
      () => {
        field.style.translate = ''
      },
      { signal }
    )
  }

  view.progress = ({ book }) => {
    visited.clear()
    targets.forEach((target, index) => {
      const p = projects[index]
      const seen = book.found.has(p.id)
      if (seen) visited.add(p.id)
      target.classList.toggle('orb-seen', seen)
      target.setAttribute('aria-label', p.name + ', ' + (seen ? words.visited : words.fresh))
    })
    render()
  }
  render()
  root.append(room)
  return () => {
    flight?.cancel()
    events.abort()
    room.remove()
  }
}
