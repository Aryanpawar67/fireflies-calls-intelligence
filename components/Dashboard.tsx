'use client'

import { useState } from 'react'
import type { ProcessedCall } from '@/types'
import ChatTab from './ChatTab'
import CallsTab from './CallsTab'

interface DashboardProps {
  calls: ProcessedCall[]
  months: number
  onResync: () => void
}

export default function Dashboard({ calls, months, onResync }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'calls'>('chat')

  const taCount = calls.filter(c => c.product === 'TA' || c.product === 'Both').length
  const tmCount = calls.filter(c => c.product === 'TM' || c.product === 'Both').length

  return (
    <div className="min-h-screen" style={{ background: '#0b0f1a' }}>
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between flex-wrap gap-3" style={{ borderBottom: '1px solid #1e2d40' }}>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xl font-bold text-white">
            iMocha <span style={{ color: '#f97316' }}>AI</span>
          </span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#e5e7eb' }}>
            {calls.length} calls
          </span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#60a5fa' }}>
            TA: {taCount}
          </span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#a78bfa' }}>
            TM: {tmCount}
          </span>
        </div>
        <button
          onClick={onResync}
          className="text-sm px-4 py-2 rounded-lg text-gray-400 hover:text-white transition-colors"
          style={{ background: '#141929', border: '1px solid #1e2d40' }}
        >
          Re-sync
        </button>
      </header>

      {/* Tabs */}
      <div className="px-6 pt-4 flex gap-1 max-w-5xl mx-auto">
        {(['chat', 'calls'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              background: activeTab === tab ? '#f97316' : 'transparent',
              color: activeTab === tab ? 'white' : '#9ca3af',
            }}
          >
            {tab === 'chat' ? 'Ask AI' : `Calls (${calls.length})`}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <main className="px-6 py-4 max-w-5xl mx-auto">
        {activeTab === 'chat'
          ? <ChatTab calls={calls} months={months} />
          : <CallsTab calls={calls} />
        }
      </main>
    </div>
  )
}
