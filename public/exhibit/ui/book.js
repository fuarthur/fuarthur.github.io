import { matchesProject } from './filter.js'
import { projects, artFor, byId, nextProject } from './flight.js'
import { icon } from './icons.js'

function indicator(p, { book, t }) {
  const earned = book.earned.has(p.id)
  const state = earned ? t('Star earned', '已获金星') : t('Discovered', '已发现')
  return book.found.has(p.id)
    ? `<span class="arrival ${earned ? 'earned' : ''}" title="${state}">${icon(earned ? 'badge' : 'check')}<span class="sr">${state}</span></span>`
    : ''
}
function card(p, ctx) {
  const { t, lang } = ctx
  return `<article class="print" data-project="${p.id}">
   <a href="#project/${p.id}" class="cover" data-key="card-${p.id}">
    <div class="print-art">
     <img alt="" width="600" height="400" src="/exhibit/art/thumb/${p.id}.webp" loading="lazy">
     ${indicator(p, ctx)}
    </div>
    <div class="print-copy"><h2>${p.name}</h2>
      <span class="tools-used">${p.tech.slice(0, 2).join(' · ')}</span>
      <span class="print-hook">${p[lang].hook}</span>
    </div>
    <div class="print-scope">${p[lang].summary}</div>
   </a>
   <div class="print-controls">
    <a href="#demo/${p.id}" class="play-print" aria-label="${t('Play demo', '试玩')} · ${p.name}" data-key="play-${p.id}">
      ${icon('play')}<span>${t('Play demo', '试玩')}</span>
    </a>
   </div>
 </article>`
}

export function gallery(root, ctx) {
  const { lang, t, book, entry, view } = ctx
  let list = book.read('view') === 'list'
  root.innerHTML = `<section class="album page">
   <div class="album-heading">
    <h1>${t('Project gallery', '项目画廊')}</h1>
    <div class="album-actions">
      <label class="lookup">${icon('search')}<input type="search" maxlength="80" id="finder" data-key="search" autocomplete="off" spellcheck="false" placeholder="${t('Project or tool', '搜索项目或技术')}" aria-label="${t('Search projects or tools', '搜索项目或技术')}"></label>
      <button class="mini-button" id="layout"></button>
    </div>
   </div>
   <div class="prints">${projects.map((p) => card(p, ctx)).join('')}</div>
   <p class="no-results" hidden>${t('No match. Try a tool like Rust or Python.', '没有找到。试试 Rust 或 Python。')} <button>${t('Clear search', '清空搜索')}</button></p>
   <p class="sr" id="matches" role="status"></p>
   <p class="credits">${t('Six standalone demos were built with AI assistance. The other four let you try a single feature of a larger project.', '六个独立演示在 AI 辅助下开发。其余四个互动实验可以体验原项目的核心功能。')}</p>
  </section>`
  const album = root.querySelector('.album')
  const button = album.querySelector('#layout')
  const input = album.querySelector('#finder')
  const items = Array.from(album.querySelectorAll('.print'))
  const empty = album.querySelector('.no-results')
  function filter() {
    let count = 0
    items.forEach((item, i) => {
      item.hidden = !matchesProject(projects[i], input.value)
      if (!item.hidden) count++
    })
    empty.hidden = count !== 0
    album.querySelector('#matches').textContent = t(count + ' matching projects', '找到 ' + count + ' 个项目')
  }
  function layout() {
    album.classList.toggle('is-list', list)
    const label = list ? t('Gallery', '画廊') : t('List', '列表')
    button.innerHTML = icon(list ? 'gallery' : 'list') + '<span>' + label + '</span>'
    button.title = label
    button.setAttribute('aria-label', t('Switch to ', '切换到') + label)
  }
  button.onclick = () => {
    list = !list
    book.write('view', list ? 'list' : 'grid')
    layout()
  }
  input.value = typeof entry.query === 'string' ? entry.query : ''
  const clear = () => {
    input.value = ''
    input.oninput()
    input.focus()
  }
  input.oninput = () => {
    entry.query = input.value
    filter()
  }
  input.onkeydown = (e) => {
    if (e.key === 'Escape' && input.value && !e.isComposing) {
      e.preventDefault()
      clear()
    }
  }
  empty.querySelector('button').onclick = clear
  view.progress = () => {
    items.forEach((item, i) => {
      const holder = item.querySelector('.print-art')
      holder.querySelector('.arrival')?.remove()
      holder.insertAdjacentHTML('beforeend', indicator(projects[i], ctx))
    })
  }
  layout()
  filter()
}

