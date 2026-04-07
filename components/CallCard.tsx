'use client'

import { useState } from 'react'
import type { ProcessedCall } from '@/types'
import { extractCompany } from '@/lib/extractCompany'

const PRODUCT_COLORS: Record<string, string> = {
  TA: '#3b82f6',
  TM: '#8b5cf6',
  Both: '#f97316',
  Unknown: '#6b7280',
}

interface CallCardProps {
  call: ProcessedCall
}

export default function CallCard({ call }: CallCardProps) {
  const [expanded, setExpanded] = useState(false)
  const company = extractCompany(call.allParticipants)

  return (
    <div
      onClick={() => setExpanded(e => !e)}
      className="rounded-xl p-4 mb-3 cursor-pointer fade-in"
      style={{ background: '#141929', border: '1px solid #1e2d40' }}
    >
      {/* Collapsed view */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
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
          </div>
          <p className="text-white font-medium truncate">{call.title}</p>
          <p className="text-gray-400 text-sm truncate mt-0.5">{call.summary || 'No summary available'}</p>
        </div>
        <div className="text-right text-xs text-gray-500 shrink-0">
          <p>{call.date.slice(0, 10)}</p>
          <p>{call.duration}min</p>
        </div>
      </div>

      {call.emails && (
        <p className="text-xs text-gray-500 mt-1 truncate">{call.emails}</p>
      )}

      {/* Expanded view */}
      {expanded && (
        <div className="mt-4 pt-4 border-t space-y-3" style={{ borderColor: '#1e2d40' }}>
          {call.summary && (
            <div>
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Summary</p>
              <p className="text-gray-300 text-sm">{call.summary}</p>
            </div>
          )}
          {call.keywords && (
            <div>
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Keywords</p>
              <p className="text-gray-300 text-sm">{call.keywords}</p>
            </div>
          )}
          {call.actions && (
            <div>
              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Action Items</p>
              <p className="text-gray-300 text-sm">{call.actions}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
