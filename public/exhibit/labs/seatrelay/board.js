import { zh, t } from '../locale.js'
import { demo, openDesk } from './transport.js'

const byId = id => document.getElementById(id)
const picker = byId('picker')
const alias = byId('alias')
const simulate = byId('simulate')
const number = id => '#' + String(id).padStart(3, '0')
let desk
const trials = new Map()
let sessions = []
let selected = null
let pending = null
let version = 0

function announce(text, error = false) {
  byId('feedback').classList.toggle('error', error)
  byId('feedback').textContent = text
}

function ticketRow(item, position) {
  const row = document.createElement('li')
  row.id = 'ticket-' + item.id
  row.tabIndex = -1
  const stub = document.createElement('span')
  stub.className = 'stub'
  stub.textContent = position == null ? number(item.id) : position === 1 ? t('Next', '下一位') : position
  const name = document.createElement('strong')
  name.textContent = item.alias
  const release = document.createElement('button')
  release.className = 'release'
  release.textContent = position == null ? t('Release seat', '让出座位') : t('Leave line', '退出候补')
  release.setAttribute('aria-label', release.textContent + t(' for ' + item.alias, '（' + item.alias + '）'))
  release.onclick = () => {
    const action = {sessionId: selected.id, ticketId: item.id}
    byId('confirm-title').textContent = t('Cancel the ticket for ' + item.alias + '?', '取消 ' + item.alias + ' 的预约吗？')
    byId('release').onclick = () => {
      byId('confirm').close()
      send(action)
    }
    byId('confirm').showModal()
  }
  row.append(stub, name)
  if (position != null) {
    const id = document.createElement('span')
    id.className = 'ticket-id'
    id.textContent = number(item.id)
    row.append(id)
  }
  row.append(release)
  return row
}

function sessionTitle(session) {
  return zh && demo && session.id === 1 && session.title === 'Graph traversal clinic'
    ? '图遍历答疑' : session.title
}

function showSession(id) {
  selected = sessions.find(s => s.id === id) || sessions[0]
  byId('empty').hidden = !!selected
  byId('board').hidden = !selected
  byId('heading').textContent = selected ? sessionTitle(selected) : t('Start your first session', '新建第一个场次')
  picker.hidden = sessions.length < 2
  if (!selected) return
  picker.value = selected.id

  const { seated, waiting, capacity } = selected
  const free = capacity - seated.length
  byId('availability').textContent = free
    ? t(free === 1 ? 'One seat open' : free + ' seats open', '还剩 ' + free + ' 个座位')
    : t('All seats taken', '座位已满')
  byId('next').textContent = waiting.length
    ? t(waiting[0].alias + ' gets the next seat that opens.', '下一个空位留给 ' + waiting[0].alias + '。')
    : free ? t('Take a seat with a made-up alias.', '用虚构的代号预约座位。')
      : t('Join the waitlist to get the next seat.', '加入候补，就能优先获得下一个空位。')
  byId('enter').textContent = free ? t('Take a seat', '预约座位') : t('Join waitlist', '加入候补')
  byId('seats').replaceChildren()
  if (capacity <= 12) {
    for (let i = 0; i < capacity; i++) {
      const chair = document.createElement('span')
      chair.className = i < seated.length ? 'chair' : 'chair free'
      byId('seats').append(chair)
    }
  }
  byId('taken').textContent = seated.length + t(' of ', ' / ') + capacity
  byId('count').textContent = waiting.length + t(' waiting', ' 人候补')
  byId('seated').replaceChildren(...seated.map(item => ticketRow(item)))
  byId('waiting').replaceChildren(...waiting.map((item, index) => ticketRow(item, index + 1)))
  byId('open').hidden = !free
  byId('open').textContent = t(free === 1 ? 'One seat available.' : free + ' seats available.', '还有 ' + free + ' 个空位。')
  byId('no-wait').hidden = waiting.length > 0
  if (demo) renderDrill()
}

async function loadBoard(id = selected?.id, manual = false) {
  const read = ++version
  try {
    const data = await desk.readBoard()
    if (read !== version) return
    byId('warning').textContent = ''
    if (demo || !selected || selected.id !== id || JSON.stringify(data) !== JSON.stringify(sessions)) {
      sessions = data
      picker.replaceChildren(...sessions.map(s => new Option('#' + s.id + ' ' + sessionTitle(s), s.id)))
      showSession(id)
    }
    if (manual) announce(t('Board refreshed.', '预约面板已刷新。'))
  } catch {
    if (read !== version) return
    byId('warning').textContent = demo ? t('Could not read the queue. Reset the demo to try again.', '无法读取队列。请重置演示后再试。')
      : t('Cannot reach the board. Check the local server, then refresh.', '无法连接预约面板。请检查本地服务后刷新。')
  }
}

