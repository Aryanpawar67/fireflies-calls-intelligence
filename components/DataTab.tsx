'use client'

import { useState } from 'react'
import type { SyncMeta } from '@/types'

interface DataTabProps {
  meta: SyncMeta | null
  totalCalls: number
  internalCount: number
  externalCount: number
  onSynced: (calls: import('@/types').ProcessedCall[], meta: SyncMeta) => void
  onFlushed: () => void
}

const MONTH_OPTIONS = [3, 4, 6, 10]

export default function DataTab({ meta, totalCalls, internalCount, externalCount, onSynced, onFlushed }: DataTabProps) {
  const [months, setMonths] = useState(meta?.months ?? 6)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  async function handleSync(force = false) {
    setLoading(true)
    setStatus(force ? 'Re-fetching from Fireflies…' : 'Syncing…')
    try {
      const res = await fetch('/api/fireflies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ months, force }),
      })
      const data = await res.json()
      if (data.error) { setStatus('Error: ' + data.error); return }
      setStatus(data.fromCache ? `Loaded ${data.transcripts.length} calls from cache.` : `Synced ${data.transcripts.length} calls from Fireflies.`)
      onSynced(data.transcripts, data.meta)
    } catch {
      setStatus('Network error.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFlush() {
    if (!confirm('Flush all stored call data? You will need to re-sync.')) return
    setLoading(true)
    setStatus('Flushing…')
    try {
      await fetch('/api/db-calls', { method: 'DELETE' })
      setStatus('Data cleared.')
      onFlushed()
    } catch {
      setStatus('Error flushing.')
    } finally {
      setLoading(false)
    }
  }

  const surfaceStyle: React.CSSProperties = { background: '#141929', border: '1px solid #1e2d40', borderRadius: 12, padding: '20px 24px' }

  return (
    <div className="space-y-4 max-w-xl">
      {/* Current data stats */}
      <div style={surfaceStyle}>
        <p className="text-xs uppercase tracking-wide mb-3" style={{ color: '#6b7280' }}>Stored Data</p>
        {meta ? (
          <div className="space-y-2">
            <Row label="Last synced" value={new Date(meta.syncedAt).toLocaleString()} />
            <Row label="Time range" value={`${meta.months} months`} />
            <Row label="Total calls" value={totalCalls} />
            <Row label="External (prospect)" value={externalCount} color="#60a5fa" />
            <Row label="Internal (iMocha)" value={internalCount} color="#9ca3af" />
          </div>
        ) : (
          <p className="text-sm" style={{ color: '#6b7280' }}>No data synced yet.</p>
        )}
      </div>

      {/* Sync controls */}
      <div style={surfaceStyle}>
        <p className="text-xs uppercase tracking-wide mb-3" style={{ color: '#6b7280' }}>Fetch Data</p>
        <div className="flex gap-2 mb-4 flex-wrap">
          {MONTH_OPTIONS.map(m => (
            <button key={m} onClick={() => setMonths(m)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{ background: months === m ? '#f97316' : '#1e2d40', color: months === m ? 'white' : '#9ca3af' }}>
              {m}mo
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => handleSync(false)} disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-40 transition-opacity"
            style={{ background: '#f97316' }}>
            {loading ? 'Working…' : 'Sync (use cache if available)'}
          </button>
          <button onClick={() => handleSync(true)} disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 transition-opacity"
            style={{ background: '#1e2d40', color: '#e5e7eb' }}>
            Force re-fetch
          </button>
        </div>
        {status && <p className="text-sm mt-3" style={{ color: '#9ca3af' }}>{status}</p>}
      </div>

      {/* Flush */}
      <div style={surfaceStyle}>
        <p className="text-xs uppercase tracking-wide mb-3" style={{ color: '#6b7280' }}>Danger Zone</p>
        <button onClick={handleFlush} disabled={loading}
          className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40"
          style={{ background: '#1e2d40', color: '#f87171', border: '1px solid #f87171' }}>
          Flush all data
        </button>
        <p className="text-xs mt-2" style={{ color: '#6b7280' }}>Clears DB. You will need to re-sync.</p>
      </div>
    </div>
  )
}

function Row({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm" style={{ color: '#9ca3af' }}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: color ?? '#e5e7eb' }}>{value}</span>
    </div>
  )
}
