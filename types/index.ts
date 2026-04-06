export interface RawTranscript {
  id: string
  title: string
  date: number
  duration: number
  host_email: string
  organizer_email: string
  participants: string[]
  sentences: { text: string; speaker_name: string }[]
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
  date: string          // ISO string
  timestamp: number     // raw Unix ms float
  duration: number      // minutes, rounded
  emails: string        // prospect emails joined, filtered by imocha.io
  organizer: string
  product: 'TA' | 'TM' | 'Both' | 'Unknown'
  region: string
  summary: string
  keywords: string      // comma-joined
  actions: string
  meetingType: string
  sentenceCount: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
