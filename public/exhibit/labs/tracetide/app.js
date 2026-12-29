const byId = id => document.getElementById(id)
const ms = n => n > 0 && n < .05 ? "<0.1 ms" : n.toFixed(1) + " ms"
const http = row => row.attrs["http.response.status_code"]

const cases = [
  ["healthy", "Healthy", "How does a book hold work?"],
  ["retry", "Slow hold", "Why was this book hold slow?"],
  ["mitigated", "Shorter wait", "Did a shorter retry help?"],
  ["catalog", "Late read", "What delayed this book lookup?"],
  ["timeout", "Timeout", "Why did this hold fail?"]
]

function element(tag, style, text) {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text !== undefined) node.textContent = text
  return node
}

function describe(row) {
  if (row.role === "gateway") return http(row) === 201
    ? "The gateway returned a success response after both checks."
    : "The gateway returned a timeout and did not confirm the hold."
  if (row.role === "catalog") return "This branch checks the library record for the requested book."
  if (row.role === "inventory") return row.status === "error"
    ? "The inventory service could not confirm a copy before the deadline."
    : "This branch checks for an available copy. Its duration includes any retries."
  if (row.role === "backoff") return row.attrs.retry_policy === "fixed"
    ? "The gateway waited a fixed " + row.attrs.delay_ms + " ms before trying inventory again."
    : "The gateway used the service’s " + row.attrs.delay_ms + " ms retry hint."
  if (row.role === "confirm") return "The gateway confirmed the hold after both lookups succeeded."
  if (row.attrs.retry_hint_ms) return "The inventory service suggested waiting " + row.attrs.retry_hint_ms + " ms before the next attempt."
  if (http(row) === 503) return "Inventory was temporarily unavailable. The gateway retried the lookup."
  if (http(row) === 504) return "The inventory lookup reached its deadline."
  if (row.kind === "client") return "The gateway measured the call including the round trip."
  if (row.kind === "server") return "The service measured the work it did to answer the call."
  if (row.attrs.deadline_ms) return "The local service imposed a " + row.attrs.deadline_ms + " ms deadline."
  return "This local service includes a controlled " + row.attrs.delay_ms + " ms delay."
}

function operation(row) {
  const { role, name, kind, attrs } = row
  if (role === "inventory") return "Inventory"
  if (role === "catalog") return "Catalog"
  if (role === "backoff") return "Retry wait"
  if (role === "catalog.client") return "GET /catalog"
  if (kind === "server" && role !== "gateway") return "Receive call"
  if (kind === "client") return "Call " + attrs.attempt
  return name
}

function drawRow(row, duration) {
  const branch = row.role === "backoff" ? "inventory" : row.role.split(".")[0]
  const style = branch === "catalog" ? "cat" : branch === "inventory" ? "inv" : "gw"
  const node = element("button", "row " + style)
  node.dataset.role = row.role
  node.dataset.depth = row.depth
  node.setAttribute("aria-expanded", "false")
  node.setAttribute("aria-controls", "selection")
  const label = element("span", "name", operation(row))
  if (row.status === "error") {
    node.classList.add("error")
    const status = http(row)
    label.append(element("span", "failure-mark", status || "!"))
  }
  if (row.role === "backoff") node.classList.add("wait")
  const attempt = row.attrs.attempt ? ", attempt " + row.attrs.attempt : ""
  const status = http(row) ? ", HTTP " + http(row) : row.status === "error" ? ", error" : ""
  const context = element("span", "sr", row.service + " " + row.kind + ", " + row.name +
    attempt + status + ", starts at " + ms(row.start))
  const track = element("span", "track")
  const bar = element("span", "bar")
  bar.style.left = (row.start / duration) * 100 + "%"
  bar.style.width = (row.duration / duration) * 100 + "%"
  track.append(bar)
  node.append(label, track, element("span", "number", ms(row.duration)), context)
  return node
}

function showInspector(row, button) {
  const selection = byId("selection")
  byId("rows").querySelector('[aria-expanded="true"]')?.setAttribute("aria-expanded", "false")
  const alreadyOpen = selection.previousElementSibling === button && !selection.hidden
  selection.hidden = alreadyOpen
  if (alreadyOpen) return
  button.setAttribute("aria-expanded", "true")
  const title = element("h3", null, row.name)
  const code = http(row)
  const source = element("span", "source", row.service + " " + row.kind)
  if (code) source.append(" · HTTP " + code)
  const attributes = element("dl", "attributes")
  for (const [label, value] of [
    ["Start", row.start], ["End", row.end], ["Own time", row.self], ["Blocking", row.blocking]
  ]) {
    const cell = element("div")
    cell.append(element("dt", null, label), element("dd", null, ms(value)))
    attributes.append(cell)
  }
  selection.replaceChildren(title, source, element("p", null, describe(row)), attributes)
  button.after(selection)
  if (button.getBoundingClientRect().top < 0) button.scrollIntoView({ block: "nearest" })
  else if (selection.getBoundingClientRect().bottom > window.innerHeight) {
    selection.scrollIntoView({ block: "nearest" })
  }
}

