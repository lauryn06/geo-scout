import type { Target } from '../types/analysis'

const esc = (v: string | number) => {
  const s = String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function targetsToCsv(targets: Target[]): string {
  const header = ['rank', 'target', 'relative_score', 'relative_class', 'area_ha', 'missing_inputs', 'data_status']
  const rows = targets.map((t) => [
    t.rank, t.name, t.score.toFixed(2), t.class, t.areaHa, t.missingInputs.join('; '), 'MOCK',
  ])
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
}

export function downloadText(filename: string, text: string, mime = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}