function refresh(manual = false) {
  if (desk && !pending && !document.querySelector('dialog[open]')) loadBoard(selected?.id, manual)
}

function describe(d, action = {}) {
  switch (d.outcome) {
    case 'created': return t('Session opened.', '场次已创建。')
    case 'seated': return d.ticket.alias + t(' took a seat.', ' 已入座。')
    case 'waitlisted': return d.ticket.alias + t(' joined the waitlist.', ' 已加入候补。')
    case 'cancelled': {
      const left = d.ticket.alias + t(' left.', ' 已退出。')
      return d.promoted ? left + ' ' + d.promoted.alias + t(' took the open seat.', ' 已补位。') : left
    }
    case 'already_joined': return t('This alias already has a ticket. Choose another alias.', '这个代号已经领过票，请换一个。')
    case 'session_not_found': return t('This session no longer exists. Choose another one.', '这个场次已不存在，请换一个。')
    case 'ticket_not_found': return t('This ticket is no longer active.', '这张票已经失效。')
    case 'key_conflict': return t('This request ID is in use. Refresh the board before trying again.', '这个请求 ID 已被使用。请刷新预约面板后重试。')
    default:
      if (zh && action.alias !== undefined) return byId('alias-help').textContent
      if (zh && action.title !== undefined) return '主题需含 1 至 80 个可见字符。座位数须为 1 至 100 的整数。'
      return t(d.message || 'Check the input and try again.', '请检查输入后再试。')
  }
}

function sampleName() {
  const taken = new Set([...selected.seated, ...selected.waiting].map(ticket => ticket.alias.toLowerCase()))
  let name = 'Clover'
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = 'Clover' + i
  return name
}

function currentTicket(request, receipt) {
  const name = request.action.alias
  const matches = ticket => ticket.alias.toLowerCase() === name.toLowerCase()
  const seated = selected.seated.find(matches)
  const position = selected.waiting.findIndex(matches)
  const current = seated || selected.waiting[position]
  const old = receipt?.ticket.id
  const previous = old && old !== current?.id ? number(old) + t(' is closed. ', ' 已取消。') : ''
  if (!current) return previous + name + t(' has no active ticket.', ' 当前没有有效票。')
  const ticket = number(current.id)
  const rank = position + 1
  const status = seated ? t('seated', '已入座') : t('waitlist position ' + rank, '候补第 ' + rank + ' 位')
  return previous + current.alias + t(' holds ' + ticket + ' (' + status + ').', ' 持有 ' + ticket + '（' + status + '）。')
}

function renderDrill() {
  const trial = trials.get(selected.id)
  const title = byId('drill-title')
  const note = byId('drill-note')
  const inspect = byId('inspect')
  byId('drill').hidden = false
  byId('drill').classList.toggle('recovered', !!trial?.receipt)
  inspect.hidden = !trial
  if (!trial) {
    inspect.open = false
    title.textContent = t('Would a retry book twice?', '重试会重复预约吗？')
    const name = sampleName()
    note.textContent = t('Join as ' + name + ' and drop the reply after the ticket is saved.',
      '用 ' + name + ' 预约，模拟出票后回执丢失的情况。')
    simulate.textContent = t('Simulate a lost reply', '模拟丢失回执')
    return
  }
  const {request, attempts, receipt} = trial
  const name = request.action.alias
  const live = currentTicket(request, receipt)
  title.textContent = receipt
    ? t('One ticket issued in ' + attempts + ' attempts', '发出 ' + attempts + ' 次请求，只出 1 张票')
    : t('No reply for ' + name, name + ' 没收到回执')
  note.textContent = receipt ? t('SQLite returned the original receipt. ', 'SQLite 返回了原始回执。') + live
    : t('The roster changed. Retry with the same request ID to recover the receipt.', '名单已经更新。用同一个请求 ID 重试，取回原始回执。')
  simulate.textContent = receipt ? t('Replay receipt', '再次查看回执') : t('Retry the same request', '重发同一请求')
  byId('request-key').textContent = request.key
  byId('attempts').textContent = attempts === 1 ? t('1 attempt. Reply dropped.', '共 1 次。回执已丢失。')
    : t(attempts + ' attempts. First reply dropped, then ' + (attempts - 1) + (attempts === 2 ? ' replay.' : ' replays.'),
      '共 ' + attempts + ' 次。首次回执丢失，随后重发了 ' + (attempts - 1) + ' 次。')
  byId('decision').textContent = receipt ? number(receipt.ticket.id) + ' • ' + describe(receipt)
    : t('Reply lost. Retry to retrieve the receipt.', '回执已丢失。重试即可取回。')
  byId('current-ticket').textContent = live
}

