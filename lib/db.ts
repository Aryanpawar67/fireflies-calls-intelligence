import { createClient } from '@libsql/client'
import type { ProcessedCall } from '@/types'

function getClient() {
  return createClient({
    url: process.env.TURSO_DATABASE_URL ?? 'file:data/calls.db',
    authToken: process.env.TURSO_DATABASE_AUTH_TOKEN,
  })
}

export async function initDB() {
  const db = getClient()
  await db.execute(`
    CREATE TABLE IF NOT EXISTS calls (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      emails TEXT NOT NULL,
      organizer TEXT NOT NULL,
      product TEXT NOT NULL,
      region TEXT NOT NULL,
      summary TEXT NOT NULL,
      keywords TEXT NOT NULL,
      actions TEXT NOT NULL,
      meeting_type TEXT NOT NULL,
      sentence_count INTEGER NOT NULL,
      all_participants TEXT NOT NULL,
      is_internal INTEGER NOT NULL DEFAULT 0
    )
  `)
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sync_meta (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      months INTEGER NOT NULL,
      synced_at INTEGER NOT NULL,
      total_calls INTEGER NOT NULL
    )
  `)
}

function rowToCall(row: Record<string, unknown>): ProcessedCall {
  return {
    id: row.id as string,
    title: row.title as string,
    date: row.date as string,
    timestamp: row.timestamp as number,
    duration: row.duration as number,
    emails: row.emails as string,
    organizer: row.organizer as string,
    product: row.product as 'TA' | 'TM' | 'Both' | 'Unknown',
    region: row.region as string,
    summary: row.summary as string,
    keywords: row.keywords as string,
    actions: row.actions as string,
    meetingType: row.meeting_type as string,
    sentenceCount: row.sentence_count as number,
    sentences: [],
    allParticipants: JSON.parse(row.all_participants as string),
    isInternal: (row.is_internal as number) === 1,
  }
}

export async function getAllCalls(): Promise<ProcessedCall[]> {
  await initDB()
  const db = getClient()
  const result = await db.execute('SELECT * FROM calls ORDER BY timestamp DESC')
  return result.rows.map(r => rowToCall(r as Record<string, unknown>))
}

export async function upsertCalls(calls: ProcessedCall[]): Promise<void> {
  if (calls.length === 0) return
  const db = getClient()
  const stmts = calls.map(c => ({
    sql: `INSERT OR REPLACE INTO calls
      (id,title,date,timestamp,duration,emails,organizer,product,region,summary,keywords,actions,meeting_type,sentence_count,all_participants,is_internal)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    args: [
      c.id, c.title, c.date, c.timestamp, c.duration,
      c.emails, c.organizer, c.product, c.region,
      c.summary, c.keywords, c.actions, c.meetingType,
      c.sentenceCount, JSON.stringify(c.allParticipants),
      c.isInternal ? 1 : 0,
    ],
  }))
  await db.batch(stmts, 'write')
}

export async function getSyncMeta(): Promise<{ months: number; syncedAt: number; totalCalls: number } | null> {
  await initDB()
  const db = getClient()
  const result = await db.execute('SELECT * FROM sync_meta WHERE id = 1')
  if (result.rows.length === 0) return null
  const r = result.rows[0] as Record<string, unknown>
  return { months: r.months as number, syncedAt: r.synced_at as number, totalCalls: r.total_calls as number }
}

export async function setSyncMeta(months: number, totalCalls: number): Promise<void> {
  const db = getClient()
  await db.execute({
    sql: 'INSERT OR REPLACE INTO sync_meta (id, months, synced_at, total_calls) VALUES (1, ?, ?, ?)',
    args: [months, Date.now(), totalCalls],
  })
}

export async function flushAll(): Promise<void> {
  const db = getClient()
  await db.batch([
    { sql: 'DELETE FROM calls', args: [] },
    { sql: 'DELETE FROM sync_meta', args: [] },
  ], 'write')
}
