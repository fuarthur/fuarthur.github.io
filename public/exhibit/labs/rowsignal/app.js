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

const issues = {
  UNKNOWN_ORIGIN: "Unknown departure dock",
  UNKNOWN_DESTINATION: "Unknown arrival dock",
  INVALID_TIME: "Unreadable time",
  INVALID_DURATION: "Arrival before departure"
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
  if (row.status === "duplicate") return element("span", "badge duplicate", icon("copy"), "Duplicate")
  if (row.status === "quarantine") return element("span", "badge warning", icon("flag"), "Flagged")
  return element("span", "badge counted", icon("tick"), row.corrected ? "Corrected" : "Counted")
}

const sourceName = row => row.source + ", line " + row.line
const tripCount = count => count + (count === 1 ? " trip" : " trips")
const tripLabel = row => "Trip " + row.trip
const isFlagged = row => row.status === "quarantine"

function start(lab) {
  let state = lab.state()
  let reviewId = state.rows.find(isFlagged).id
  let dock = null
  let filter = "all"

  const station = id => state.stations.find(place => place.id === id)
  const dockName = id => station(id)?.name ?? id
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
      element("b", "amount"), " ", element("span", "station-name", place.name), element("span", "sr"))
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
      marker.querySelector(".sr").textContent = place.accepted === 1 ? " departure" : " departures"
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
      element("h3", "", "Original CSV line"),
      element("code", "csv", line)
    )
    if (row.status === "duplicate") {
      const first = record(row.duplicateOf)
      detail.append(element("p", "", "The same trip ID already appears in " + sourceName(first) +
        ". Only that earlier row counts."))
      detail.append(button("outline", () => openRow(first), "Inspect first record"))
    } else {
      if (row.status === "accepted") {
        detail.append(element("p", "", dockName(row.origin) + " gets one departure and " +
          row.minutes + " ride minutes for this trip to " + dockName(row.destination) + "."))
      } else detail.append(element("p", "", row.reason + " This trip is excluded from all dock counts."))
      if (row.fix) {
        detail.append(element("p", "", row.fix.detail))
        detail.append(button("primary", () => {
          modal.close()
          reviewId = row.id
          dock = null
          drawMap()
          drawInspector()
          focusPanel()
        }, row.corrected ? "View correction" : "Review issue"))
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
        element("span", "ride", element("b", "", row.start + " to " + dockName(row.destination)),
          element("span", "ref", row.trip + " in " + sourceName(row))),
        element("span", "time", row.minutes + " min"), icon("right")))
    }
    panel.replaceChildren(
      element("div", "panel-head", element("h2", "", place.name), element("span", "dock-id", place.id)),
      element("p", "dock-total", tripCount(place.accepted) + " departing here, " + place.minutes + " ride minutes."),
      list,
      button("outline", () => trace(null), icon("left"), "Review queue"))
  }

  function review(row, pending) {
    const { field, value, detail } = row.fix
    const source = button("file-link", () => openRow(row), sourceName(row))
    const change = element("div", "change",
      element("div", "", element("span", "", "Original"), element("s", "", row.original[field])),
      icon("arrow"),
      element("div", "", element("span", "", row.corrected ? "Corrected" : "Suggested"), element("b", "", value)))
    panel.replaceChildren(
      element("div", "panel-head", element("h2", "", "Review queue"),
        pending.length ? element("span", "badge warning", icon("flag"), pending.length + " flagged") :
          element("span", "badge counted", icon("tick"), "All reviewed")),
      element("div", "row-ref", element("b", "", tripLabel(row)), source),
      element("h3", "", row.corrected ? "Trip counted at " + dockName(row.origin) : issues[row.code]),
      element("p", "reason", row.corrected ? row.start + " to " + row.end + ", " + row.minutes + " minutes." : row.reason),
      change,
      element("p", "evidence", detail)
    )
    const next = pending.find(item => item.id > row.id) ?? pending[0]
    const advance = () => {
      reviewId = next.id
      drawInspector()
      focusPanel()
    }
    if (row.corrected) {
      const action = next
        ? button("primary", advance, "Next issue", icon("right"))
        : button("primary", () => trace(row.origin), "Trace " + dockName(row.origin) + " trips", icon("marker"))
      panel.append(action, button("secondary", () => amend(row), icon("undo"), "Undo correction"))
    } else {
      panel.append(button("primary", () => amend(row), icon("tick"), "Apply correction"))
      if (pending.length > 1) panel.append(button("secondary", advance, "Next issue", icon("right")))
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
      open.setAttribute("aria-label", "Inspect " + row.trip + " in " + sourceName(row))
      const tr = element("tr", "",
        element("th", "", open), stop(row.origin, row.start), stop(row.destination, row.end),
        element("td", "duration", row.minutes == null ? "—" : row.minutes + " min"),
        element("td", "status", badge(row)),
        element("td", "file", sourceName(row)),
        element("td", "chevron", icon("right")))
      tr.firstChild.scope = "row"
      tr.addEventListener("click", event => { if (!open.contains(event.target)) openRow(row) })
      body.append(tr)
    }
    $(".empty").textContent = "All flagged rows have been corrected."
    $(".empty").hidden = rows.length > 0
    $("table").hidden = !rows.length
    return rows.length
  }

  function update() {
    drawMap()
    drawInspector()
    drawLedger()
    $("#batch span").textContent = state.late ? "Replay batch" : "Load late batch"
    $("#batch use").setAttribute("href", state.late ? "#replay-icon" : "#add")
  }

  function amend(row) {
    state = row.corrected ? lab.undo(row.id) : lab.correct(row.id)
    update()
    const origin = row.fix.field === "origin" ? row.fix.value : row.origin
    markers.get(origin).classList.add("changed")
    const place = station(origin)
    $("#hint").textContent = tripLabel(row) + (row.corrected ? " flagged." : " corrected.") +
      " " + place.name + " now has " + tripCount(place.accepted) + ". " +
      state.totals.accepted + " trips count in total."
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
      $("#hint").textContent = "Loaded " + incoming.length + " late rows. " +
        (state.totals.accepted - old.totals.accepted) + " more trips count. Replay the batch to check for duplicates."
    } else {
      $("#hint").textContent = "Replayed both files. " + old.totals.accepted + " counted trips before, " +
        state.totals.accepted + " after. " + state.totals.rows + " source rows."
    }
    update()
  }

  function showOriginal() {
    reviewId = state.rows.find(isFlagged).id
    dock = null
    filter = "all"
    $("#hint").textContent = "Only " + state.totals.accepted + " of " + state.totals.rows +
      " sample rows count as trips. Fix a flagged row or load the late batch."
    update()
  }

  for (const marker of markers.values()) marker.onanimationend = () => marker.classList.remove("changed")
  $("#reset").onclick = () => {
    state = lab.reset()
    showOriginal()
    announce("Reset to the original sample.")
  }
  $("#export").onclick = () => {
    download("rowsignal-audit.csv", lab.csv(), "text/csv;charset=utf-8")
    announce("Exported all " + state.totals.rows + " source rows.")
  }
  $("#save-db").onclick = () => download("rowsignal.sqlite", lab.database(), "application/vnd.sqlite3")
  $("#sql-dialog code").textContent = lab.sql
  $("#sql").disabled = false
  $("#sql").onclick = () => $("#sql-dialog").showModal()
  for (const close of document.querySelectorAll("dialog .icon")) close.onclick = () => close.closest("dialog").close()
  for (const node of document.querySelectorAll("[data-filter]")) {
    node.onclick = () => {
      filter = node.dataset.filter
      announce(drawLedger() + " source rows shown.")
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
  $("#hint").textContent = "The sample could not open."
  $("#error").hidden = false
  $("#error").textContent = "Check your connection and reload in a browser with WebAssembly enabled."
}
