'use client'

import { useState, useRef, useEffect } from 'react'
import type { ChatMessage, ProcessedCall } from '@/types'
import { buildSystemPrompt } from '@/lib/buildContext'
import { renderMarkdown } from '@/lib/renderMarkdown'

const QUICK_PROMPTS = [
  'What are the top pain points?',
  'Break down by region and product',
  'Which features were most discussed?',
  'Which calls show Strong Intent?',
  'What questions do prospects keep asking?',
  'Compare APAC vs EMEA vs India',
]

interface ChatTabProps {
  calls: ProcessedCall[]
  months: number
}

export default function ChatTab({ calls, months }: ChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage(content: string) {
    if (!content.trim() || loading) return

    const userMessage: ChatMessage = { role: 'user', content }
    const next = [...messages, userMessage]
    setMessages(next)
    setInput('')
    setLoading(true)

    try {
      const system = buildSystemPrompt(calls, months)
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, system }),
      })

      const data = await res.json()
      const text = data.text || data.error || 'No response received.'
      setMessages(prev => [...prev, { role: 'assistant', content: text }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Error reaching the server.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 160px)' }}>
      {/* Message list */}
      <div className="flex-1 overflow-y-auto pb-4">
        {messages.length === 0 ? (
          <div>
            <p className="text-gray-500 text-center mb-6 mt-4">Ask anything about your prospect calls</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_PROMPTS.map(p => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="text-left px-4 py-3 rounded-xl text-sm text-gray-300 hover:opacity-80 transition-opacity"
                  style={{ background: '#141929', border: '1px solid #1e2d40' }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`mb-4 ${m.role === 'user' ? 'text-right' : 'text-left'}`}>
              {m.role === 'user' ? (
                <span
                  className="inline-block px-4 py-2 rounded-2xl text-sm max-w-[80%] text-left whitespace-pre-wrap"
                  style={{ background: '#f97316', color: 'white' }}
                >
                  {m.content}
                </span>
              ) : (
                <div
                  className="inline-block px-4 py-3 rounded-2xl text-left max-w-[90%]"
                  style={{ background: '#141929', border: '1px solid #1e2d40' }}
                >
                  {renderMarkdown(m.content)}
                </div>
              )}
            </div>
          ))
        )}

        {loading && (
          <div className="mb-4 text-left">
            <span className="inline-block px-5 py-3 rounded-2xl" style={{ background: '#141929', border: '1px solid #1e2d40' }}>
              <span className="dot-pulse" />
            </span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="flex gap-2 pt-4" style={{ borderTop: '1px solid #1e2d40' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
          placeholder="Ask about your calls..."
          className="flex-1 px-4 py-3 rounded-xl text-sm text-white outline-none placeholder-gray-600"
          style={{ background: '#141929', border: '1px solid #1e2d40' }}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={loading || !input.trim()}
          className="px-5 py-3 rounded-xl font-medium text-white transition-opacity disabled:opacity-40"
          style={{ background: '#f97316' }}
        >
          Send
        </button>
      </div>
    </div>
  )
}
