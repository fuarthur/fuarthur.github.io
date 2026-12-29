import { t, zh } from "../locale.js"

const $ = selector => document.querySelector(selector)

function element(tag, style, ...content) {
  const node = document.createElement(tag)
  node.className = style
  node.append(...content)
  return node
}

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  const use = document.createElementNS(svg.namespaceURI, "use")
  use.setAttribute("href", "#" + name)
  svg.setAttribute("aria-hidden", "true")
  svg.append(use)
  return svg
}

function button(style, onClick, ...content) {
  const node = element("button", style, ...content)
  node.addEventListener("click", onClick)
  return node
}

const docks = {
  LIB: [147, 165], GYM: [144, 349], ENG: [689, 145],
  ART: [665, 349], HALL: [414, 97], QUAD: [398, 274]
}

const bends = {
  "GYM-LIB": [20, 243], "ENG-HALL": [595, 31],
  "ART-QUAD": [565, 224], "ENG-LIB": [438, 286],
  "GYM-HALL": [224, 112], "ART-GYM": [427, 493],
  "LIB-QUAD": [278, 339], "ART-ENG": [823, 241],
  "HALL-QUAD": [529, 196], "ENG-GYM": [489, 416],
  "ART-LIB": [540, 161], "HALL-LIB": [229, 51]
}

const stationNames = {
  LIB: "图书馆", GYM: "体育中心", ENG: "工程楼",
  ART: "美术馆", HALL: "宿舍楼", QUAD: "中心广场"
}

const issues = {
  UNKNOWN_ORIGIN: t("Unknown departure dock", "找不到出发站点"),
  UNKNOWN_DESTINATION: t("Unknown arrival dock", "找不到到达站点"),
  INVALID_TIME: t("Unreadable time", "时间格式有误"),
  INVALID_DURATION: t("Arrival before departure", "到达时间早于出发时间")
}

const evidence = {
  R105: "开锁记录显示，这辆单车当时在图书馆（LIB）。",
  R107: "还车凭证上的时间是 09:08，晚于出发时间 08:54。",
  R110: "还车记录显示，这辆单车停在中心广场（QUAD）。",
  R114: "图书馆站点记录的还车时间是 09:40。"
}

function reason(row) {
  if (!zh) return row.reason
  switch (row.code) {
    case "UNKNOWN_ORIGIN": return `没有编号为 ${row.origin} 的站点。`
    case "UNKNOWN_DESTINATION": return `没有编号为 ${row.destination} 的站点。`
    case "INVALID_TIME": return "请使用 HH:MM 格式的有效时间。"
    case "INVALID_DURATION": return "到达时间必须晚于出发时间。"
    case "TRIP_CONFLICT": return "行程详情与先前的记录不符。"
    default: return row.reason
  }
}

function midpoint([x1, y1], [x2, y2]) {
  return [(x1 + x2) / 2, (y1 + y2) / 2]
}

function download(name, content, type) {
  const link = document.createElement("a")
  link.download = name
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1500)
}

function badge(row) {
  if (row.status === "duplicate") return element("span", "badge duplicate", icon("copy"), t("Duplicate", "重复"))
  if (row.status === "quarantine") return element("span", "badge warning", icon("flag"), t("Flagged", "待核查"))
  return element("span", "badge counted", icon("tick"), row.corrected ? t("Corrected", "已修正") : t("Counted", "已计入"))
}

const sourceName = row => t(`${row.source}, line ${row.line}`, `${row.source} 第 ${row.line} 行`)
const tripCount = count => count + (count === 1 ? " trip" : " trips")
const tripLabel = row => t("Trip ", "行程 ") + row.trip
const rideTime = minutes => minutes + t(" min", " 分钟")
const fixDetail = row => t(row.fix.detail, evidence[row.trip] ?? row.fix.detail)
const isFlagged = row => row.status === "quarantine"

