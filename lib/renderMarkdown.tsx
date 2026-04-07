import React from 'react'

/**
 * Lightweight markdown renderer for Claude chat responses.
 * Handles: tables, headers, bold, italic, lists, code, horizontal rules.
 * No external dependencies.
 */

function parseInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = []
  // Process bold (**text**), italic (*text*), inline code (`code`)
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g
  let last = 0
  let match
  let key = 0
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    if (match[0].startsWith('**')) {
      parts.push(<strong key={key++} style={{ color: '#ffffff', fontWeight: 600 }}>{match[2]}</strong>)
    } else if (match[0].startsWith('*')) {
      parts.push(<em key={key++} style={{ color: '#e5e7eb', fontStyle: 'italic' }}>{match[3]}</em>)
    } else if (match[0].startsWith('`')) {
      parts.push(
        <code key={key++} style={{ background: '#0b0f1a', color: '#f97316', padding: '0 4px', borderRadius: 3, fontSize: '0.8em' }}>
          {match[4]}
        </code>
      )
    }
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

function isTableRow(line: string) {
  return line.trim().startsWith('|') && line.trim().endsWith('|')
}

function isSeparatorRow(line: string) {
  return isTableRow(line) && /^\|[\s\-:|]+\|$/.test(line.trim().replace(/\s/g, ''))
}

function parseTableCells(line: string): string[] {
  return line.trim().slice(1, -1).split('|').map(c => c.trim())
}

export function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]

    // Blank line
    if (line.trim() === '') {
      i++
      continue
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      elements.push(<hr key={key++} style={{ borderColor: '#1e2d40', margin: '12px 0' }} />)
      i++
      continue
    }

    // Headers
    const headerMatch = line.match(/^(#{1,3})\s+(.+)/)
    if (headerMatch) {
      const level = headerMatch[1].length
      const content = headerMatch[2]
      const style: React.CSSProperties = {
        color: '#ffffff',
        fontWeight: 700,
        marginTop: 12,
        marginBottom: 4,
        fontSize: level === 1 ? '1.1em' : level === 2 ? '1em' : '0.95em',
      }
      elements.push(<div key={key++} style={style}>{parseInline(content)}</div>)
      i++
      continue
    }

    // Table: detect block starting with a table row
    if (isTableRow(line) && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) {
      const headers = parseTableCells(line)
      i += 2 // skip header + separator
      const rows: string[][] = []
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(parseTableCells(lines[i]))
        i++
      }
      elements.push(
        <div key={key++} style={{ overflowX: 'auto', marginBottom: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85em' }}>
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi} style={{
                    padding: '6px 10px',
                    textAlign: 'left',
                    background: '#1e2d40',
                    color: '#e5e7eb',
                    fontWeight: 600,
                    borderBottom: '1px solid #1e2d40',
                    whiteSpace: 'nowrap',
                  }}>
                    {parseInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} style={{ background: ri % 2 === 0 ? 'transparent' : 'rgba(30,45,64,0.3)' }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{
                      padding: '5px 10px',
                      color: '#d1d5db',
                      borderBottom: '1px solid rgba(30,45,64,0.5)',
                    }}>
                      {parseInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ''))
        i++
      }
      elements.push(
        <ul key={key++} style={{ paddingLeft: 16, margin: '4px 0', listStyleType: 'disc' }}>
          {items.map((item, ii) => (
            <li key={ii} style={{ color: '#d1d5db', marginBottom: 2 }}>{parseInline(item)}</li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''))
        i++
      }
      elements.push(
        <ol key={key++} style={{ paddingLeft: 16, margin: '4px 0', listStyleType: 'decimal' }}>
          {items.map((item, ii) => (
            <li key={ii} style={{ color: '#d1d5db', marginBottom: 2 }}>{parseInline(item)}</li>
          ))}
        </ol>
      )
      continue
    }

    // Regular paragraph
    elements.push(
      <p key={key++} style={{ color: '#d1d5db', marginBottom: 4, lineHeight: 1.6 }}>
        {parseInline(line)}
      </p>
    )
    i++
  }

  return <div style={{ fontSize: '0.875rem' }}>{elements}</div>
}
