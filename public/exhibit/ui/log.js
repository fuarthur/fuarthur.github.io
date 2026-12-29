import { projects, byId, stops } from './flight.js'
import { icon } from './icons.js'

const prizes = [
  [
    'orbit',
    'moon',
    'Night observatory',
    '夜间天文台',
    'A crescent hangs over the dome.',
    '穹顶上方挂着一弯新月。',
  ],
  ['arcade', 'stick', 'Sky arcade', '云端游戏厅', 'Find the lamp in the lighthouse.', '试试灯塔最亮的地方。'],
  ['flight', 'mail', 'Sky Mail', '云端邮差', 'The pilot needs a copilot.', '小飞行员正缺一名副驾。'],
  ['delivery', 'badge', 'Special delivery', '特快专递', 'Bring five letters home.', '把五封信送到目的地。'],
]

async function souvenir(section, ctx) {
  const { book, t, lang } = ctx
  const holder = section.querySelector('#souvenir')
  const { ticket } = await import('./ticket.js')
  const blob = await ticket({ lang, stars: book.earned.size, secrets: book.unlocked.size })
  if (!holder.isConnected) return
  const url = URL.createObjectURL(blob)
  const stars = book.earned.size,
    secrets = book.unlocked.size
  const alt = t(
    `View full-size pass for 10 projects, ${stars} stars and ${secrets} secrets`,
    `查看完整登机牌，10 个项目，${stars} 颗金星，${secrets} 个彩蛋`
  )
  holder.innerHTML = `<a class="ticket-zoom" href="${url}" target="_blank" rel="noopener noreferrer"><img src="${url}" alt="${alt}"></a>
   <div><h2>${t('You found them all!', '你集齐了全部明信片！')}</h2>
    <p>${t('A boarding pass for your trip. Thanks for flying with us.', '送你一张纪念登机牌，谢谢你来空中校园。')}</p>
    <a class="action" href="${url}" download="Sky-Campus-${lang}.png">${icon('download')}${t('Save pass', '保存登机牌')}</a>
   </div>`
  return url
}

export function log(root, ctx) {
  let cleanup = journal(root, ctx)
  let pending = null
  const refresh = (next) => {
    const modal = root.querySelector('.clear-log')
    if (modal.open) {
      if (!pending)
        modal.addEventListener(
          'close',
          () => {
            if (modal.isConnected) refresh(pending)
            pending = null
          },
          { once: true }
        )
      pending = next
      return
    }
    const scroll = root.scrollTop
    const focus = document.activeElement
    const index = [...root.querySelectorAll('button,input,a')].indexOf(focus)
    const value = root.querySelector('#signal input')?.value
    const newPass = !root.querySelector('#souvenir') && next.book.found.size === projects.length
    cleanup?.()
    cleanup = journal(root, next)
    const radio = root.querySelector('#signal input')
    if (radio && value) radio.value = value
    if (index >= 0) {
      const target = focus.matches('input')
        ? radio
        : focus.dataset.key
          ? root.querySelector('[data-key="' + focus.dataset.key + '"]')
          : focus.id
            ? document.getElementById(focus.id)
            : root.querySelectorAll('button,input,a')[index]
      target?.focus({ preventScroll: true })
    }
    root.scrollTop = newPass ? 0 : scroll
  }
  ctx.view.progress = refresh
  return () => cleanup?.()
}

