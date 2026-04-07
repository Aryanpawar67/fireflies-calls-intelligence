'use client'

import { useState, useEffect } from 'react'
import type { ProcessedCall, SyncMeta } from '@/types'
import Setup from './Setup'
import Syncing from './Syncing'
import Dashboard from './Dashboard'

type Screen = 'loading' | 'setup' | 'syncing' | 'dashboard'

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const [calls, setCalls] = useState<ProcessedCall[]>([])
  const [syncStatus, setSyncStatus] = useState('')
  const [months, setMonths] = useState(6)
  const [error, setError] = useState('')
  const [meta, setMeta] = useState<SyncMeta | null>(null)

  // On mount: load from DB if data exists
  useEffect(() => {
    fetch('/api/db-calls')
      .then(r => {
        if (!r.ok) throw new Error(`DB error: ${r.status}`)
        return r.json()
      })
      .then(data => {
        if (data.calls?.length > 0) {
          setCalls(data.calls)
          setMeta(data.meta)
          if (data.meta?.months) setMonths(data.meta.months)
          setScreen('dashboard')
        } else {
          setScreen('setup')
        }
      })
      .catch(err => {
        setError(err.message ?? 'Could not connect to database.')
        setScreen('setup')
      })
  }, [])

  async function handleSync() {
    setError('')
    setScreen('syncing')
    setSyncStatus('Fetching calls…')

    try {
      const res = await fetch('/api/fireflies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ months }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to fetch calls')
      }
      const data = await res.json()
      const allCalls: ProcessedCall[] = data.transcripts
      const external = allCalls.filter(c => !c.isInternal)
      setSyncStatus(`Found ${allCalls.length} calls (${external.length} external)…`)
      setCalls(allCalls)
      setMeta(data.meta)
      setSyncStatus('Done!')
      setTimeout(() => setScreen('dashboard'), 600)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setScreen('setup')
    }
  }

  function handleSyncedFromDataTab(newCalls: ProcessedCall[], newMeta: SyncMeta) {
    setCalls(newCalls)
    setMeta(newMeta)
    setScreen('dashboard')
  }

  if (screen === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0b0f1a' }}>
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#f97316', borderTopColor: 'transparent' }} />
      </div>
    )
  }
  if (screen === 'syncing') return <Syncing status={syncStatus} />
  if (screen === 'dashboard') return (
    <Dashboard
      calls={calls}
      months={months}
      meta={meta}
      onResync={() => setScreen('setup')}
      onCallsUpdated={(newCalls, newMeta) => { setCalls(newCalls); setMeta(newMeta) }}
      onFlushed={() => { setCalls([]); setMeta(null); setScreen('setup') }}
    />
  )
  return <Setup months={months} onMonthsChange={setMonths} onSync={handleSync} error={error} />
}