function start(lab) {
  let state = lab.state()
  let reviewId = state.rows.find(isFlagged).id
  let dock = null
  let filter = "all"

  const station = id => state.stations.find(place => place.id === id)
  const dockName = id => (zh ? stationNames[id] : station(id)?.name) ?? id
  const record = id => state.rows.find(row => row.id === id)
  const panel = $("#inspector")
  const modal = $("#row-dialog")
  const markers = new Map()

  function announce(text) {
    $("#announcement").textContent = text
  }

  function focusPanel() {
    panel.focus({ preventScroll: true })
    panel.scrollIntoView({ block: "nearest" })
  }

  function trace(id) {
    const oldDock = dock
    dock = id
    drawMap()
    drawInspector()
    if (dock) focusPanel()
    else markers.get(oldDock).focus()
  }

  for (const place of state.stations) {
    const [x, y] = docks[place.id]
    const marker = button("station", () => trace(dock === place.id ? null : place.id),
      element("b", "amount"), " ", element("span", "station-name", dockName(place.id)))
    marker.dataset.station = place.id
    marker.style.left = x / 840 * 100 + "%"
    marker.style.top = y / 492 * 100 + "%"
    marker.setAttribute("aria-controls", "inspector")
    markers.set(place.id, marker)
    $("#stations").append(marker)
  }

  function drawMap() {
    $("#accepted").textContent = state.totals.accepted
    for (const place of state.stations) {
      const marker = markers.get(place.id)
      marker.querySelector("b").textContent = place.accepted
      marker.setAttribute("aria-label", t(
        `${place.accepted} ${place.name} ${place.accepted === 1 ? "departure" : "departures"}`,
        `${dockName(place.id)}，出发 ${place.accepted} 趟`
      ))
      marker.setAttribute("aria-pressed", place.id === dock)
    }
    const routes = $(".routes")
    routes.replaceChildren()
    for (const row of state.rows) {
      if (row.status !== "accepted" || (dock && row.origin !== dock)) continue
      const key = [row.origin, row.destination].sort().join("-")
      const start = docks[row.origin]
      const end = docks[row.destination]
      const bend = bends[key] ?? midpoint(start, end)
      const control = midpoint(start, bend)
      const center = midpoint(control, midpoint(bend, end))
      const line = document.createElementNS(routes.namespaceURI, "path")
      line.setAttribute("d", "M " + start + " Q " + control + " " + center + " T " + end)
      line.setAttribute("marker-mid", "url(#direction)")
      routes.append(line)
    }
    routes.classList.toggle("tracing", Boolean(dock))
  }

  function openRow(row) {
    $("#row-title").textContent = tripLabel(row)
    const detail = $("#detail")
    const raw = row.original
    const line = [row.trip, raw.origin, raw.destination, raw.start, raw.end].join(",")
    detail.replaceChildren(
      element("p", "row-ref", badge(row), sourceName(row)),
      element("h3", "", t("Original CSV line", "CSV 原始行")),
      element("code", "csv", line)
    )
    if (row.status === "duplicate") {
      const first = record(row.duplicateOf)
      detail.append(element("p", "", t(
        `The same trip ID already appears in ${sourceName(first)}. Only that earlier row counts.`,
        `${sourceName(first)} 已有相同的行程编号，只计入较早的那条记录。`
      )))
      detail.append(button("outline", () => openRow(first), t("Inspect first record", "查看首次记录")))
    } else {
      if (row.status === "accepted") {
        const from = dockName(row.origin)
        const to = dockName(row.destination)
        detail.append(element("p", "", t(
          `${from} gets one departure and ${row.minutes} ride minutes for this trip to ${to}.`,
          `这趟从${from}到${to}的行程，为${from}计入 1 次出发和 ${row.minutes} 分钟骑行时间。`
        )))
      } else {
        detail.append(element("p", "", reason(row) + t(" This trip is excluded from all dock counts.", "这趟行程不计入任何站点的统计。")))
      }
      if (row.fix) {
        detail.append(element("p", "", fixDetail(row)))
        detail.append(button("primary", () => {
          modal.close()
          reviewId = row.id
          dock = null
          drawMap()
          drawInspector()
          focusPanel()
        }, row.corrected ? t("View correction", "查看修正") : t("Review issue", "核查问题")))
      }
    }
    if (!modal.open) modal.showModal()
    else modal.querySelector("button").focus()
  }

  function dockDetails() {
    const place = station(dock)
    const departures = state.rows.filter(row => row.status === "accepted" && row.origin === dock)
    const list = element("div", "departures")
    for (const row of departures) {
      list.append(button("departure", () => openRow(row),
        element("span", "ride", element("b", "", row.start + t(" to ", " 前往") + dockName(row.destination)),
          element("span", "ref", row.trip + t(" in ", " · ") + sourceName(row))),
        element("span", "time", rideTime(row.minutes)), icon("right")))
    }
    panel.replaceChildren(
      element("div", "panel-head", element("h2", "", dockName(dock)), element("span", "dock-id", place.id)),
      element("p", "dock-total", t(
        `${tripCount(place.accepted)} departing here, ${place.minutes} ride minutes.`,
        `本站出发 ${place.accepted} 趟，共骑行 ${place.minutes} 分钟。`
      )),
      list,
      button("outline", () => trace(null), icon("left"), t("Review queue", "核查队列")))
  }

  function review(row, pending) {
    const { field, value } = row.fix
    const source = button("file-link", () => openRow(row), sourceName(row))
    const change = element("div", "change",
      element("div", "", element("span", "", t("Original", "原值")), element("s", "", row.original[field])),
      icon("arrow"),
      element("div", "", element("span", "", row.corrected ? t("Corrected", "已修正") : t("Suggested", "建议值")), element("b", "", value)))
    panel.replaceChildren(
      element("div", "panel-head", element("h2", "", t("Review queue", "核查队列")),
        pending.length ? element("span", "badge warning", icon("flag"), pending.length + t(" flagged", " 条待核查")) :
          element("span", "badge counted", icon("tick"), t("All reviewed", "已全部核查"))),
      element("div", "row-ref", element("b", "", tripLabel(row)), source),
      element("h3", "", row.corrected ? t("Trip counted at ", "已计入出发站点 ") + dockName(row.origin) : issues[row.code]),
      element("p", "reason", row.corrected ? t(
        `${row.start} to ${row.end}, ${row.minutes} minutes.`,
        `${row.start} 至 ${row.end}，骑行 ${row.minutes} 分钟。`
      ) : reason(row)),
      change,
      element("p", "evidence", fixDetail(row))
    )
    const next = pending.find(item => item.id > row.id) ?? pending[0]
    const advance = () => {
      reviewId = next.id
      drawInspector()
      focusPanel()
    }
    if (row.corrected) {
      const action = next
        ? button("primary", advance, t("Next issue", "下一条"), icon("right"))
        : button("primary", () => trace(row.origin), t(
          `Trace ${dockName(row.origin)} trips`, `查看${dockName(row.origin)}的出发记录`
        ), icon("marker"))
      panel.append(action, button("secondary", () => amend(row), icon("undo"), t("Undo correction", "撤销修正")))
    } else {
      panel.append(button("primary", () => amend(row), icon("tick"), t("Apply correction", "应用修正")))
      if (pending.length > 1) panel.append(button("secondary", advance, t("Next issue", "下一条"), icon("right")))
    }
  }

  function drawInspector() {
    if (dock) dockDetails()
    else review(record(reviewId), state.rows.filter(isFlagged))
    panel.querySelector("h2").id = "inspector-title"
  }

  function drawLedger() {
    const totals = state.totals
    $("#row-count").textContent = totals.rows
    $("#trips").textContent = totals.accepted
    $("#quarantine").textContent = totals.quarantine
    $("#duplicates").textContent = totals.duplicate
    for (const node of document.querySelectorAll("[data-filter]")) {
      node.setAttribute("aria-pressed", node.dataset.filter === filter)
    }
    const rows = state.rows.filter(row => filter === "all" || row.status === filter)
    const stop = (name, time) => element("td", "stop", dockName(name), element("span", "", time))
    const body = $("tbody")
    body.replaceChildren()
    for (const row of rows) {
      const open = button("row-button", () => openRow(row), row.trip)
      open.setAttribute("aria-label", t(
        `Inspect ${row.trip} in ${sourceName(row)}`, `查看 ${sourceName(row)} 的行程 ${row.trip}`
      ))
      const tr = element("tr", "",
        element("th", "", open), stop(row.origin, row.start), stop(row.destination, row.end),
        element("td", "duration", row.minutes == null ? "—" : rideTime(row.minutes)),
        element("td", "status", badge(row)),
        element("td", "file", sourceName(row)),
        element("td", "chevron", icon("right")))
      tr.firstChild.scope = "row"
      tr.addEventListener("click", event => { if (!open.contains(event.target)) openRow(row) })
      body.append(tr)
    }
    $(".empty").textContent = t("All flagged rows have been corrected.", "待核查的记录已全部修正。")
    $(".empty").hidden = rows.length > 0
    $("table").hidden = !rows.length
    return rows.length
  }

  function update() {
    drawMap()
    drawInspector()
    drawLedger()
    $("#batch span").textContent = state.late ? t("Replay batch", "重新导入") : t("Load late batch", "导入迟到数据")
    $("#batch use").setAttribute("href", state.late ? "#replay-icon" : "#add")
  }

  function amend(row) {
    state = row.corrected ? lab.undo(row.id) : lab.correct(row.id)
    update()
    const origin = row.fix.field === "origin" ? row.fix.value : row.origin
    markers.get(origin).classList.add("changed")
    const place = station(origin)
    $("#hint").textContent = t(
      `${tripLabel(row)} ${row.corrected ? "flagged" : "corrected"}. ${place.name} now has ${tripCount(place.accepted)}. ${state.totals.accepted} trips count in total.`,
      `行程 ${row.trip} ${row.corrected ? "已恢复为待核查" : "已修正"}。${dockName(origin)}出发 ${place.accepted} 趟，所有站点共计 ${state.totals.accepted} 趟。`
    )
    focusPanel()
  }

  $("#batch").onclick = () => {
    const old = state
    state = lab.replay()
    if (!old.late) {
      const incoming = state.rows.filter(row => !old.rows.some(prev => prev.id === row.id))
      const next = incoming.find(isFlagged)
      if (next) {
        reviewId = next.id
        dock = null
      }
      const added = state.totals.accepted - old.totals.accepted
      $("#hint").textContent = t(
        `Loaded ${incoming.length} late rows. ${added} more trips count. Replay the batch to check for duplicates.`,
        `已导入 ${incoming.length} 条迟到记录，新增 ${added} 趟行程。再导入一次，看看会不会重复计数。`
      )
    } else {
      $("#hint").textContent = t(
        `Replayed both files. ${old.totals.accepted} counted trips before, ${state.totals.accepted} after. ${state.totals.rows} source rows.`,
        `已重新导入两个文件。导入前计入 ${old.totals.accepted} 趟，导入后计入 ${state.totals.accepted} 趟。共有 ${state.totals.rows} 条原始记录。`
      )
    }
    update()
  }

  function showOriginal() {
    reviewId = state.rows.find(isFlagged).id
    dock = null
    filter = "all"
    $("#hint").textContent = t(
      `Only ${state.totals.accepted} of ${state.totals.rows} sample rows count as trips. Fix a flagged row or load the late batch.`,
      `${state.totals.rows} 条示例记录中，只有 ${state.totals.accepted} 趟计入统计。试试修正一条待核查记录，或导入迟到数据。`
    )
    update()
  }

  for (const marker of markers.values()) marker.onanimationend = () => marker.classList.remove("changed")
  $("#reset").onclick = () => {
    state = lab.reset()
    showOriginal()
    announce(t("Reset to the original sample.", "已恢复原始示例。"))
  }
  $("#export").onclick = () => {
    download("rowsignal-audit.csv", lab.csv(), "text/csv;charset=utf-8")
    announce(t(`Exported all ${state.totals.rows} source rows.`, `已导出全部 ${state.totals.rows} 条原始记录。`))
  }
  $("#save-db").onclick = () => download("rowsignal.sqlite", lab.database(), "application/vnd.sqlite3")
  $("#sql-dialog code").textContent = lab.sql
  $("#sql").disabled = false
  $("#sql").onclick = () => $("#sql-dialog").showModal()
  for (const close of document.querySelectorAll("dialog .icon")) close.onclick = () => close.closest("dialog").close()
  for (const node of document.querySelectorAll("[data-filter]")) {
    node.onclick = () => {
      filter = node.dataset.filter
      const count = drawLedger()
      announce(t(`${count} source rows shown.`, `已显示 ${count} 条原始记录。`))
    }
  }
  showOriginal()
  $(".actions").hidden = false
  $("#workbench").hidden = false
}

try {
  const { openLab } = await import("./lab.js")
  start(await openLab())
} catch {
  $("#hint").textContent = t("The sample could not open.", "无法打开示例数据。")
  $("#error").hidden = false
  $("#error").textContent = t("Check your connection and reload in a browser with WebAssembly enabled.",
    "请检查网络连接，确认浏览器已启用 WebAssembly，然后刷新页面。")
}
document.querySelector("main").dataset.demoReady = ""