function clock() {
  const replay = byId("replay")
  const scrubber = byId("scrubber")
  const marker = byId("playhead")
  let duration
  let targets
  let frame = null
  const note = byId("clock-note")
  const instructions = note.textContent

  function seek(progress) {
    const point = progress * duration
    scrubber.value = Math.round(progress * 1000)
    scrubber.setAttribute("aria-valuetext", ms(point) + " of " + ms(duration))
    byId("elapsed").textContent = ms(point)
    marker.hidden = progress >= 1
    marker.style.setProperty("--position", progress)
    const active = []
    for (const [row, button] of targets) {
      button.classList.toggle("future", progress < 1 && point < row.start)
      const running = progress < 1 && point >= row.start && point < row.end
      button.classList.toggle("running", running)
      if (running && (row.depth === 1 || row.role === "backoff")) active.push(operation(row))
    }
    const message = progress >= 1 ? instructions : "In progress · " + (active.join(", ") || "Gateway")
    if (note.textContent !== message) note.textContent = message
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = null
    replay.classList.remove("pause")
    replay.querySelector("span").textContent = Number(scrubber.value) < 1000 ? "Play" : "Replay"
  }

  replay.addEventListener("click", () => {
    if (frame !== null) return stop()
    const start = performance.now() - (Number(scrubber.value) % 1000) * 4
    replay.classList.add("pause")
    replay.querySelector("span").textContent = "Pause"
    const tick = now => {
      const progress = Math.max(0, Math.min((now - start) / 4000, 1))
      seek(progress)
      if (progress < 1) frame = requestAnimationFrame(tick)
      else stop()
    }
    frame = requestAnimationFrame(tick)
  })
  scrubber.addEventListener("input", () => {
    seek(Number(scrubber.value) / 1000)
    stop()
  })
  return (length, buttons) => {
    duration = length
    targets = buttons
    seek(1)
    stop()
  }
}

function showTrace(trace, analysis, expanded, setClock) {
  const ticks = byId("ticks")
  ticks.replaceChildren()
  for (let i = 0; i <= 4; i++) {
    const value = element("span", null, Math.round(trace.duration * i / 4) + (i === 4 ? " ms" : ""))
    value.style.left = (i * 25) + "%"
    ticks.append(value)
  }
  const expand = byId("expand")
  expand.textContent = expanded ? "Key steps" : "All " + analysis.rows.length + " spans"
  expand.setAttribute("aria-pressed", expanded)
  const rows = byId("rows")
  byId("selection").hidden = true
  const visible = analysis.rows.filter(row => expanded || row.depth <= 2)
  const targets = visible.map(row => {
    const node = drawRow(row, trace.duration)
    node.addEventListener("click", () => showInspector(row, node))
    return [row, node]
  })
  rows.replaceChildren(...targets.map(([, node]) => node), byId("selection"))
  setClock(trace.duration, targets)
}

function diagnose(trace, analysis, answer) {
  const branch = role => analysis.rows.find(row => row.role === role)
  const catalog = branch("catalog")
  const inventory = branch("inventory")
  const tie = inventory.end === catalog.end
  const last = inventory.onPath ? "inventory" : "catalog"
  const right = tie || answer === last
  const result = byId("result")
  const title = tie ? "Both ended together." : right ? "Exactly." : "Look again."
  const message = element("p", right ? "correct" : "wrong")
  message.append(element("strong", null, title))
  message.append(" The catalog finished at " + ms(catalog.end) + " and inventory at " + ms(inventory.end) + ".")
  const wait = branch("backoff")
  const reason = wait
    ? "Inventory returned HTTP 503. After a " + ms(wait.duration) + " wait, the retry " +
      (inventory.onPath ? "finished last." : "finished while the catalog was still reading.")
    : trace.status === 504
      ? "Inventory reached its deadline. The gateway returned HTTP 504 without creating a hold."
      : "The catalog read took " + ms(branch("catalog.read").duration) + ". The checks overlapped for " + ms(analysis.overlap) + "."
  result.replaceChildren(message, element("p", null, right ? reason : "Check the right ends of the two bars, then try again."))
  if (right && wait) {
    const next = element("button", "next", trace.id === "retry" ? "Try the shorter wait" : "Review the slow hold")
    const id = trace.id === "retry" ? "mitigated" : "retry"
    next.addEventListener("click", () => {
      const target = byId(id)
      target.click()
      target.focus()
      target.scrollIntoView({ block: "center" })
    })
    result.append(next)
  }
  for (const button of document.querySelectorAll("[data-answer]")) {
    button.setAttribute("aria-pressed", button.dataset.answer === answer)
    button.classList.toggle("correct", right && button.dataset.answer === answer)
    button.classList.toggle("wrong", !right && button.dataset.answer === answer)
  }
}

