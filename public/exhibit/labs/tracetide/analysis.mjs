const micros = ms => Math.round(ms * 1000)
const millis = us => us / 1000
const begin = span => micros(span.start)
const finish = span => begin(span) + micros(span.duration)

function coverage(ordered) {
  let until = 0
  let covered = 0
  for (const span of ordered) {
    covered += Math.max(0, finish(span) - Math.max(until, begin(span)))
    until = Math.max(until, finish(span))
  }
  return covered
}

export function analyze(trace) {
  const children = new Map()
  const roles = new Map()
  for (const span of [...trace.spans].sort((a, b) => a.start - b.start)) {
    roles.set(span.role, span)
    if (!children.has(span.parentId)) children.set(span.parentId, [])
    children.get(span.parentId).push(span)
  }

  const catalog = roles.get('catalog')
  const inventory = roles.get('inventory')
  const early = finish(catalog) < finish(inventory) ? catalog : inventory
  const overlap = Math.max(0, finish(early) - Math.max(begin(catalog), begin(inventory)))
  const rows = []
  function walk(span, depth, onPath) {
    const nested = children.get(span.id) ?? []
    const duration = micros(span.duration)
    const self = duration - coverage(nested)
    const blocking = onPath ? duration - coverage(nested.filter(child => child !== early)) : 0
    rows.push({
      ...span, depth, end: millis(finish(span)),
      self: millis(self), onPath, blocking: millis(blocking),
    })
    for (const child of nested) walk(child, depth + 1, onPath && child !== early)
  }
  walk(roles.get('gateway'), 0, true)
  const critical = rows.filter(span => span.onPath)
  return {
    rows, elapsed: trace.duration,
    total: millis(rows.reduce((total, span) => total + micros(span.duration), 0)),
    overlap: millis(overlap),
    errors: rows.filter(span => span.status === 'error').length,
    path: critical.map(span => span.id),
    bottleneck: critical.reduce((a, b) => a.blocking >= b.blocking ? a : b),
    branches: { catalog: catalog.duration, inventory: inventory.duration },
  }
}

export function comparePair(trace, reference) {
  const current = analyze(trace)
  const previous = analyze(reference)
  const change = (now, before) => millis(micros(now) - micros(before))
  const delta = change(current.elapsed, previous.elapsed)
  return {
    delta, percent: 100 * delta / previous.elapsed,
    catalog: change(current.branches.catalog, previous.branches.catalog),
    inventory: change(current.branches.inventory, previous.branches.inventory),
  }
}
