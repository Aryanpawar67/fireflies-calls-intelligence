import type { RawTranscript, ProcessedCall } from '@/types'

const TA_KEYWORDS = [
  'hire', 'hiring', 'recruit', 'assessment', 'candidate', 'pre-employ',
  'ats', 'interview', 'coding test', 'talent acquisition', 'proctoring',
  'screening', 'applicant',
]

const TM_KEYWORDS = [
  'l&d', 'skill gap', 'upskill', 'employee', 'training', 'performance',
  'skill map', 'talent management', 'career', 'reskill', 'workforce',
  'competency', 'learning',
]

export function classifyProduct(text: string): 'TA' | 'TM' | 'Both' | 'Unknown' {
  const lower = text.toLowerCase()
  const taScore = TA_KEYWORDS.filter(k => lower.includes(k)).length
  const tmScore = TM_KEYWORDS.filter(k => lower.includes(k)).length
  if (taScore > 0 && tmScore > 0) return 'Both'
  if (taScore > tmScore) return 'TA'
  if (tmScore > taScore) return 'TM'
  return 'Unknown'
}

export function inferRegion(emails: string, text: string): string {
  const combined = (emails + ' ' + text).toLowerCase()
  if (/\.ae|\.sa|\.qa|\.kw|dubai|riyadh|qatar|gulf|middle east/.test(combined)) return 'MEA'
  if (/\.sg|\.au|\.nz|\.jp|\.kr|singapore|australia|japan|apac/.test(combined)) return 'APAC'
  if (/\.in\b|india|mumbai|delhi|bengaluru|bangalore|hyderabad|pune|chennai/.test(combined)) return 'India'
  if (/\.de|\.uk|\.fr|\.nl|europe|london|berlin|amsterdam|emea/.test(combined)) return 'EMEA'
  if (/\.us\b|usa|canada|\.ca\b|new york|san francisco|north america/.test(combined)) return 'North America'
  if (/\.br|\.mx|brazil|mexico|latam/.test(combined)) return 'LATAM'
  return 'Unknown'
}

export function isProspectCall(raw: RawTranscript): boolean {
  const hasExternalParticipant = raw.participants.some(
    email => !email.includes('imocha.io')
  )
  return hasExternalParticipant && raw.sentences.length > 5
}

export function processCall(raw: RawTranscript): ProcessedCall {
  const prospectEmails = raw.participants
    .filter(email => !email.includes('imocha.io'))
    .join(', ')

  const classifyText = [
    raw.title,
    raw.summary?.overview ?? '',
    raw.summary?.short_summary ?? '',
    (raw.summary?.keywords ?? []).join(' '),
  ].join(' ')

  const regionText = [
    raw.summary?.overview ?? '',
    raw.summary?.short_summary ?? '',
  ].join(' ')

  return {
    id: raw.id,
    title: raw.title,
    date: new Date(raw.date).toISOString(),
    timestamp: raw.date,
    duration: Math.round(raw.duration / 60),
    emails: prospectEmails,
    organizer: raw.organizer_email || raw.host_email,
    product: classifyProduct(classifyText),
    region: inferRegion(prospectEmails, regionText),
    summary: raw.summary?.overview || raw.summary?.short_summary || '',
    keywords: (raw.summary?.keywords ?? []).join(', '),
    actions: raw.summary?.action_items ?? '',
    meetingType: raw.summary?.meeting_type ?? '',
    sentenceCount: raw.sentences.length,
  }
}
