import { zh, t } from "../locale.js"

const byId = id => document.getElementById(id)
const ms = n => n > 0 && n < .05 ? "<0.1 ms" : n.toFixed(1) + " ms"
const http = row => row.attrs["http.response.status_code"]

const cases = [
  ["healthy", t("Healthy", "正常预约"), t("How does a book hold work?", "图书预约怎么运作？")],
  ["retry", t("Slow hold", "预约缓慢"), t("Why was this book hold slow?", "预约图书为何这么慢？")],
  ["mitigated", t("Shorter wait", "缩短等待"), t("Did a shorter retry help?", "早点重试有用吗？")],
  ["catalog", t("Late read", "书目延迟"), t("What delayed this book lookup?", "查书时哪一步最慢？")],
  ["timeout", t("Timeout", "预约超时"), t("Why did this hold fail?", "这次预约为何失败？")]
]

const services = { gateway: "网关", inventory: "库存服务", catalog: "书目服务" }
const kinds = { server: "服务端", client: "客户端", internal: "内部操作" }
const names = {
  "Check inventory": "查询库存",
  "Check catalog": "查询书目",
  "Check shelf": "检查书架",
  "Read catalog": "读取书目",
  "Confirm hold": "确认预约",
  "Retry backoff": "重试等待"
}
const sourceOf = row => zh ? services[row.service] + " · " + kinds[row.kind] : row.service + " " + row.kind
const spanName = row => zh ? names[row.name] ?? row.name : row.name

function element(tag, style, text) {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text !== undefined) node.textContent = text
  return node
}

function describe(row) {
  if (row.role === "gateway") return http(row) === 201
    ? t("The gateway returned a success response after both checks.", "两项查询都完成后，网关返回预约成功的响应。")
    : t("The gateway returned a timeout and did not confirm the hold.", "网关返回超时响应，未能确认预约。")
  if (row.role === "catalog") return t("This branch checks the library record for the requested book.", "这个分支核对这本书的书目记录。")
  if (row.role === "inventory") return row.status === "error"
    ? t("The inventory service could not confirm a copy before the deadline.", "库存服务未能在时限内确认是否有书可借。")
    : t("This branch checks for an available copy. Its duration includes any retries.", "这个分支检查是否有书可借。耗时包括所有重试。")
  if (row.role === "backoff") return row.attrs.retry_policy === "fixed"
    ? t(`The gateway waited a fixed ${row.attrs.delay_ms} ms before trying inventory again.`, `网关按固定时长等待 ${row.attrs.delay_ms} ms 后，再次查询库存。`)
    : t(`The gateway used the service’s ${row.attrs.delay_ms} ms retry hint.`, `网关按库存服务的建议，等待 ${row.attrs.delay_ms} ms 后重试。`)
  if (row.role === "confirm") return t("The gateway confirmed the hold after both lookups succeeded.", "两项查询都成功后，网关确认了预约。")
  if (row.attrs.retry_hint_ms) return t(
    `The inventory service suggested waiting ${row.attrs.retry_hint_ms} ms before the next attempt.`,
    `库存服务建议等待 ${row.attrs.retry_hint_ms} ms 后再试。`
  )
  if (http(row) === 503) return t("Inventory was temporarily unavailable. The gateway retried the lookup.", "库存服务暂时不可用，网关重试了这次查询。")
  if (http(row) === 504) return t("The inventory lookup reached its deadline.", "库存查询超时。")
  if (row.kind === "client") return t("The gateway measured the call including the round trip.", "网关记录的调用耗时包含了请求和响应的往返时间。")
  if (row.kind === "server") return t("The service measured the work it did to answer the call.", "服务端记录了处理这次调用所花的时间。")
  if (row.attrs.deadline_ms) return t(`The local service imposed a ${row.attrs.deadline_ms} ms deadline.`, `本地服务的超时时限为 ${row.attrs.deadline_ms} ms。`)
  return t(`This local service includes a controlled ${row.attrs.delay_ms} ms delay.`, `本地服务为实验设置了 ${row.attrs.delay_ms} ms 的延迟。`)
}

