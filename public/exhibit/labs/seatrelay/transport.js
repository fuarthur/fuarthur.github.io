import { openQueue } from './database.js'
import sql from './statements.js'

export const demo = true

export async function openDesk() {
  const SQL = await globalThis.initSqlJs({locateFile: file => new URL(file, import.meta.url).href})
  const db = new SQL.Database()
  return {...openQueue(db, sql), close: () => db.close()}
}
