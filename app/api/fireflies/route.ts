import type { NextRequest } from 'next/server'
import type { RawTranscript } from '@/types'

const FIREFLIES_GRAPHQL = 'https://api.fireflies.ai/graphql'

const QUERY = `
{
  transcripts(limit: 50) {
    id title date duration
    host_email organizer_email
    participants
    sentences { text speaker_name }
    summary {
      overview short_summary keywords
      action_items meeting_type
    }
  }
}
`

export function filterTranscriptsByDate(
  transcripts: RawTranscript[],
  since: number
): RawTranscript[] {
  return transcripts.filter(t => t.date >= since)
}

export async function POST(req: NextRequest) {
  try {
    const { months = 6 } = await req.json()
    const since = Date.now() - months * 30 * 24 * 3600 * 1000

    const apiKey = process.env.FIREFLIES_API_KEY
    if (!apiKey) {
      return Response.json({ error: 'FIREFLIES_API_KEY not configured' }, { status: 500 })
    }

    const response = await fetch(FIREFLIES_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ query: QUERY }),
    })

    if (!response.ok) {
      return Response.json(
        { error: `Fireflies API error: ${response.status}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    if (data?.errors) {
      return Response.json({ error: JSON.stringify(data.errors) }, { status: 400 })
    }
    const allTranscripts: RawTranscript[] = data?.data?.transcripts ?? []
    const transcripts = filterTranscriptsByDate(allTranscripts, since)

    return Response.json({ transcripts })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}
