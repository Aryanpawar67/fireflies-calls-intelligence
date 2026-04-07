// Free/generic email providers — skip these, no company can be inferred
const GENERIC_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.in', 'yahoo.co.uk',
  'hotmail.com', 'outlook.com', 'live.com', 'msn.com',
  'icloud.com', 'me.com', 'mac.com',
  'aol.com', 'ymail.com', 'rediffmail.com',
  'protonmail.com', 'proton.me', 'pm.me',
  'mail.com', 'gmx.com', 'fastmail.com', 'hey.com', 'inbox.com', 'zoho.com',
])

// Second-level TLDs that are NOT the company name (e.g. company.co.uk → skip "co")
const SECOND_LEVEL_TLDS = new Set(['co', 'com', 'net', 'org', 'gov', 'edu', 'ac', 'sch', 'ltd', 'plc'])

function formatName(raw: string): string {
  // ≤3 chars: almost certainly an abbreviation (IBM, HCL, TCS)
  if (raw.length <= 3) return raw.toUpperCase()
  // 4+ chars: title case (Salesforce, Microsoft, Wipro)
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase()
}

/**
 * Extracts a high-confidence company name from participant emails.
 * Returns null if no business domain is found (all generic/consumer emails).
 */
export function extractCompany(allParticipants: string[]): string | null {
  const prospects = allParticipants.filter(
    e => !e.includes('imocha.io') && e.includes('@')
  )

  const domains = prospects
    .map(email => email.split('@')[1]?.toLowerCase().trim())
    .filter((d): d is string => !!d && !GENERIC_DOMAINS.has(d))

  if (domains.length === 0) return null

  // Pick the most common domain among prospects (handles multi-participant calls)
  const counts: Record<string, number> = {}
  domains.forEach(d => { counts[d] = (counts[d] ?? 0) + 1 })
  const topDomain = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]

  const parts = topDomain.split('.')

  // Resolve company part:
  // company.co.uk  → parts[-3] ("company"), skip second-level TLD "co"
  // company.com    → parts[-2] ("company")
  let companyPart: string
  if (parts.length >= 3 && SECOND_LEVEL_TLDS.has(parts[parts.length - 2])) {
    companyPart = parts[parts.length - 3]
  } else {
    companyPart = parts[parts.length - 2]
  }

  if (!companyPart || companyPart.length < 2) return null

  return formatName(companyPart)
}
