import type { NextRequest } from 'next/server'
import type { RawTranscript } from '@/types'
import { processCall } from '@/lib/processCall'
import { upsertCalls, setSyncMeta, getSyncMeta, getAllCalls, initDB } from '@/lib/db'

const FIREFLIES_GRAPHQL = 'https://api.fireflies.ai/graphql'
const PAGE_SIZE = 50
const PARALLEL_PAGES = 5

function buildQuery(fromDate: string, skip: number) {
  return `{ transcripts(fromDate: "${fromDate}", limit: ${PAGE_SIZE}, skip: ${skip}) {
    id title date duration host_email organizer_email participants
    summary { overview short_summary keywords action_items meeting_type }
  } }`
}

async function fetchPage(apiKey: string, fromDate: string, skip: number): Promise<RawTranscript[]> {
  const res = await fetch(FIREFLIES_GRAPHQL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ query: buildQuery(fromDate, skip) }),
  })
  if (!res.ok) throw new Error(`Fireflies API error: ${res.status}`)
  const data = await res.json()
  if (data?.errors) throw new Error(JSON.stringify(data.errors))
  return data?.data?.transcripts ?? []
}

export function filterTranscriptsByDate(transcripts: RawTranscript[], since: number): RawTranscript[] {
  return transcripts.filter(t => t.date >= since)
}

export async function POST(req: NextRequest) {
  try {
    await initDB()
    const { months = 6, force = false } = await req.json()

    const apiKey = process.env.FIREFLIES_API_KEY
    if (!apiKey) return Response.json({ error: 'FIREFLIES_API_KEY not configured' }, { status: 500 })

    // Return cached data if available and not force-refreshing
    if (!force) {
      const meta = await getSyncMeta()
      if (meta && meta.months >= months) {
        const calls = await getAllCalls()
        return Response.json({ transcripts: calls, fromCache: true, meta })
      }
    }

    // Fetch all pages from Fireflies
    const since = Date.now() - months * 30 * 24 * 3600 * 1000
    const fromDate = new Date(since).toISOString().slice(0, 10)

    const allRaw: RawTranscript[] = []
    let skip = 0
    let done = false

    while (!done) {
      const skips = Array.from({ length: PARALLEL_PAGES }, (_, i) => skip + i * PAGE_SIZE)
      const pages = await Promise.all(skips.map(s => fetchPage(apiKey, fromDate, s)))
      for (const page of pages) {
        allRaw.push(...page)
        if (page.length < PAGE_SIZE) { done = true; break }
      }
      if (!done) skip += PARALLEL_PAGES * PAGE_SIZE
    }

    // Process all calls (internal + external — no filtering)
    const processed = allRaw.map(processCall)

    // Save to DB
    await upsertCalls(processed)
    await setSyncMeta(months, processed.length)

    return Response.json({ transcripts: processed, fromCache: false, meta: { months, syncedAt: Date.now(), totalCalls: processed.length } })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}
