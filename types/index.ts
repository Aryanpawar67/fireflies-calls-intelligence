export interface RawTranscript {
  id: string
  title: string
  date: number
  duration: number
  host_email: string
  organizer_email: string
  participants: string[]
  sentences?: { text: string; speaker_name: string }[]
  summary: {
    overview?: string
    short_summary?: string
    keywords?: string[]
    action_items?: string
    meeting_type?: string
  }
}

export interface ProcessedCall {
  id: string
  title: string
  date: string
  timestamp: number
  duration: number
  emails: string        // prospect emails only (non-imocha)
  organizer: string
  product: 'TA' | 'TM' | 'Both' | 'Unknown'
  region: string
  summary: string
  keywords: string
  actions: string
  meetingType: string
  sentenceCount: number
  sentences: { text: string; speaker_name: string }[]
  allParticipants: string[]
  isInternal: boolean   // true = all participants are @imocha.io
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface SyncMeta {
  months: number
  syncedAt: number
  totalCalls: number
}
