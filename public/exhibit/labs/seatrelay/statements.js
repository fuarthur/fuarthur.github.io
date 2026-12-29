export default {
  "board": "SELECT s.id, s.title, s.capacity, coalesce(t.id,0), coalesce(t.alias,'')\nFROM sessions AS s LEFT JOIN tickets AS t ON t.session_id = s.id\nORDER BY s.id DESC, t.id;\n",
  "currentTicket": "SELECT t.alias, s.capacity FROM tickets t JOIN sessions s ON s.id=t.session_id\nWHERE t.session_id=? AND t.id=?;\n",
  "firstWaiting": "SELECT id, alias FROM tickets WHERE session_id = ? ORDER BY id LIMIT 1 OFFSET ?;\n",
  "hasRoom": "SELECT capacity > (SELECT count(*) FROM tickets WHERE session_id = sessions.id)\nFROM sessions WHERE id = ?;\n",
  "joinLine": "INSERT INTO tickets(session_id, alias) VALUES (?, ?)\nON CONFLICT(session_id, alias) DO NOTHING RETURNING id;\n",
  "newSession": "INSERT INTO sessions(title, capacity) VALUES (?, ?) RETURNING id;\n",
  "readReceipt": "SELECT request, decision FROM receipts WHERE key = ?;\n",
  "removeTicket": "DELETE FROM tickets WHERE session_id = ? AND id = ?;\n",
  "saveReceipt": "INSERT INTO receipts(key, request, decision) VALUES (?, ?, ?);\n",
  "schema": "CREATE TABLE IF NOT EXISTS sessions (\n    id INTEGER PRIMARY KEY,\n    title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),\n    capacity INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 100)\n) STRICT;\n\nCREATE TABLE IF NOT EXISTS tickets (\n    id INTEGER PRIMARY KEY AUTOINCREMENT,\n    session_id INTEGER NOT NULL REFERENCES sessions(id),\n    alias TEXT NOT NULL COLLATE NOCASE,\n    UNIQUE (session_id, alias)\n) STRICT;\nCREATE INDEX IF NOT EXISTS queue_order ON tickets(session_id, id);\n\nCREATE TABLE IF NOT EXISTS receipts (\n    key TEXT PRIMARY KEY,\n    request BLOB NOT NULL,\n    decision BLOB NOT NULL\n) STRICT;\n",
  "seed": "INSERT INTO sessions(id, title, capacity) VALUES (1, 'Graph traversal clinic', 3);\nINSERT INTO tickets(session_id, alias) VALUES\n    (1,'Finch'),(1,'Maple'),(1,'Rowan'),(1,'Indigo'),(1,'Reed');\n"
}
