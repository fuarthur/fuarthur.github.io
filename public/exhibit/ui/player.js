import { hintBar } from './hints.js'
import { byId, destination } from './flight.js'
import { icon } from './icons.js'
import { setSpeaker } from './chrome.js'
import questions from '../data/questions.js'

function quietFrame(doc) {
  if (!doc?.head || doc.querySelector('link[data-quiet]')) return
  const link = doc.createElement('link')
  link.rel = 'stylesheet'
  doc.documentElement.dataset.campusStill = ''
  link.dataset.quiet = ''
  link.href = '/exhibit/styles/still.css'
  doc.head.append(link)
}

function bindFrame(frame, exit, still, local) {
  const doc = frame.contentDocument
  const main = doc?.querySelector('main')
  if (
    !main ||
    doc.location.pathname !== new URL(frame.src).pathname ||
    !doc.querySelector('script[type="module"]') ||
    (local && !main.hasAttribute('data-demo-ready'))
  )
    return null
  for (const link of doc.links) {
    if (link.origin !== location.origin || link.pathname !== doc.location.pathname) {
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    }
  }
  doc.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return
    const link = event.target.closest('a[href^="#"]:not([download]):not([target])')
    if (!link || !link.hash) return
    event.preventDefault()
    doc.location.replace(link.href)
  })
  if (still) quietFrame(doc)
  doc.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented || doc.querySelector('dialog[open]')) return
    e.preventDefault()
    exit()
  })
  return main
}

export function player(root, { route, lang, book, back, still, t, notify, view }) {
  const p = byId(route.id)
  const src = destination(p.id, lang)
  const q = questions[p.id]
  const local = q[lang]
  const title = t('Open in a new tab', '在新标签页打开')
  const demoLabel = p.local ? t('Interactive example', '互动实验') : t('Live demo', '在线演示')
  const done = () => book.earned.has(p.id)
  const challengeLabel = () => (done() ? t('Star earned', '已获金星') : t('Challenge', '引导与挑战'))
  root.innerHTML = `<section class="viewer ${p.local ? 'example' : ''}">
  <div class="viewer-bar">
   <button class="go-back textlink" aria-label="${t('Back', '返回')}" data-key="player-back">${icon('back')}<span>${t('Back', '返回')}</span></button>
   <h1>${p.name}</h1>
   <span class="demo-type">${demoLabel}</span>
   <button class="tool" id="sound"></button><button class="ask" aria-controls="question" aria-expanded="false"></button>
   <a class="launch-tab" href="${src}" target="_blank" rel="noopener noreferrer" title="${title}" aria-label="${title}">${icon('out')}<span>${t('New tab', '新标签页')}</span></a>
  </div>
  <section id="question" aria-labelledby="prompt" hidden>
   <div class="goal"><p>${local.guide}</p><div class="hints" hidden></div><h2 id="prompt">${local.question}</h2></div>
   <div class="responses">
    <div class="choices">${local.choices.map((choice, i) => `<button data-choice="${i}" class="mini-button">${choice}</button>`).join('')}</div>
    <p id="answer" role="status"></p>
   </div>
   <button class="dismiss" aria-label="${t('Close challenge', '收起挑战')}">${icon('close')}</button>
  </section>
  <div class="viewport"><div class="frame-state" role="status"><span>${t('Opening', '正在打开')} ${p.name}…</span>
    <a class="textlink" href="${src}" rel="noopener noreferrer" target="_blank">${title}${icon('out')}</a>
    <button hidden class="mini-button">${t('Retry', '重试')}</button>
  </div></div>
 </section>`
  setSpeaker(root.querySelector('#sound'), t)
  const toggle = root.querySelector('.ask'),
    panel = root.querySelector('#question'),
    response = panel.querySelector('#answer')
  const hints = hintBar(panel.querySelector('.hints'), p.id, lang, t)
  const refresh = () => {
    toggle.innerHTML = icon('badge') + challengeLabel()
    toggle.classList.toggle('earned', done())
    panel.querySelector('.choices').hidden = done()
    if (!done() && response.classList.contains('won')) {
      response.className = ''
      response.replaceChildren()
      panel.querySelectorAll('.try-again').forEach((el) => el.classList.remove('try-again'))
    }
    if (done()) {
      response.className = 'won'
      response.innerHTML = icon('badge') + ' <b>' + local.choices[q.answer] + '</b> ' + local.explain
    }
  }
  refresh()
  view.progress = refresh
  view.reduce = () => {
    still = true
    quietFrame(frame?.contentDocument)
  }
  function show(open) {
    panel.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    if (!open) {
      hints.clear()
      toggle.focus({ preventScroll: true })
    }
  }
  function exit() {
    if (!panel.hidden) show(false)
    else back()
  }
  root.querySelector('.go-back').onclick = back
  toggle.onclick = () => show(panel.hidden)
  panel.querySelector('.dismiss').onclick = () => show(false)
  panel.querySelector('.choices').onclick = (event) => {
    const picked = event.target.closest('[data-choice]')
    if (!picked || done()) return
    if (Number(picked.dataset.choice) === q.answer) {
      hints.clear()
      book.earn(p.id)
      refresh()
      toggle.focus({ preventScroll: true })
      if (!still) toggle.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 400 })
      const count = book.earned.size
      notify(
        count === 10
          ? t('Ten gold stars! Check the flight log.', '十颗金星！快去飞行日志看看。')
          : t('Gold star', '获得金星') + ' · ' + count + ' / 10',
        'badge'
      )
    } else {
      picked.classList.add('try-again')
      response.textContent = t(
        'Not quite. Check the result and try again.',
        '再看看演示里的结果，换个答案试试。'
      )
    }
    response.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }
  const container = root.querySelector('.viewport')
  const status = container.querySelector('.frame-state')
  const retry = status.querySelector('button')
  let timeout, frame, observer
  function stopWaiting() {
    clearTimeout(timeout)
    observer?.disconnect()
  }
  function failed() {
    frame.inert = true
    status.hidden = false
    status.querySelector('span').textContent = t('Having trouble loading this demo?', '演示没有加载出来？')
    retry.hidden = false
  }
  function opening() {
    stopWaiting()
    timeout = setTimeout(failed, 12000)
    retry.hidden = true
    status.hidden = false
    status.querySelector('span').textContent = t('Opening', '正在打开') + ' ' + p.name + '…'
  }
  function load() {
    opening()
    frame?.remove()
    const child = document.createElement('iframe')
    frame = child
    child.inert = true
    child.title = p.name + ' · ' + demoLabel
    child.referrerPolicy = 'no-referrer'
    child.src = src
    child.addEventListener('load', () => {
      if (!child.isConnected || child !== frame) return
      if (!child.inert) {
        child.inert = true
        opening()
      }
      observer?.disconnect()
      const main = bindFrame(child, exit, still, p.local)
      if (!main) {
        stopWaiting()
        return failed()
      }
      const ready = () => {
        if (!main.hasAttribute('data-demo-ready')) return false
        stopWaiting()
        child.inert = false
        status.hidden = true
        hints.start(main.ownerDocument)
        return true
      }
      if (ready()) return
      observer = new MutationObserver(ready)
      observer.observe(main, { attributeFilter: ['data-demo-ready'] })
    })
    container.append(child)
  }
  retry.onclick = load
  load()
  const key = (e) => {
    if (e.key === 'Escape' && !e.isComposing && !panel.hidden) {
      e.preventDefault()
      show(false)
    }
  }
  document.addEventListener('keydown', key, true)
  return () => {
    stopWaiting()
    frame.remove()
    document.removeEventListener('keydown', key, true)
  }
}
