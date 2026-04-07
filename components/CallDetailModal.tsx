'use client'

import { useEffect, useState } from 'react'
import type { ProcessedCall } from '@/types'
import { extractCompany } from '@/lib/extractCompany'

const PRODUCT_COLORS: Record<string, string> = {
  TA: '#3b82f6',
  TM: '#8b5cf6',
  Both: '#f97316',
  Unknown: '#6b7280',
}

interface Sentence { text: string; speaker_name: string }

interface CallDetailModalProps {
  call: ProcessedCall
  onClose: () => void
}

export default function CallDetailModal({ call, onClose }: CallDetailModalProps) {
  const company = extractCompany(call.allParticipants)
  const [sentences, setSentences] = useState<Sentence[]>(call.sentences)
  const [transcriptLoading, setTranscriptLoading] = useState(call.sentences.length === 0)

  useEffect(() => {
    if (call.sentences.length === 0) {
      fetch('/api/transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: call.id }),
      })
        .then(r => r.json())
        .then(data => { if (data.sentences) setSentences(data.sentences) })
        .finally(() => setTranscriptLoading(false))
    }
  }, [call.id, call.sentences.length])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const imochaAttendees = call.allParticipants.filter(e => e.includes('imocha.io'))
  const prospectAttendees = call.allParticipants.filter(e => !e.includes('imocha.io'))

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl flex flex-col"
        style={{
          background: '#141929',
          border: '1px solid #1e2d40',
          maxHeight: '90vh',
        }}
      >
        {/* Header */}
        <div className="px-6 py-4 flex items-start justify-between gap-4" style={{ borderBottom: '1px solid #1e2d40' }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
                style={{ background: PRODUCT_COLORS[call.product] ?? '#6b7280' }}
              >
                {call.product}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full text-gray-300" style={{ background: '#1e2d40' }}>
                {call.region}
              </span>
              {company && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#0b0f1a', color: '#f97316', border: '1px solid #f9731640' }}>
                  {company}
                </span>
              )}
              <span className="text-xs text-gray-500">{call.date.slice(0, 10)}</span>
              <span className="text-xs text-gray-500">{call.duration}min</span>
            </div>
            <h2 className="text-white font-semibold text-base leading-snug">{call.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors shrink-0 text-lg leading-none"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-4 space-y-5">

          {/* Attendees */}
          <section>
            <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#9ca3af' }}>Attendees</p>
            <div className="flex flex-wrap gap-2">
              {imochaAttendees.map(email => (
                <span
                  key={email}
                  className="text-xs px-2 py-1 rounded-lg"
                  style={{ background: '#1e2d40', color: '#f97316' }}
                >
                  {email}
                </span>
              ))}
              {prospectAttendees.map(email => (
                <span
                  key={email}
                  className="text-xs px-2 py-1 rounded-lg"
                  style={{ background: '#1e2d40', color: '#e5e7eb' }}
                >
                  {email}
                </span>
              ))}
            </div>
            {imochaAttendees.length > 0 && prospectAttendees.length > 0 && (
              <p className="text-xs mt-1" style={{ color: '#6b7280' }}>
                <span style={{ color: '#f97316' }}>■</span> iMocha &nbsp;
                <span style={{ color: '#e5e7eb' }}>■</span> Prospect
              </p>
            )}
          </section>

          {/* Summary */}
          {call.summary && (
            <section>
              <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#9ca3af' }}>Summary</p>
              <p className="text-sm leading-relaxed" style={{ color: '#e5e7eb' }}>{call.summary}</p>
            </section>
          )}

          {/* Key Topics */}
          {call.keywords && (
            <section>
              <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#9ca3af' }}>Key Topics</p>
              <div className="flex flex-wrap gap-2">
                {call.keywords.split(',').map(k => k.trim()).filter(Boolean).map(keyword => (
                  <span
                    key={keyword}
                    className="text-xs px-2 py-1 rounded-lg"
                    style={{ background: '#0b0f1a', border: '1px solid #1e2d40', color: '#9ca3af' }}
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Next Steps */}
          {call.actions && (
            <section>
              <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#9ca3af' }}>Next Steps</p>
              <p className="text-sm leading-relaxed" style={{ color: '#e5e7eb' }}>{call.actions}</p>
            </section>
          )}

          {/* Transcript */}
          <section>
            <p className="text-xs uppercase tracking-wide mb-3" style={{ color: '#9ca3af' }}>
              Transcript
              {sentences.length > 0 && <span style={{ color: '#6b7280' }}> ({sentences.length} lines)</span>}
            </p>
            {transcriptLoading ? (
              <p className="text-sm" style={{ color: '#6b7280' }}>Loading transcript…</p>
            ) : sentences.length === 0 ? (
              <p className="text-sm" style={{ color: '#6b7280' }}>No transcript available.</p>
            ) : (
              <div className="space-y-2">
                {sentences.map((s, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span
                      className="shrink-0 font-medium text-xs pt-0.5 min-w-[100px] truncate"
                      style={{ color: s.speaker_name?.toLowerCase().includes('nikita') ? '#f97316' : '#60a5fa' }}
                    >
                      {s.speaker_name || 'Unknown'}
                    </span>
                    <span style={{ color: '#d1d5db' }}>{s.text}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
