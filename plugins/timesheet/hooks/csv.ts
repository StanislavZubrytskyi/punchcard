import { list, type Lang } from './i18n'
import { MIN, type Computed } from './model'

/** A cell a spreadsheet takes as text: a leading = + - @ tab or CR gets a ' (no formula), then quoting. */
const q = (raw: string) => {
  const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw

  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const clock = (ms: number) => {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')

  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/** One row per work segment and per counted pause; the minutes add up to compute()'s work time. */
export function toCsv(c: Computed, lang: Lang): string {
  const rows = c.segments.map(s =>
    [s.day, s.project, s.task, s.stage, s.kind, clock(s.start), clock(s.end), ((s.end - s.start) / MIN).toFixed(2), s.sessionId].map(q).join(','),
  )

  return `\uFEFF${[list(lang, 'csvHeader').map(q).join(','), ...rows].join('\n')}\n`
}
