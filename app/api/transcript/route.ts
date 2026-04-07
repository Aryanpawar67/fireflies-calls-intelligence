import type { NextRequest } from 'next/server'

const FIREFLIES_GRAPHQL = 'https://api.fireflies.ai/graphql'

// Fetches a single transcript's sentences on-demand (called when modal opens)
export async function POST(req: NextRequest) {
  try {
    const { id } = await req.json()
    if (!id) return Response.json({ error: 'Missing transcript id' }, { status: 400 })

    const apiKey = process.env.FIREFLIES_API_KEY
    if (!apiKey) return Response.json({ error: 'FIREFLIES_API_KEY not configured' }, { status: 500 })

    const query = `
{
  transcript(id: "${id}") {
    sentences { text speaker_name }
  }
}
`

    const response = await fetch(FIREFLIES_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ query }),
    })

    if (!response.ok) {
      return Response.json({ error: `Fireflies API error: ${response.status}` }, { status: response.status })
    }

    const data = await response.json()
    if (data?.errors) {
      return Response.json({ error: JSON.stringify(data.errors) }, { status: 400 })
    }

    const sentences = data?.data?.transcript?.sentences ?? []
    return Response.json({ sentences })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}
