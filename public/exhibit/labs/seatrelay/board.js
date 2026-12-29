import {demo, openDesk} from './transport.js'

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
  stub.textContent = position == null ? number(item.id) : position === 1 ? 'Next' : position
  const name = document.createElement('strong')
  name.textContent = item.alias
  const release = document.createElement('button')
  release.className = 'release'
  release.textContent = position == null ? 'Release seat' : 'Leave line'
  release.setAttribute('aria-label', release.textContent + ' for ' + item.alias)
  release.onclick = () => {
    const action = {sessionId: selected.id, ticketId: item.id}
    byId('confirm-title').textContent = 'Cancel the ticket for ' + item.alias + '?'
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

function showSession(id) {
  selected = sessions.find(s => s.id === id) || sessions[0]
  byId('empty').hidden = !!selected
  byId('board').hidden = !selected
  byId('heading').textContent = selected?.title ?? 'Start your first session'
  picker.hidden = sessions.length < 2
  if (!selected) return
  picker.value = selected.id

  const { seated, waiting, capacity } = selected
  const free = capacity - seated.length
  byId('availability').textContent = free === 0 ? 'All seats taken' : free === 1 ? 'One seat open' : free + ' seats open'
  byId('next').textContent = waiting.length
    ? waiting[0].alias + ' gets the next seat that opens.'
    : free ? 'Take a seat with a made-up alias.' : 'Join the waitlist to get the next seat.'
  byId('enter').textContent = free ? 'Take a seat' : 'Join waitlist'
  byId('seats').replaceChildren()
  if (capacity <= 12) {
    for (let i = 0; i < capacity; i++) {
      const chair = document.createElement('span')
      chair.className = i < seated.length ? 'chair' : 'chair free'
      byId('seats').append(chair)
    }
  }
  byId('taken').textContent = seated.length + ' of ' + capacity
  byId('count').textContent = waiting.length + ' waiting'
  byId('seated').replaceChildren(...seated.map(item => ticketRow(item)))
  byId('waiting').replaceChildren(...waiting.map((item, index) => ticketRow(item, index + 1)))
  byId('open').hidden = !free
  byId('open').textContent = free === 1 ? 'One seat available.' : free + ' seats available.'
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
      picker.replaceChildren(...sessions.map(s => new Option('#' + s.id + ' ' + s.title, s.id)))
      showSession(id)
    }
    if (manual) announce('Board refreshed.')
  } catch {
    if (read !== version) return
    byId('warning').textContent = demo ? 'Could not read the queue. Reset the demo to try again.'
      : 'Cannot reach the board. Check the local server, then refresh.'
  }
}

function refresh(manual = false) {
  if (desk && !pending && !document.querySelector('dialog[open]')) loadBoard(selected?.id, manual)
}

function describe(d) {
  switch (d.outcome) {
    case 'created': return 'Session opened.'
    case 'seated': return d.ticket.alias + ' took a seat.'
    case 'waitlisted': return d.ticket.alias + ' joined the waitlist.'
    case 'cancelled': return d.ticket.alias + ' left.' + (d.promoted ? ' ' + d.promoted.alias + ' took the open seat.' : '')
    case 'already_joined': return 'This alias already has a ticket. Choose another alias.'
    case 'session_not_found': return 'This session no longer exists. Choose another one.'
    case 'ticket_not_found': return 'This ticket is no longer active.'
    case 'key_conflict': return 'This request ID is in use. Refresh the board before trying again.'
    default: return d.message || 'Check the input and try again.'
  }
}

function sampleName() {
  const taken = new Set([...selected.seated, ...selected.waiting].map(t => t.alias.toLowerCase()))
  let name = 'Clover'
  for (let i = 2; taken.has(name.toLowerCase()); i++) name = 'Clover' + i
  return name
}

function currentTicket(request, receipt) {
  const name = request.action.alias
  const matches = t => t.alias.toLowerCase() === name.toLowerCase()
  const seated = selected.seated.find(matches)
  const position = selected.waiting.findIndex(matches)
  const current = seated || selected.waiting[position]
  const old = receipt?.ticket.id
  const previous = old && old !== current?.id ? number(old) + ' is closed. ' : ''
  if (!current) return previous + name + ' has no active ticket.'
  const status = seated ? 'seated' : 'waitlist position ' + (position + 1)
  return previous + current.alias + ' holds ' + number(current.id) + ' (' + status + ').'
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
    title.textContent = 'Would a retry book twice?'
    note.textContent = 'Join as ' + sampleName() + ' and drop the reply after the ticket is saved.'
    simulate.textContent = 'Simulate a lost reply'
    return
  }
  const {request, attempts, receipt} = trial
  const name = request.action.alias
  const live = currentTicket(request, receipt)
  title.textContent = receipt ? 'One ticket issued in ' + attempts + ' attempts' : 'No reply for ' + name
  note.textContent = receipt ? 'SQLite returned the original receipt. ' + live
    : 'The roster changed. Retry with the same request ID to recover the receipt.'
  simulate.textContent = receipt ? 'Replay receipt' : 'Retry the same request'
  byId('request-key').textContent = request.key
  byId('attempts').textContent = attempts === 1 ? '1 attempt. Reply dropped.'
    : attempts + ' attempts. First reply dropped, then ' + (attempts - 1) + (attempts === 2 ? ' replay.' : ' replays.')
  byId('decision').textContent = receipt ? number(receipt.ticket.id) + ' • ' + describe(receipt)
    : 'Reply lost. Retry to retrieve the receipt.'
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
  announce('Saving…')
  let reply
  try {
    reply = await desk.submit(pending)
  } catch {
    announce('No receipt yet. Retry to check the same request without issuing a second ticket.', true)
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
    announce('The original receipt could not be recovered. Reset the demo to try again.', true)
  } else {
    announce((replayed ? 'Original receipt. ' : '') + describe(data), status >= 400)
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
    byId('heading').textContent = 'Could not open the queue'
    byId('warning').textContent = 'Check your connection and enable WebAssembly, then reload this page.'
    byId('reset').textContent = 'Reload'
    byId('reset').onclick = () => location.reload()
  } finally {
    byId('reset').disabled = false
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
  if (selected) announce('Demo reset. The sample clinic is ready.')
}

start()
if (!demo) setInterval(() => { if (!document.hidden) refresh() }, 5000)
