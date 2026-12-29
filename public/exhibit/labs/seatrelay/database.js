const encoder = new TextEncoder()
const decoder = new TextDecoder()
const trim = value => value.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '')
const invalid = message => ({status: 400, replayed: false, data: {outcome: 'invalid_request', message}})
const positiveID = value => Number.isSafeInteger(value) && value > 0

function parseAction({sessionId, ticketId, title, capacity, alias}) {
  if (title !== undefined) {
    title = trim(title)
    if (!title || [...title].length > 80 || /\p{Cc}/u.test(title)) {
      return invalid('Use a title with 1 to 80 printable characters.')
    }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100) {
      return invalid('Choose 1 to 100 seats.')
    }
    return {title, capacity}
  }
  if (!positiveID(sessionId)) return invalid('Use a positive session ID.')
  if (ticketId !== undefined) {
    if (!positiveID(ticketId)) return invalid('Use a positive ticket ID and an empty JSON object.')
    return {sessionId, ticketId}
  }
  alias = trim(alias)
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,23}$/.test(alias)) {
    return invalid('Start with a letter. Use up to 24 English letters, numbers, hyphens or underscores.')
  }
  return {sessionId, alias}
}

const statuses = {
  created: 201, seated: 201, waitlisted: 201, cancelled: 200,
  session_not_found: 404, ticket_not_found: 404, key_conflict: 409, already_joined: 409
}

export function openQueue(db, sql) {
  db.run('PRAGMA foreign_keys=ON')
  db.run(sql.schema)
  db.run(sql.seed)
  const rows = (query, ...params) => db.exec(query, params)[0]?.values ?? []
  const one = (query, ...params) => rows(query, ...params)[0]

  function readBoard() {
    const sessions = new Map()
    for (const [id, title, capacity, ticket, alias] of rows(sql.board)) {
      if (!sessions.has(id)) sessions.set(id, {id, title, capacity, seated: [], waiting: []})
      if (!ticket) continue
      const {seated, waiting} = sessions.get(id)
      const list = seated.length < capacity ? seated : waiting
      list.push({id: ticket, alias})
    }
    return [...sessions.values()]
  }

  function apply({sessionId, ticketId, alias, title, capacity}) {
    if (title !== undefined) {
      const [id] = one(sql.newSession, title, capacity)
      return {outcome: 'created', sessionId: id}
    }
    if (ticketId !== undefined) {
      const current = one(sql.currentTicket, sessionId, ticketId)
      if (!current) return {outcome: 'ticket_not_found'}
      const [name, seats] = current
      const data = {outcome: 'cancelled', sessionId, ticket: {id: ticketId, alias: name}}
      const next = one(sql.firstWaiting, sessionId, seats)
      if (next && next[0] > ticketId) data.promoted = {id: next[0], alias: next[1]}
      db.run(sql.removeTicket, [sessionId, ticketId])
      return data
    }
    const room = one(sql.hasRoom, sessionId)
    if (!room) return {outcome: 'session_not_found'}
    const ticket = one(sql.joinLine, sessionId, alias)
    if (!ticket) return {outcome: 'already_joined'}
    return {outcome: room[0] ? 'seated' : 'waitlisted', sessionId, ticket: {id: ticket[0], alias}}
  }

  function decide(key, op) {
    const payload = JSON.stringify(op)
    const saved = one(sql.readReceipt, key)
    if (saved) {
      if (decoder.decode(saved[0]) !== payload) return {data: {outcome: 'key_conflict'}, replayed: false}
      return {data: JSON.parse(decoder.decode(saved[1])), replayed: true}
    }
    const data = apply(op)
    db.run(sql.saveReceipt, [key, encoder.encode(payload), encoder.encode(JSON.stringify(data))])
    return {data, replayed: false}
  }

  function submit({key, action}) {
    if (!/^[A-Za-z0-9._:-]{1,96}$/.test(key)) {
      return invalid('Use one Idempotency-Key with 1 to 96 letters, digits or . _ : -')
    }
    const op = parseAction(action)
    if (op.status) return op
    db.run('BEGIN IMMEDIATE')
    try {
      const reply = decide(key, op)
      db.run('COMMIT')
      return {...reply, status: statuses[reply.data.outcome]}
    } catch (error) {
      db.run('ROLLBACK')
      throw error
    }
  }

  return {readBoard, submit}
}
