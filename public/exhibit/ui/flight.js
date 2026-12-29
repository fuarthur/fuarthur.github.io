import catalog from '../data/catalog.js'

export const stops = [
  { id: 'tower', en: 'Clock tower', zh: '钟楼', ids: ['tracetide', 'seatrelay'] },
  { id: 'scope', en: 'Observatory', zh: '天文台', ids: ['graph', 'search', 'topics'] },
  { id: 'hall', en: 'Study hall', zh: '自习室', ids: ['planner', 'pairmargin', 'weektrace'] },
  { id: 'mill', en: 'Sky tram', zh: '空中缆车', ids: ['tilepress', 'rowsignal'] },
]
export const secrets = ['orbit', 'arcade', 'flight', 'aurora', 'delivery']
export const projects = [
  'tracetide',
  'graph',
  'planner',
  'tilepress',
  'search',
  'seatrelay',
  'pairmargin',
  'rowsignal',
  'topics',
  'weektrace',
].map((id) => {
  const p = catalog.find((x) => x.id === id)
  return {
    ...p,
    stop: stops.find((s) => s.ids.includes(id)),
    local: ['graph', 'planner', 'topics', 'search'].includes(id),
  }
})

export const byId = (id) => projects.find((p) => p.id === id)
export const artFor = (id) => '/exhibit/art/' + id + '.webp'
export function destination(id, lang) {
  const project = byId(id)
  if (!project) throw new TypeError('Unknown project')
  const section = project.local ? 'play' : 'labs'
  return `/exhibit/${section}/${id}/?lang=${lang === 'zh' ? 'zh' : 'en'}`
}

export function nextAt(stop, found) {
  const { ids } = stops.find((s) => s.id === stop)
  return byId(ids.find((id) => !found.has(id)) ?? ids[0])
}

export function nextProject(id, found) {
  const pos = projects.findIndex((p) => p.id === id) + 1
  const path = projects.slice(pos).concat(projects.slice(0, pos))
  return path.find((p) => !found.has(p.id)) ?? path[0]
}

const pages = ['map', 'gallery', 'log', 'orbit', 'arcade', 'flight']
export function routeOf(hash) {
  const keys = hash.slice(1).split('/')
  if (keys.length === 1 && pages.includes(keys[0])) return { page: keys[0] }
  if (keys.length === 2 && ['project', 'demo'].includes(keys[0]) && byId(keys[1]))
    return { page: keys[0], id: keys[1] }
  return { page: 'map' }
}

export function preferredLanguage(requested, saved, browser) {
  return [requested, saved].find((v) => v === 'en' || v === 'zh') ?? (/^zh\b/i.test(browser) ? 'zh' : 'en')
}

export function passport(storage) {
  const prefix = 'skycampus.v1.'
  let saved = !!storage
  function read(key) {
    try {
      return storage?.getItem(prefix + key)
    } catch {
      saved = false
    }
  }
  function write(key, value) {
    try {
      if (value == null) storage?.removeItem(prefix + key)
      else storage?.setItem(prefix + key, value)
    } catch {
      saved = false
    }
  }
  const ids = projects.map((p) => p.id)
  const found = new Set(),
    earned = new Set(),
    unlocked = new Set()
  const pages = [
    { list: found, tag: 'found.', values: ids },
    { list: earned, tag: 'earned.', values: ids },
    { list: unlocked, tag: 'secret.', values: secrets },
  ]
  function sync() {
    if (!saved) return false
    let changed = false
    for (const { list, tag, values } of pages)
      for (const id of values) {
        const active = read(tag + id) === '1'
        if (!saved) return changed
        if (active === list.has(id)) continue
        changed = true
        if (active) list.add(id)
        else list.delete(id)
      }
    return changed
  }
  sync()
  function mark(list, id) {
    const page = pages.find((x) => x.list === list)
    if (!page.values.includes(id) || list.has(id)) return false
    list.add(id)
    write(page.tag + id, '1')
    return true
  }
  function clear() {
    for (const { list, tag, values } of pages) {
      list.clear()
      for (const id of values) write(tag + id, null)
    }
    write('lights', null)
  }
  return {
    found,
    earned,
    unlocked,
    clear,
    read,
    write,
    sync,
    prefix,
    get saved() {
      return saved
    },
    find: (id) => mark(found, id),
    earn: (id) => {
      mark(found, id)
      return mark(earned, id)
    },
    unlock: (id) => mark(unlocked, id),
  }
}