export function project(root, ctx) {
  const { lang, t, book, route, go, fresh } = ctx
  const p = byId(route.id),
    copy = p[lang]
  const index = projects.indexOf(p)
  const label = t('Play demo', '体验演示')
  const opening = lang === 'zh' && !p.local ? ' · 英文界面，中文引导' : ''
  const type = p.local ? t('Interactive example', '互动实验') : t('AI-assisted project', 'AI 辅助开发')
  const earned = book.earned.has(p.id)
  const complete = book.found.size === projects.length
  const stampText = earned
    ? t('Star earned', '金星已到手')
    : fresh
      ? t('Just found', '新发现')
      : t('Collected', '已收集')
  const primary = complete ? t('Next project', '下一个项目') : t('Discover next', '继续探索')
  root.innerHTML = `<article class="dispatch page ${fresh ? 'is-new' : ''}">
   <div class="story">
    <div class="story-copy">
     <div class="place">${icon('map')} ${p.stop[lang]} <span>${p.stop.ids.filter((i) => book.found.has(i)).length} / ${p.stop.ids.length}</span></div>
     <h1 class="${p.name.length > 15 ? 'long-title' : ''}">${p.name}</h1>
     <p class="stack">${p.tech.join(' &nbsp;·&nbsp; ')}</p>
     <h2>${copy.hook}</h2>
     <p>${copy.summary}</p>
     <p>${copy.proof}</p>
     <div class="case-actions">
      <a class="action" href="#demo/${p.id}" data-key="launch">${icon('play')}${label}</a>
     </div>
    </div>
    <figure class="keepsake">
     <a href="#demo/${p.id}" data-key="postcard" aria-label="${label} · ${p.name} · ${stampText}">
      <div class="keepsake-art" style="background-image:url('/exhibit/art/thumb/${p.id}.webp')">
       <img src="${artFor(p.id)}" alt="" width="1536" height="1024" fetchpriority="high">
       <span class="art-play">${icon('play')}</span>
      </div>
      <div class="postmark">${icon(earned ? 'badge' : 'star')}${stampText}</div>
     </a>
     <figcaption><span class="nudge">${t('Try this', '试一试')}</span>${copy.try}</figcaption>
    </figure>
    <p class="scope"><b>${type}${opening}</b> <span>${copy.limit}</span></p>
   </div>
   <nav class="passage" aria-label="${t('More projects', '更多项目')}">
    <div class="pager">
      <button id="prev" aria-label="${t('Previous project', '上一个项目')}" class="mini-button">${icon('back')}</button>
      <span class="pips">${projects.map((x) => `<span class="pip ${book.found.has(x.id) ? 'seen' : ''} ${x === p ? 'here' : ''}">${icon(book.earned.has(x.id) ? 'badge' : 'star')}</span>`).join('')}</span>
      <button id="next" aria-label="${t('Next in gallery', '按顺序看下一个')}" class="mini-button">${icon('arrow')}</button>
    </div>
    <button class="textlink new-stop" id="discover">${primary} ${icon('arrow')}</button>
   </nav>
 </article>`
  const change = (i) => go('project', projects[(i + projects.length) % projects.length].id, true)
  root.querySelector('#prev').onclick = () => change(index - 1)
  root.querySelector('#next').onclick = () => change(index + 1)
  const discover = root.querySelector('#discover')
  discover.onclick = () => go('project', nextProject(p.id, book.found).id, true)
  ctx.view.progress = () => {
    const gold = book.earned.has(p.id)
    const labelNow = gold
      ? t('Star earned', '金星已到手')
      : book.found.has(p.id)
        ? t('Collected', '已收集')
        : t('Preview', '预览')
    root.querySelector('.postmark').innerHTML = icon(gold ? 'badge' : 'star') + labelNow
    root
      .querySelector('[data-key=postcard]')
      .setAttribute('aria-label', label + ' · ' + p.name + ' · ' + labelNow)
    root.querySelector('.place span').textContent =
      p.stop.ids.filter((id) => book.found.has(id)).length + ' / ' + p.stop.ids.length
    root.querySelectorAll('.pip').forEach((node, i) => {
      const id = projects[i].id
      node.classList.toggle('seen', book.found.has(id))
      node.innerHTML = icon(book.earned.has(id) ? 'badge' : 'star')
    })
    discover.innerHTML =
      (book.found.size === projects.length
        ? t('Next project', '下一个项目')
        : t('Discover next', '继续探索')) +
      ' ' +
      icon('arrow')
  }
  const keys = (e) => {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.repeat ||
      document.querySelector('dialog[open]')
    )
      return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      change(index + (e.key === 'ArrowRight' ? 1 : -1))
    }
  }
  window.addEventListener('keydown', keys)
  return () => window.removeEventListener('keydown', keys)
}
