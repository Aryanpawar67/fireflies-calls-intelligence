'use client'

import { useState } from 'react'
import type { ProcessedCall, SyncMeta } from '@/types'
import ChatTab from './ChatTab'
import CallsTab from './CallsTab'
import DashboardTab from './DashboardTab'
import DataTab from './DataTab'

interface DashboardProps {
  calls: ProcessedCall[]
  months: number
  meta: SyncMeta | null
  onResync: () => void
  onCallsUpdated: (calls: ProcessedCall[], meta: SyncMeta) => void
  onFlushed: () => void
}

export default function Dashboard({ calls, months, meta, onResync, onCallsUpdated, onFlushed }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'calls' | 'data'>('dashboard')

  const external = calls.filter(c => !c.isInternal)
  const internal = calls.filter(c => c.isInternal)
  const taCount = external.filter(c => c.product === 'TA' || c.product === 'Both').length
  const tmCount = external.filter(c => c.product === 'TM' || c.product === 'Both').length

  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard' },
    { id: 'chat' as const, label: 'Ask AI' },
    { id: 'calls' as const, label: `Calls (${calls.length})` },
    { id: 'data' as const, label: 'Data' },
  ]

  return (
    <div className="min-h-screen" style={{ background: '#0b0f1a' }}>
      <header className="px-6 py-4 flex items-center justify-between flex-wrap gap-3" style={{ borderBottom: '1px solid #1e2d40' }}>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xl font-bold text-white">iMocha <span style={{ color: '#f97316' }}>AI</span></span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#e5e7eb' }}>{calls.length} total</span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#60a5fa' }}>{external.length} external</span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#9ca3af' }}>{internal.length} internal</span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#60a5fa' }}>TA: {taCount}</span>
          <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: '#1e2d40', color: '#a78bfa' }}>TM: {tmCount}</span>
        </div>
        <button onClick={onResync} className="text-sm px-4 py-2 rounded-lg transition-colors" style={{ background: '#141929', border: '1px solid #1e2d40', color: '#9ca3af' }}>
          Re-sync
        </button>
      </header>

      <div className="px-6 pt-4 flex gap-1 max-w-5xl mx-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{ background: activeTab === tab.id ? '#f97316' : 'transparent', color: activeTab === tab.id ? 'white' : '#9ca3af' }}>
            {tab.label}
          </button>
        ))}
      </div>

      <main className="px-6 py-4 max-w-5xl mx-auto">
        {activeTab === 'dashboard' && <DashboardTab calls={calls} />}
        {activeTab === 'chat' && <ChatTab calls={external} months={months} />}
        {activeTab === 'calls' && <CallsTab calls={calls} />}
        {activeTab === 'data' && (
          <DataTab
            meta={meta}
            totalCalls={calls.length}
            internalCount={internal.length}
            externalCount={external.length}
            onSynced={onCallsUpdated}
            onFlushed={onFlushed}
          />
        )}
      </main>
    </div>
  )
}
