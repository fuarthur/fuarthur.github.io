import { projects } from './flight.js'
import { icon } from './icons.js'

const topBar = document.getElementById('top')
const bottom = document.getElementById('bottom')
const help = document.getElementById('help')
const notice = document.getElementById('notice')
const music = document.getElementById('score')
let timer
let sound = false

export function notify(message, kind = 'star') {
  clearTimeout(timer)
  notice.replaceChildren()
  if (!message) return
  notice.innerHTML = icon(kind)
  notice.append(document.createTextNode(message))
  if (!document.body.hasAttribute('data-still')) {
    notice.getAnimations().forEach((a) => a.cancel())
    notice.animate(
      [
        { opacity: 0, translate: '0 10px' },
        { opacity: 1, translate: '0 -3px', offset: 0.75 },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 310 }
    )
  }
  timer = setTimeout(() => notice.replaceChildren(), 2900)
}

export function counter({ book, t }) {
  const log = document.querySelector('#passport')
  if (!log) return
  const total = projects.length
  const label = t('Flight log', '飞行日志')
  const count = book.found.size + ' / ' + total
  log.querySelector('[data-counter]').innerHTML =
    `<b>${book.found.size}</b> / ${total} <span class="counter-label">${t('discovered', '已发现')}</span>`
  log.title = label
  log.setAttribute('aria-label', label + ' · ' + count + ' ' + t('discovered', '已发现'))
}

export function renderBars(context) {
  const {
    route: { page },
    t,
    lang,
    book,
    still,
    lights,
    setMotion,
    setLanguage,
  } = context
  const link = (id, name, symbol) =>
    `<a class="top-link ${id}-link" href="#${id}" ${page === id ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${name}</span></a>`
  const log = `<a href="#log" class="log-link" id="passport"><img src="/exhibit/pilot/avatar.svg" width="52" height="47" alt=""><span data-counter></span></a>`
  const origin = context.entry.back?.page
  const previous = {
    log: t('Flight log', '飞行日志'),
    map: t('Map', '地图'),
    gallery: t('Gallery', '画廊'),
    arcade: t('Arcade', '游戏厅'),
    orbit: t('Observatory', '天文台'),
  }
  const index =
    page === 'project' && previous[origin]
      ? `<button type="button" id="back-to" class="top-link map-link">${icon('back')}${previous[origin]}</button>`
      : page === 'map'
        ? log
        : link('map', t('Map', '地图'), 'back')
  const gallery = link('gallery', t('All projects', '全部项目'), 'gallery')
  topBar.innerHTML = `${index}<nav class="top-nav" aria-label="${t('Main', '主导航')}">
    ${gallery}
    <button type="button" class="top-link lang" id="lang" title="${t('切换至中文', 'Switch to English')}" lang="${t('zh-CN', 'en')}" aria-label="${t('中文', 'EN · English')}">${t('中文', 'EN')}</button>
    </nav>`
  if (topBar.querySelector('#back-to')) topBar.querySelector('#back-to').onclick = context.back
  document.querySelector('#lang').onclick = () => setLanguage(lang === 'en' ? 'zh' : 'en')
  if (page === 'demo') {
    bottom.replaceChildren()
    return
  }
  const iconButton = (id, title, glyph, active) =>
    `<button class="tool" id="${id}" title="${title}" aria-label="${title}" ${active == null ? '' : 'aria-pressed="' + active + '"'}>${icon(glyph)}</button>`
  const full = book.found.size === projects.length
  const message = full
    ? t('All projects found!', '项目已全部集齐！')
    : t('Pick a star to find a project', '点亮星星，发现项目')
  let footer = log
  if (page === 'map') footer = `<button class="tip" data-help>${icon('star')}${message}</button>`
  if (page === 'log')
    footer = `<div class="foot-links"><a href="#map">${icon('star')}${t('Return to map', '回到地图')}</a></div>`
  bottom.innerHTML = `${footer}<div class="tools">
    ${page === 'map' && book.unlocked.has('aurora') ? iconButton('lights', lights ? t('Turn off aurora', '收起极光') : t('Light up the sky', '点亮极光'), 'moon', lights) : ''}
    ${iconButton('sound', '', sound ? 'sound' : 'mute', sound)}
    ${page === 'flight' ? '' : iconButton('motion', still ? t('Play animation', '播放动画') : t('Pause animation', '暂停动画'), still ? 'play' : 'pause', still)}
    ${iconButton('guide', t('How to explore', '探索指南'), 'help')}
  </div>`
  counter(context)
  const motion = bottom.querySelector('#motion')
  if (motion) motion.onclick = () => setMotion(!still)
  const light = bottom.querySelector('#lights')
  if (light) light.onclick = context.toggleLights
  bottom.querySelector('#guide').onclick = () => instructions(context)
  const tip = bottom.querySelector('[data-help]')
  if (tip) tip.onclick = () => (full ? context.go('log') : instructions(context))
  setSpeaker(bottom.querySelector('#sound'), t)
}