function comparison(current, reference, compare) {
  const diffs = byId("diffs")
  const change = compare(current, reference)
  const max = Math.max(current.duration, reference.duration)
  diffs.replaceChildren()
  for (const [label, role, delta] of [
    ["Request", "gateway", change.delta], ["Catalog", "catalog", change.catalog],
    ["Inventory", "inventory", change.inventory]
  ]) {
    const row = element("div", "delta")
    const deltaText = Math.abs(delta) < .1 ? "within 0.1 ms" : ms(Math.abs(delta)) + (delta > 0 ? " longer" : " shorter")
    row.append(element("strong", null, label), element("span", null, deltaText))
    const before = reference.spans.find(s => s.role === role).duration
    const after = current.spans.find(s => s.role === role).duration
    for (const [type, value] of [["Current", after], ["Reference", before]]) {
      const line = element("div", "mini")
      line.style.width = (value / max) * 100 + "%"
      line.title = type + " " + ms(value)
      line.append(element("span", "sr", line.title))
      row.append(line)
    }
    diffs.append(row)
  }
  const [wait, priorWait] = [current, reference].map(t => t.spans.find(s => s.role === "backoff"))
  byId("conclusion").textContent = wait && priorWait
    ? "Both holds succeeded after an HTTP 503. The selected request waited " + ms(wait.duration) + " before retrying. The reference waited " + ms(priorWait.duration) + "."
    : [current, reference].some(t => t.status === 504)
      ? "The timeout ended without a hold. A shorter failure would still leave the book unreserved."
      : "The checks overlap. Their times do not add up to the request time."
}

async function main() {
  const { traces, analyze, compare } = await import("./trace.mjs")
  const records = new Map(traces.map(t => [t.id, t]))
  const maxTime = Math.max(...traces.map(t => t.duration))
  const reference = byId("reference")
  const setClock = clock()
  const state = { trace: null, analysis: null, expanded: false }

  function select(id) {
    const trace = records.get(id)
    const analysis = analyze(trace)
    state.trace = trace
    state.analysis = analysis
    for (const [key, label, title] of cases) {
      byId(key).setAttribute("aria-pressed", key === id)
      if (key === id) {
        byId("title").textContent = title
        byId("announce").textContent = label + ". " + ms(trace.duration) + ". HTTP " + trace.status + "."
      }
    }
    byId("outcome").textContent = trace.status === 201 ? "201 Created" : "504 Timeout"
    byId("outcome").classList.toggle("failed", trace.status !== 201)
    showTrace(trace, analysis, state.expanded, setClock)
    for (const answer of document.querySelectorAll("[data-answer]")) {
      answer.setAttribute("aria-pressed", "false")
      answer.classList.remove("correct", "wrong")
    }
    byId("result").replaceChildren(element("p", null, "Compare the two lookup bars. Select any row to inspect the operation and its timing."))
    reference.replaceChildren()
    for (const [key, label] of cases) {
      if (key !== id) reference.add(new Option(label, key))
    }
    reference.value = ["healthy", "mitigated"].includes(id) ? "retry" : "healthy"
    comparison(trace, records.get(reference.value), compare)
  }

  for (const [key, label] of cases) {
    const trace = records.get(key)
    const button = element("button", "case")
    button.id = key
    button.append(element("strong", null, label), element("span", null, ms(trace.duration)))
    const rule = element("span", "rule")
    rule.style.setProperty("--size", (trace.duration / maxTime) * 100 + "%")
    button.append(rule)
    button.addEventListener("click", () => select(key))
    byId("cases").append(button)
  }
  for (const answer of document.querySelectorAll("[data-answer]")) {
    answer.addEventListener("click", () => diagnose(state.trace, state.analysis, answer.dataset.answer))
  }
  byId("expand").addEventListener("click", () => {
    state.expanded = !state.expanded
    showTrace(state.trace, state.analysis, state.expanded, setClock)
  })
  reference.addEventListener("change", () => comparison(state.trace, records.get(reference.value), compare))
  byId("reset").addEventListener("click", () => {
    state.expanded = false
    select("retry")
    byId("announce").textContent = "Reset to Slow hold."
  })
  byId("guide").addEventListener("click", () => byId("help").showModal())
  byId("download").addEventListener("click", () => {
    const link = element("a")
    link.download = "tracetide-" + state.trace.id + ".json"
    link.href = URL.createObjectURL(new Blob([JSON.stringify(state.trace, null, 2)], { type: "application/json" }))
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  })
  select("retry")
  byId("guide").hidden = byId("lab").hidden = false
}

byId("loading").hidden = false
main().catch(() => { byId("failure").hidden = false })
  .finally(() => { byId("loading").hidden = true })
