interface SyncingProps {
  status: string
}

export default function Syncing({ status }: SyncingProps) {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0b0f1a' }}>
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
        <p className="text-white text-lg font-medium">{status}</p>
      </div>
    </div>
  )
}