function journal(root, ctx) {
  const { t, lang, book, lights, toggleLights } = ctx
  const total = projects.length
  const complete = book.found.size === total
  const next = projects.find((p) => !book.found.has(p.id)) ?? projects.find((p) => !book.earned.has(p.id))
  const whatNext = complete ? t('Try a challenge', '挑战一颗金星') : t('Continue exploring', '继续探索')
  const revealLights = book.unlocked.has('aurora')
  const stamped = stops.flatMap((s) => s.ids.map((id) => byId(id)))
  function stamp(p) {
    const known = book.found.has(p.id)
    const gold = book.earned.has(p.id)
    const state = known
      ? gold
        ? t('Gold star earned', '已获金星')
        : t('Discovered', '已发现')
      : t('Unknown project', '未发现项目')
    const target = known
      ? p.name
      : p.stop[lang] + ' ' + (p.stop.ids.indexOf(p.id) + 1) + '/' + p.stop.ids.length
    return `<a class="collectible ${known ? 'printed' : 'blank'}" data-key="stamp-${p.id}" href="#project/${p.id}" aria-label="${target} · ${state}">
    <span class="stamp"><img src="/exhibit/art/thumb/${p.id}.webp" alt="">${known ? '' : icon('help')}
    ${gold ? icon('badge') : ''}</span><span class="under-stamp">${known ? p.name : p.stop[lang]}</span></a>`
  }
  function extra([key, symbol, en, zh, hint, clue]) {
    const found = book.unlocked.has(key)
    return `<a class="secret-note" data-key="secret-${key}" href="#${found ? (key === 'delivery' ? 'flight' : key) : 'map'}">
     ${icon(found ? symbol : 'lock')}<span>${found ? t(en, zh) : t(hint, clue)}</span>
     ${icon('arrow')}</a>`
  }
  root.innerHTML = `<article class="journal page">
   <div class="journal-top">
    <div><h1>${t('Flight log', '飞行日志')}</h1>
     <div class="totals">
      <span>${icon('gallery')} ${book.found.size}/${total} ${t('postcards', '张明信片')}</span>
      <span>${icon('badge')} ${book.earned.size}/${total} ${t('stars', '颗金星')}</span>
     </div>
    </div>
    ${next ? `<a class="action" data-key="log-next" href="#${complete ? 'demo' : 'project'}/${next.id}">${whatNext} ${icon('arrow')}</a>` : ''}
   </div>
   ${complete ? '<section id="souvenir"></section>' : ''}
   <div class="log-columns">
     <section><h2>${t('Your collection', '你的收集册')}</h2>
     <p>${t('Each project adds a postcard. Earn a gold star by solving the challenge in its demo.', '打开项目收集明信片，在演示中答对挑战题，就能点亮一颗金星。')}</p>
     <div class="stamps">${stamped.map(stamp).join('')}</div>
     ${complete ? '' : `<p class="bonustip">${icon('star')} ${t('Collect all ten to print a souvenir.', '集齐十张，领取一份旅行纪念品。')}</p>`}
     </section>
     <aside class="secrets">
      <h2>${t('Campus secrets', '校园彩蛋')} <span>${book.unlocked.size}/5</span></h2>
      ${prizes.map(extra).join('')}
      <div class="radio">
       ${
         revealLights
           ? `<button class="secret-note" id="switch-sky">${icon('star')}<span>${lights ? t('Turn off the northern lights', '收起极光') : t('Call the northern lights', '召唤极光')}</span>${icon('arrow')}</button>`
           : `<h3>${icon('sound')} ${t('Campus radio', '校园电台')}</h3>
          <p>${t('Find three letters in the browser console. Or complete the name “___ Campus”.', '浏览器控制台藏着三个字母。也可以猜猜「___ Campus」里缺的英文单词。')}</p>
          <form id="signal"><input autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="3" aria-label="${t('Three-letter code', '三位英文口令')}" placeholder="· · ·">
          <button class="mini-button" type="submit">${t('Tune in', '接收信号')}</button></form>
          <span role="status" class="radio-status"></span>`
       }
      </div>
     </aside>
   </div>
   <div class="manage"><span>${book.saved ? t('Progress stays in this browser.', '进度仅保存在这个浏览器里。') : t('Storage is off. Progress lasts until you reload.', '未启用存储，刷新后进度会消失。')}</span>
    <button class="textlink" id="start-over">${t('Reset flight log', '重置飞行日志')}</button></div>
   <dialog class="clear-log" aria-labelledby="reset-title">
    <h2 id="reset-title">${t('Start a new flight log?', '重新开始收集？')}</h2>
    <p>${t('This removes the postcards, stars and secrets saved in this browser. Notes and work inside the demos will stay.', '会清除本浏览器里的明信片、金星和彩蛋记录。演示里的笔记和其他内容会保留。')}</p>
    <div class="help-nav"><button class="mini-button" id="keep">${t('Keep exploring', '保留进度')}</button><button class="mini-button" id="clear">${t('Reset log', '确认重置')}</button></div>
   </dialog>
 </article>`
  if (revealLights) root.querySelector('#switch-sky').onclick = toggleLights
  else
    root.querySelector('#signal').onsubmit = (event) => {
      event.preventDefault()
      const input = event.target.querySelector('input')
      if (input.value.trim().toLowerCase() === 'sky') toggleLights()
      else {
        root.querySelector('.radio-status').textContent = t(
          'Only static. Try the English word for the space above the clouds.',
          '只有杂音。试试「天空」的英文。'
        )
        input.select()
      }
    }
  const modal = root.querySelector('.clear-log')
  root.querySelector('#start-over').onclick = () => modal.showModal()
  root.querySelector('#keep').onclick = () => modal.close()
  root.querySelector('#clear').onclick = () => {
    modal.close()
    ctx.resetFlight()
  }
  let url
  if (complete) {
    const journal = root.querySelector('.journal')
    souvenir(journal, ctx)
      .then((value) => {
        url = value
      })
      .catch(() => {
        journal.querySelector('#souvenir').textContent = t(
          'Reload to prepare your souvenir.',
          '请刷新页面重新生成纪念票。'
        )
      })
  }
  return () => {
    if (url) URL.revokeObjectURL(url)
  }
}
