'use client'

import { useState, useMemo } from 'react'
import type { ProcessedCall } from '@/types'
import CallDetailModal from './CallDetailModal'
import { extractCompany } from '@/lib/extractCompany'

interface DashboardTabProps {
  calls: ProcessedCall[]
}

const PRODUCT_COLORS: Record<string, string> = {
  TA: '#3b82f6', TM: '#8b5cf6', Both: '#f97316', Unknown: '#6b7280',
}
const PRODUCTS = ['All', 'TA', 'TM', 'Both', 'Unknown']

export default function DashboardTab({ calls }: DashboardTabProps) {
  const [participantFilter, setParticipantFilter] = useState('')
  const [productFilter, setProductFilter] = useState('All')
  const [regionFilter, setRegionFilter] = useState('All')
  const [hideInternal, setHideInternal] = useState(false)
  const [selectedCall, setSelectedCall] = useState<ProcessedCall | null>(null)

  const regions = useMemo(() => ['All', ...Array.from(new Set(calls.map(c => c.region))).sort()], [calls])

  const filtered = useMemo(() => calls.filter(c => {
    if (hideInternal && c.isInternal) return false
    const matchPart = participantFilter.trim() === '' ||
      c.allParticipants.some(e => e.toLowerCase().includes(participantFilter.trim().toLowerCase()))
    const matchProd = productFilter === 'All' || c.product === productFilter
    const matchReg = regionFilter === 'All' || c.region === regionFilter
    return matchPart && matchProd && matchReg
  }), [calls, participantFilter, productFilter, regionFilter, hideInternal])

  const stats = useMemo(() => {
    const external = filtered.filter(c => !c.isInternal)
    const internal = filtered.filter(c => c.isInternal)
    const byRegion: Record<string, number> = {}
    external.forEach(c => { byRegion[c.region] = (byRegion[c.region] ?? 0) + 1 })
    return {
      total: filtered.length,
      external: external.length,
      internal: internal.length,
      ta: external.filter(c => c.product === 'TA' || c.product === 'Both').length,
      tm: external.filter(c => c.product === 'TM' || c.product === 'Both').length,
      byRegion,
    }
  }, [filtered])

  const inputStyle: React.CSSProperties = { background: '#141929', border: '1px solid #1e2d40', color: '#e5e7eb', borderRadius: '0.5rem', padding: '0.4rem 0.75rem', fontSize: '0.875rem', outline: 'none' }

  return (
    <div>
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatCard label="Showing" value={stats.total} color="#e5e7eb" />
        <StatCard label="External" value={stats.external} color="#60a5fa" />
        <StatCard label="Internal" value={stats.internal} color="#9ca3af" />
        <div className="rounded-xl p-4" style={{ background: '#141929', border: '1px solid #1e2d40' }}>
          <p className="text-xs uppercase tracking-wide mb-2" style={{ color: '#6b7280' }}>By Region</p>
          {Object.entries(stats.byRegion).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([r, n]) => (
            <div key={r} className="flex justify-between">
              <span className="text-xs" style={{ color: '#9ca3af' }}>{r}</span>
              <span className="text-xs font-semibold" style={{ color: '#e5e7eb' }}>{n}</span>
            </div>
          ))}
          {Object.keys(stats.byRegion).length === 0 && <span className="text-xs" style={{ color: '#6b7280' }}>—</span>}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 flex-wrap items-center">
        <input type="text" value={participantFilter} onChange={e => setParticipantFilter(e.target.value)}
          placeholder="Filter by participant email…" style={{ ...inputStyle, minWidth: '220px' }} />
        <select value={productFilter} onChange={e => setProductFilter(e.target.value)} style={inputStyle}>
          {PRODUCTS.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={regionFilter} onChange={e => setRegionFilter(e.target.value)} style={inputStyle}>
          {regions.map(r => <option key={r}>{r}</option>)}
        </select>
        <button onClick={() => setHideInternal(h => !h)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
          style={{ background: hideInternal ? '#f97316' : '#1e2d40', color: hideInternal ? 'white' : '#9ca3af' }}>
          {hideInternal ? 'Showing external only' : 'Hide internal'}
        </button>
        <span className="text-sm" style={{ color: '#6b7280' }}>{filtered.length} of {calls.length}</span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center py-16" style={{ color: '#6b7280' }}>No calls match the current filters.</p>
      ) : (
        filtered.map(call => <DashboardCallRow key={call.id} call={call} onClick={() => setSelectedCall(call)} />)
      )}

      {selectedCall && <CallDetailModal call={selectedCall} onClose={() => setSelectedCall(null)} />}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl p-4" style={{ background: '#141929', border: '1px solid #1e2d40' }}>
      <p className="text-xs uppercase tracking-wide mb-1" style={{ color: '#6b7280' }}>{label}</p>
      <p className="text-2xl font-bold" style={{ color }}>{value}</p>
    </div>
  )
}

function DashboardCallRow({ call, onClick }: { call: ProcessedCall; onClick: () => void }) {
  const company = !call.isInternal ? extractCompany(call.allParticipants) : null
  return (
    <div onClick={onClick} className="rounded-xl p-4 mb-3 cursor-pointer fade-in hover:opacity-90 transition-opacity"
      style={{ background: '#141929', border: '1px solid #1e2d40' }}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            {call.isInternal ? (
              <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#1e2d40', color: '#6b7280' }}>Internal</span>
            ) : (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: PRODUCT_COLORS[call.product] ?? '#6b7280' }}>{call.product}</span>
            )}
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#1e2d40', color: '#d1d5db' }}>{call.region}</span>
            {company && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#0b0f1a', color: '#f97316', border: '1px solid #f9731640' }}>
                {company}
              </span>
            )}
          </div>
          <p className="font-medium truncate" style={{ color: call.isInternal ? '#9ca3af' : '#ffffff' }}>{call.title}</p>
          {!call.isInternal && <p className="text-sm truncate mt-0.5" style={{ color: '#9ca3af' }}>{call.summary || 'No summary'}</p>}
          {call.emails && <p className="text-xs mt-1 truncate" style={{ color: '#6b7280' }}>{call.emails}</p>}
        </div>
        <div className="text-right text-xs shrink-0" style={{ color: '#6b7280' }}>
          <p>{call.date.slice(0, 10)}</p>
          <p>{call.duration}min</p>
        </div>
      </div>
    </div>
  )
}