function musicFailure() {
  if (!sound) return
  sound = false
  music.pause()
  const t = (en, zh) => (document.documentElement.lang === 'en' ? en : zh)
  const current = document.getElementById('sound')
  if (current) setSpeaker(current, t)
  notify(t('Music is unavailable.', '音乐暂时无法播放。'))
}

function playMusic() {
  if (music.error) music.load()
  music.volume = 0.56
  music.play().catch((error) => {
    if (error.name !== 'AbortError') musicFailure()
  })
}

export function setSpeaker(speaker, t) {
  function label() {
    const title = sound ? t('Mute music', '关闭音乐') : t('Play music', '播放音乐')
    speaker.title = title
    speaker.setAttribute('aria-label', title)
    speaker.setAttribute('aria-pressed', sound)
    speaker.innerHTML = icon(sound ? 'sound' : 'mute')
    speaker.classList.toggle('has-track', sound)
  }
  label()
  speaker.onclick = () => {
    sound = !sound
    label()
    if (sound) playMusic()
    else music.pause()
  }
}

music.addEventListener('error', musicFailure)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.pause()
  else if (sound) playMusic()
})

export function instructions({ t, book, shortcuts }) {
  if (help.open) {
    help.close()
    return
  }
  document.querySelector('.airmail[data-phase="flying"] .air-pause:not([hidden])')?.click()
  const devices = [
    ['G', t('All projects', '全部项目')],
    ['L', t('Flight log', '飞行日志')],
    ['Esc', t('Back', '返回')],
    ['?', t('This guide', '探索指南')],
  ]
  help.innerHTML = `<div class="help-top">
    <h2 id="guide-title">${t('How to explore', '探索指南')}</h2>
    <button autofocus class="tool" type="button" aria-label="${t('Close', '关闭')}">${icon('close')}</button></div>
    <p>${t('Pick a star on the island. Each place holds a few projects. Return to the same star to uncover the next one.', '点岛上的星星，每个地点都藏着几个项目。回到同一颗星，就能找到下一件作品。')}</p>
    <p>${t('Open a project to collect its postcard. Try the demo and solve its optional challenge for a gold star.', '打开项目即可收集明信片。试玩演示，在「挑战」里答对一道题，还能赢得金星。')}</p>
    <p>${t('Other things in the sky respond to a tap. The pilot keeps clues in the flight log.', '天空中还有些东西可以点。飞行员把线索留在了飞行日志里。')}</p>
    <div class="keys">${devices.map(([key, label]) => `<div class="help-key">${label}<kbd>${key}</kbd></div>`).join('')}</div>
    <label class="keyboard-choice"><input type="checkbox" id="shortcuts" ${shortcuts.enabled ? 'checked' : ''}>${t('Enable single-key shortcuts', '启用单键快捷键')}</label>
    <nav class="help-nav"><a class="action" href="#log">${t('Flight log', '飞行日志')}</a><a href="#map">${t('Return to map', '回到地图')}</a></nav>
    <small>${t('The gallery stores your progress in this browser. No account needed.', '作品集只在当前浏览器记录进度，无需登录。')}</small>`
  help.setAttribute('aria-labelledby', 'guide-title')
  help.querySelector('button').onclick = () => help.close()
  help.querySelector('#shortcuts').onchange = (event) => {
    shortcuts.enabled = event.target.checked
    book.write('shortcuts', shortcuts.enabled ? 'on' : 'off')
  }
  help.showModal()
}

help.addEventListener('click', (event) => {
  if (event.target !== help) return
  const r = help.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    help.close()
})
