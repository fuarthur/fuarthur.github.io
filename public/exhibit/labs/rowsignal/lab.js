const assets = [
  "sql/schema.sql", "sql/transform.sql",
  "data/stations.json", "data/evidence.json", "data/morning.csv", "data/late.csv"
]

export async function readAssets(read) {
  const [schema, transform, stations, evidence, morning, late] = await Promise.all(assets.map(read))
  return { schema, transform, stations: JSON.parse(stations), evidence: JSON.parse(evidence), morning, late }
}

export async function openLab() {
  const asset = path => new URL(path, import.meta.url).href
  const [SQL, files] = await Promise.all([
    globalThis.initSqlJs({ locateFile: asset }),
    readAssets(async path => {
      const response = await fetch(asset(path))
      if (!response.ok) throw new Error(`Could not load ${path}.`)
      return response.text()
    })
  ])
  return createLab(SQL, files)
}

function insertFile(db, source, csv, offset) {
  const [header, ...rows] = csv.replace(/\r?\n$/, "").split(/\r?\n/)
  if (header !== "trip,origin,destination,start,end" || !rows.length) {
    throw new Error(`Check the header and rows in ${source}.`)
  }
  rows.forEach((row, index) => {
    const cells = row.split(",")
    if (cells.length !== 5 || row.includes('"')) {
      throw new Error(`Expected five unquoted fields in ${source}, line ${index + 2}.`)
    }
    db.run(`INSERT INTO raw_trip (id, source, line, trip, origin, destination, start, end)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (source, line) DO NOTHING`,
      [offset + index + 1, source, index + 2, ...cells])
  })
  const count = db.exec("SELECT count(*) FROM raw_trip WHERE source = ?", [source])[0].values[0][0]
  if (count !== rows.length) throw new Error(`Missing source lines in ${source}.`)
  return count
}

function query(db, sql) {
  const [table] = db.exec(sql)
  if (!table) return []
  return table.values.map(row => Object.fromEntries(table.columns.map((key, i) => [key, row[i]])))
}

function snapshot(db) {
  const rows = query(db, `
    SELECT d.*, r.origin AS rawOrigin, r.destination AS rawDestination,
           r.start AS rawStart, r.end AS rawEnd, e.field, e.value, e.detail
    FROM decision AS d
    JOIN raw_trip AS r ON d.id = r.id
    LEFT JOIN offered_fix AS e ON d.id = e.id
    ORDER BY d.id
  `).map(({ rawOrigin, rawDestination, rawStart, rawEnd, field, value, detail, corrected, ...row }) => ({
    ...row,
    corrected: Boolean(corrected),
    original: { origin: rawOrigin, destination: rawDestination, start: rawStart, end: rawEnd },
    fix: field ? { field, value, detail } : null
  }))
  return {
    late: rows.some(row => row.source === "late.csv"),
    totals: query(db, "SELECT * FROM totals")[0],
    stations: query(db, "SELECT * FROM by_station"),
    rows
  }
}

function auditCSV(rows) {
  const fields = [
    "id", "source", "line", "trip", "origin", "destination", "start", "end", "minutes",
    "status", "code", "reason", "duplicateOf", "corrected"
  ]
  const original = ["origin", "destination", "start", "end"]
  const header = [...fields, ...original.map(key => "original_" + key), "evidence"]
  const body = rows.map(row => [
    ...fields.map(key => row[key]), ...original.map(key => row.original[key]), row.fix?.detail
  ])
  return [header, ...body].map(cells => cells.map(value =>
    '"' + String(value ?? "").replaceAll('"', '""') + '"'
  ).join(",")).join("\r\n") + "\r\n"
}

export function createLab(SQL, files) {
  const db = new SQL.Database()

  function transaction(change) {
    db.run("BEGIN IMMEDIATE")
    try {
      change()
      const state = snapshot(db)
      db.run("COMMIT")
      return state
    } catch (error) {
      db.run("ROLLBACK")
      throw error
    }
  }

  const morning = () => insertFile(db, "morning.csv", files.morning, 0)
  try {
    db.run(files.schema)
    db.run(files.transform)
    transaction(() => {
      files.stations.forEach(([id, name], i) => db.run("INSERT INTO station VALUES (?, ?, ?)", [id, name, i]))
      for (const { source, line, trip, field, observed, value, detail } of files.evidence) {
        db.run("INSERT INTO evidence VALUES (?, ?, ?, ?, ?, ?, ?)",
          [source, line, trip, field, observed, value, detail])
      }
      morning()
    })
  } catch (error) {
    db.close()
    throw error
  }

  function edit(id, undo) {
    if (!Number.isSafeInteger(id)) throw new TypeError("Choose a numeric source row.")
    return transaction(() => {
      if (undo) {
        db.run("DELETE FROM correction WHERE id = ?", [id])
      } else {
        db.run(`INSERT INTO correction
                SELECT d.id FROM decision AS d JOIN offered_fix AS e ON e.id = d.id
                WHERE d.id = ? AND d.status = 'quarantine' AND NOT d.corrected`, [id])
      }
      if (db.getRowsModified() !== 1) throw new Error("No matching correction for this row.")
      if (!undo && !db.exec("SELECT 1 FROM decision WHERE id = ? AND code = ''", [id]).length) {
        throw new Error("This correction would not produce a valid trip.")
      }
    })
  }

  return {
    sql: files.transform,
    state: () => snapshot(db),
    correct: id => edit(id, false),
    undo: id => edit(id, true),
    replay: () => transaction(() => insertFile(db, "late.csv", files.late, morning())),
    reset: () => transaction(() => {
      db.run("DELETE FROM correction; DELETE FROM raw_trip;")
      morning()
    }),
    csv: () => auditCSV(snapshot(db).rows),
    database: () => db.export(),
    close: () => db.close()
  }
}
