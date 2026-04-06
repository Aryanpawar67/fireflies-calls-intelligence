import type { NextRequest } from 'next/server'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'

export async function POST(req: NextRequest) {
  try {
    const { messages, system } = await req.json()

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return Response.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 })
    }

    const response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1200,
        system,
        messages,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return Response.json({ error: err }, { status: response.status })
    }

    const data = await response.json()
    const text = data?.content?.[0]?.text ?? ''

    return Response.json({ text })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: message }, { status: 500 })
  }
}
