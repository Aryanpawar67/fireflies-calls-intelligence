'use client'

import type { ProcessedCall } from '@/types'

interface DashboardProps {
  calls: ProcessedCall[]
  months: number
  onResync: () => void
}

export default function Dashboard({ calls, months, onResync }: DashboardProps) {
  return (
    <div className="min-h-screen p-8" style={{ background: '#0b0f1a' }}>
      <p className="text-white">Dashboard — {calls.length} calls loaded ({months} months)</p>
      <button onClick={onResync} className="text-orange-500 mt-4 block">Re-sync</button>
    </div>
  )
}
