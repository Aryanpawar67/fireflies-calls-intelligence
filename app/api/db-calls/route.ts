import { getAllCalls, getSyncMeta, flushAll, initDB } from '@/lib/db'

export async function GET() {
  try {
    await initDB()
    const [calls, meta] = await Promise.all([getAllCalls(), getSyncMeta()])
    return Response.json({ calls, meta })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    await flushAll()
    return Response.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}
