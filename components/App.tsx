'use client'

import { useState } from 'react'
import type { ProcessedCall } from '@/types'
import { processCall, isProspectCall } from '@/lib/processCall'
import Setup from './Setup'
import Syncing from './Syncing'
import Dashboard from './Dashboard'

type Screen = 'setup' | 'syncing' | 'dashboard'

export default function App() {
  const [screen, setScreen] = useState<Screen>('setup')
  const [calls, setCalls] = useState<ProcessedCall[]>([])
  const [syncStatus, setSyncStatus] = useState('')
  const [months, setMonths] = useState(6)
  const [error, setError] = useState('')

  async function handleSync() {
    setError('')
    setScreen('syncing')
    setSyncStatus('Fetching calls...')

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

      const { transcripts } = await res.json()
      const prospect = transcripts.filter(isProspectCall)
      setSyncStatus(`Found ${prospect.length} prospect calls...`)

      const processed = prospect.map(processCall)
      setCalls(processed)
      setSyncStatus('Done!')

      setTimeout(() => setScreen('dashboard'), 600)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      setScreen('setup')
    }
  }

  if (screen === 'syncing') return <Syncing status={syncStatus} />
  if (screen === 'dashboard') return <Dashboard calls={calls} months={months} onResync={() => setScreen('setup')} />
  return <Setup months={months} onMonthsChange={setMonths} onSync={handleSync} error={error} />
}
