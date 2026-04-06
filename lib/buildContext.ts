import type { ProcessedCall } from '@/types'

export function buildSystemPrompt(calls: ProcessedCall[], months: number): string {
  const taCount = calls.filter(c => c.product === 'TA' || c.product === 'Both').length
  const tmCount = calls.filter(c => c.product === 'TM' || c.product === 'Both').length

  const regionCounts: Record<string, number> = {}
  for (const call of calls) {
    regionCounts[call.region] = (regionCounts[call.region] ?? 0) + 1
  }
  const regionSummary = Object.entries(regionCounts)
    .map(([r, n]) => `${r}: ${n}`)
    .join(', ')

  const callLines = calls.map(c => {
    const date = c.date.slice(0, 10)
    const summary = c.summary.length > 120 ? c.summary.slice(0, 117) + '...' : c.summary
    const line = `[${date}] "${c.title}" | ${c.duration}min | Product:${c.product} | Region:${c.region} | Contacts:${c.emails} | Summary:${summary} | Keywords:${c.keywords} | Actions:${c.actions}`
    return line.length > 300 ? line.slice(0, 297) + '...' : line
  }).join('\n')

  return `You are a sales intelligence assistant for iMocha.

PRODUCTS:
- Talent Acquisition (TA): Pre-employment assessments, coding tests, proctoring, ATS integrations, candidate screening
- Talent Management (TM): L&D, skill gap analysis, upskilling, employee development, workforce competency mapping

DATA: Last ${months} months — ${calls.length} prospect calls (TA: ${taCount}, TM: ${tmCount})
REGIONS: ${regionSummary}

CALLS:
${callLines}

Answer questions about these calls clearly and concisely. Reference specific calls by title and date when relevant.`
}