function operation(row) {
  const { role, kind, attrs } = row
  if (role === "inventory") return t("Inventory", "库存")
  if (role === "catalog") return t("Catalog", "书目")
  if (role === "backoff") return t("Retry wait", "重试等待")
  if (role === "catalog.client") return "GET /catalog"
  if (kind === "server" && role !== "gateway") return t("Receive call", "接收调用")
  if (kind === "client") return t("Call " + attrs.attempt, "调用 " + attrs.attempt)
  return spanName(row)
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
  const attempt = row.attrs.attempt ? t(", attempt " + row.attrs.attempt, "，第 " + row.attrs.attempt + " 次尝试") : ""
  const status = http(row) ? t(", HTTP ", "，HTTP ") + http(row) : row.status === "error" ? t(", error", "，出错") : ""
  const context = element("span", "sr", sourceOf(row) + t(", ", "，") + spanName(row) +
    attempt + status + t(", starts at ", "，开始时间 ") + ms(row.start))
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
  const title = element("h3", null, spanName(row))
  const code = http(row)
  const source = element("span", "source", sourceOf(row))
  if (code) source.append(" · HTTP " + code)
  const attributes = element("dl", "attributes")
  for (const [label, value] of [
    [t("Start", "开始"), row.start], [t("End", "结束"), row.end],
    [t("Own time", "自身耗时"), row.self], [t("Blocking", "阻塞时间"), row.blocking]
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
    scrubber.setAttribute("aria-valuetext", ms(point) + t(" of ", "，共 ") + ms(duration))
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
    const message = progress >= 1 ? instructions : t("In progress · ", "进行中 · ") + (active.join(t(", ", "、")) || t("Gateway", "网关"))
    if (note.textContent !== message) note.textContent = message
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = null
    replay.classList.remove("pause")
    replay.querySelector("span").textContent = Number(scrubber.value) < 1000 ? t("Play", "播放") : t("Replay", "回放")
  }

  replay.addEventListener("click", () => {
    if (frame !== null) return stop()
    const start = performance.now() - (Number(scrubber.value) % 1000) * 4
    replay.classList.add("pause")
    replay.querySelector("span").textContent = t("Pause", "暂停")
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
  expand.textContent = expanded ? t("Key steps", "关键步骤") : t(`All ${analysis.rows.length} spans`, `全部 ${analysis.rows.length} 步`)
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
  const title = tie ? t("Both ended together.", "两项同时完成。") : right ? t("Exactly.", "答对了。") : t("Look again.", "再看看。")
  const message = element("p", right ? "correct" : "wrong")
  message.append(element("strong", null, title))
  message.append(t(
    ` The catalog finished at ${ms(catalog.end)} and inventory at ${ms(inventory.end)}.`,
    `书目查询在 ${ms(catalog.end)} 时完成，库存查询在 ${ms(inventory.end)} 时完成。`
  ))
  const wait = branch("backoff")
  let reason
  if (!right) {
    reason = t("Check the right ends of the two bars, then try again.", "比较两根色条的右端，再试一次。")
  } else if (wait) {
    reason = t(
      `Inventory returned HTTP 503. After a ${ms(wait.duration)} wait, the retry `,
      `库存服务返回 HTTP 503。网关等待 ${ms(wait.duration)} 后重试，`
    ) + (inventory.onPath
      ? t("finished last.", "因此库存查询最后完成。")
      : t("finished while the catalog was still reading.", "重试完成时书目查询仍在进行。"))
  } else if (trace.status === 504) {
    reason = t(
      "Inventory reached its deadline. The gateway returned HTTP 504 without creating a hold.",
      "库存查询超时，网关返回 HTTP 504，预约未成功。"
    )
  } else {
    const time = ms(branch("catalog.read").duration)
    reason = t(
      `The catalog read took ${time}. The checks overlapped for ${ms(analysis.overlap)}.`,
      `读取书目耗时 ${time}，两项查询重叠了 ${ms(analysis.overlap)}。`
    )
  }
  result.replaceChildren(message, element("p", null, reason))
  if (right && wait) {
    const next = element("button", "next", trace.id === "retry" ? t("Try the shorter wait", "试试「缩短等待」") : t("Review the slow hold", "回看「预约缓慢」"))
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
    [t("Request", "请求"), "gateway", change.delta], [t("Catalog", "书目"), "catalog", change.catalog],
    [t("Inventory", "库存"), "inventory", change.inventory]
  ]) {
    const row = element("div", "delta")
    const time = ms(Math.abs(delta))
    const deltaText = Math.abs(delta) < .1 ? t("within 0.1 ms", "相差不到 0.1 ms")
      : delta > 0 ? t(time + " longer", "多用 " + time) : t(time + " shorter", "节省 " + time)
    row.append(element("strong", null, label), element("span", null, deltaText))
    const before = reference.spans.find(s => s.role === role).duration
    const after = current.spans.find(s => s.role === role).duration
    for (const [type, value] of [[t("Current", "当前"), after], [t("Reference", "参照"), before]]) {
      const line = element("div", "mini")
      line.style.width = (value / max) * 100 + "%"
      line.title = type + " " + ms(value)
      line.append(element("span", "sr", line.title))
      row.append(line)
    }
    diffs.append(row)
  }
  const [wait, priorWait] = [current, reference].map(trace => trace.spans.find(s => s.role === "backoff"))
  byId("conclusion").textContent = wait && priorWait
    ? t(
        `Both holds succeeded after an HTTP 503. The selected request waited ${ms(wait.duration)} before retrying. The reference waited ${ms(priorWait.duration)}.`,
        `两次预约都在遇到 HTTP 503 后重试成功。重试前，当前请求等了 ${ms(wait.duration)}，参照请求等了 ${ms(priorWait.duration)}。`
      )
    : [current, reference].some(trace => trace.status === 504)
      ? t("The timeout ended without a hold. A shorter failure would still leave the book unreserved.", "超时的请求未能预约图书。即使更快返回失败，也没有预约成功。")
      : t("The checks overlap. Their times do not add up to the request time.", "两项查询有重叠，不能把它们的耗时相加当作请求总耗时。")
}

async function main() {
  const { traces, analyze, compare } = await import("./trace.mjs")
  const records = new Map(traces.map(trace => [trace.id, trace]))
  const maxTime = Math.max(...traces.map(trace => trace.duration))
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
        byId("announce").textContent = t(
          `${label}. ${ms(trace.duration)}. HTTP ${trace.status}.`,
          `${label}，耗时 ${ms(trace.duration)}，HTTP ${trace.status}。`
        )
      }
    }
    byId("outcome").textContent = trace.status === 201 ? t("201 Created", "201 已预约") : t("504 Timeout", "504 超时")
    byId("outcome").classList.toggle("failed", trace.status !== 201)
    showTrace(trace, analysis, state.expanded, setClock)
    for (const answer of document.querySelectorAll("[data-answer]")) {
      answer.setAttribute("aria-pressed", "false")
      answer.classList.remove("correct", "wrong")
    }
    byId("result").replaceChildren(element("p", null, t(
      "Compare the two lookup bars. Select any row to inspect the operation and its timing.",
      "比较书目和库存查询的两根色条。点任意一行，查看操作和耗时。"
    )))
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
    byId("announce").textContent = t("Reset to Slow hold.", "已重置为「预约缓慢」。")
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
main()
  .catch(() => {
    byId("failure").querySelector("a").search = location.search
    byId("failure").hidden = false
  })
  .finally(() => {
    byId("loading").hidden = true
    document.querySelector("main").dataset.demoReady = ""
  })
