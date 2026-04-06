'use client'

import { useState, useMemo } from 'react'
import type { ProcessedCall } from '@/types'
import CallCard from './CallCard'

interface CallsTabProps {
  calls: ProcessedCall[]
}

const PRODUCTS = ['All', 'TA', 'TM', 'Both', 'Unknown']

export default function CallsTab({ calls }: CallsTabProps) {
  const [productFilter, setProductFilter] = useState('All')
  const [regionFilter, setRegionFilter] = useState('All')

  const regions = useMemo(() => {
    const unique = Array.from(new Set(calls.map(c => c.region))).sort()
    return ['All', ...unique]
  }, [calls])

  const filtered = useMemo(() => {
    return calls.filter(c => {
      const matchProduct = productFilter === 'All' || c.product === productFilter
      const matchRegion = regionFilter === 'All' || c.region === regionFilter
      return matchProduct && matchRegion
    })
  }, [calls, productFilter, regionFilter])

  const selectStyle: React.CSSProperties = {
    background: '#141929',
    border: '1px solid #1e2d40',
    color: '#e5e7eb',
    borderRadius: '0.5rem',
    padding: '0.4rem 0.75rem',
    fontSize: '0.875rem',
  }

  if (calls.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        No prospect calls found. Try syncing a longer time range.
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <select value={productFilter} onChange={e => setProductFilter(e.target.value)} style={selectStyle}>
          {PRODUCTS.map(p => <option key={p}>{p}</option>)}
        </select>
        <select value={regionFilter} onChange={e => setRegionFilter(e.target.value)} style={selectStyle}>
          {regions.map(r => <option key={r}>{r}</option>)}
        </select>
        <span className="text-gray-500 text-sm">
          {filtered.length} of {calls.length} calls
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No calls match the current filters.</p>
      ) : (
        filtered.map(call => <CallCard key={call.id} call={call} />)
      )}
    </div>
  )
}
