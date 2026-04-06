'use client'

interface SetupProps {
  months: number
  onMonthsChange: (m: number) => void
  onSync: () => void
  error: string
}

export default function Setup({ months, onMonthsChange, onSync, error }: SetupProps) {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0b0f1a' }}>
      <div className="w-full max-w-md p-8 rounded-2xl" style={{ background: '#141929', border: '1px solid #1e2d40' }}>
        <h1 className="text-2xl font-bold text-white mb-2">iMocha Call Intelligence</h1>
        <p className="text-gray-400 mb-8">Sync your Fireflies calls and ask AI questions about your prospects.</p>

        <p className="text-sm text-gray-400 mb-3">Time range</p>
        <div className="flex gap-2 mb-8">
          {[3, 4, 6, 10].map(m => (
            <button
              key={m}
              onClick={() => onMonthsChange(m)}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                background: months === m ? '#f97316' : '#1e2d40',
                color: months === m ? 'white' : '#9ca3af',
              }}
            >
              {m}mo
            </button>
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4">{error}</p>
        )}

        <button
          onClick={onSync}
          className="w-full py-3 rounded-lg font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: '#f97316' }}
        >
          Sync Calls
        </button>
      </div>
    </div>
  )
}