function lock(locked) {
  for (const control of document.querySelectorAll('#join input, #enter, #new, #refresh, #picker, .release, #simulate')) {
    control.disabled = locked
  }
}

function send(action) {
  if (pending) return
  pending = {action, key: crypto.randomUUID()}
  submitPending()
}

async function submitPending() {
  ++version
  const trial = trials.get(pending.action.sessionId)
  const drill = trial?.request === pending
  lock(true)
  byId('retry').hidden = true
  byId('warning').textContent = ''
  announce(t('Saving…', '正在保存…'))
  let reply
  try {
    reply = await desk.submit(pending)
  } catch {
    announce(t('No receipt yet. Retry to check the same request without issuing a second ticket.', '还没收到回执。重发同一请求即可查询结果，不会重复出票。'), true)
    byId('retry').hidden = false
    byId('retry').focus()
    return
  }
  if (drill && trial.attempts === 0) {
    trial.attempts++
    announce('')
    await loadBoard()
    lock(true)
    simulate.disabled = false
    simulate.focus()
    return
  }
  const {data, status, replayed} = reply
  if (drill && replayed && data.ticket) {
    trial.attempts++
    trial.receipt = data
    announce('')
  } else if (drill) {
    trials.delete(selected.id)
    announce(t('The original receipt could not be recovered. Reset the demo to try again.', '无法取回原始回执。请重置演示后再试。'), true)
  } else {
    announce((replayed ? t('Original receipt. ', '原始回执。') : '') + describe(data, pending.action), status >= 400)
    if (status < 400) {
      alias.value = ''
      byId('session-form').reset()
    }
  }
  await loadBoard(data.sessionId)
  pending = null
  lock(false)
  if (drill) simulate.focus({preventScroll: true})
  else if (data.outcome === 'cancelled') {
    const moved = data.promoted && byId('ticket-' + data.promoted.id)
    if (moved) {
      moved.classList.add('promoted')
      moved.scrollIntoView({block: 'nearest'})
    }
    const target = moved || byId('roster')
    target.focus({preventScroll: true})
  } else if (selected) {
    alias.focus({preventScroll: true})
    byId('feedback').scrollIntoView({block: 'nearest'})
  }
}

simulate.onclick = () => {
  if (!trials.has(selected.id)) {
    const action = {sessionId: selected.id, alias: sampleName()}
    trials.set(selected.id, {request: {action, key: crypto.randomUUID()}, attempts: 0})
  }
  pending = trials.get(selected.id).request
  submitPending()
}

if (zh) {
  const messages = {alias: '请填写代号。', title: '请填写答疑主题。', capacity: '座位数须为 1 至 100 的整数。'}
  for (const [id, message] of Object.entries(messages)) {
    const input = byId(id)
    input.oninvalid = () => input.setCustomValidity(message)
    input.oninput = () => input.setCustomValidity('')
    input.form.addEventListener('reset', () => input.setCustomValidity(''))
  }
}

byId('retry').onclick = submitPending
byId('new').onclick = () => byId('create').showModal()
document.querySelectorAll('[data-close]').forEach(button => {
  button.onclick = () => button.closest('dialog').close()
})
byId('session-form').onsubmit = event => {
  event.preventDefault()
  byId('create').close()
  send({title: byId('title').value, capacity: byId('capacity').valueAsNumber})
}
byId('join').onsubmit = event => {
  event.preventDefault()
  send({sessionId: selected.id, alias: alias.value})
}
picker.onchange = () => {
  ++version
  alias.value = ''
  announce('')
  showSession(Number(picker.value))
}
byId('refresh').onclick = () => refresh(true)

async function start() {
  byId('refresh').hidden = demo
  byId('local').hidden = demo
  for (const id of ['browser', 'license', 'mode', 'reset']) byId(id).hidden = !demo
  byId('reset').disabled = true
  try {
    desk = await openDesk()
    await loadBoard()
    lock(false)
  } catch {
    byId('heading').textContent = t('Could not open the queue', '无法打开预约队列')
    byId('warning').textContent = t('Check your connection and enable WebAssembly, then reload this page.', '请检查网络连接，启用 WebAssembly，然后重新加载页面。')
    byId('reset').textContent = t('Reload', '重新加载')
    byId('reset').onclick = () => location.reload()
  } finally {
    byId('reset').disabled = false
    document.querySelector('main').dataset.demoReady = ''
  }
}
byId('reset').onclick = async () => {
  lock(true)
  desk.close()
  selected = pending = null
  trials.clear()
  byId('retry').hidden = true
  byId('session-form').reset()
  alias.value = ''
  announce('')
  await start()
  if (selected) announce(t('Demo reset. The sample clinic is ready.', '演示已重置，示例场次已就绪。'))
}

start()
if (!demo) setInterval(() => { if (!document.hidden) refresh() }, 5000)
