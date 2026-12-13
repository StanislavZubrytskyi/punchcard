import type { ChatAnswer, ChatBlock, ChatRow } from '../types'
import { ell, fmt, padEndW, padStartW, t, textWidth, type Lang } from './i18n'
import { HOUR, MIN, billable, isShown, type Computed, type Period, type Rule } from './model'

// What /hours answers, as data (ChatAnswer) and as markdown. The desktop card (ui/chatcard.tsx)
// is drawn from the same data, so the two never disagree. Every figure comes from compute().

/** Projects under a minute are hidden in every answer, as in the pane. */
export const rowsOf = (c: Computed): ChatRow[] => c.projects.filter(p => isShown(p.workMs)).map(p => ({ project: p.project, ms: p.workMs }))

export const sumOf = (rows: ChatRow[]) => rows.reduce((a, r) => a + r.ms, 0)

export const percentOf = (ms: number, rows: ChatRow[]) => {
  const s = sumOf(rows)

  return s > 0 ? Math.round((ms / s) * 100) : 0
}

export function blockOf(c: Computed): ChatBlock {
  const rows = rowsOf(c)
  const realMs = c.total.workMs

  return { rows, realMs, isParallel: c.isParallel && sumOf(rows) > realMs + 1000 }
}

export function periodAnswer(c: Computed, period: Period, rule: Rule): ChatAnswer {
  return {
    kind: 'period',
    title: period.title,
    totalMs: c.total.workMs,
    claudeMs: c.total.claudeMs,
    days: c.days.filter(d => d.workMs > 0).length,
    billMs: billable(c, null, rule),
    block: blockOf(c),
  }
}

/** Billable ms of a period answer; answers stored before 1.0 carry quarters of an hour. */
export const billMsOf = (a: Extract<ChatAnswer, { kind: 'period' }>) => a.billMs ?? ((a.billQuarters ?? 0) * HOUR) / 4

export const parallelNote = (lang: Lang, b: ChatBlock) =>
  t(lang, 'parallelCard', { sum: fmt.duration(lang, sumOf(b.rows)), real: fmt.duration(lang, b.realMs) })
const parallelText = (lang: Lang, b: ChatBlock) => t(lang, 'parallelText', { sum: fmt.duration(lang, sumOf(b.rows)), real: fmt.duration(lang, b.realMs) })

/** Head of the /hours card and the first line of its text. */
export const todayParts = (lang: Lang, a: Extract<ChatAnswer, { kind: 'today' }>) => ({
  big: t(lang, 'todayBig', { time: fmt.duration(lang, a.todayMs) }),
  sub: t(lang, 'todaySub', { claude: fmt.duration(lang, a.claudeMs), week: fmt.duration(lang, a.weekMs) }),
})
export const periodParts = (lang: Lang, a: Extract<ChatAnswer, { kind: 'period' }>) => ({
  big: fmt.duration(lang, a.totalMs),
  sub: t(lang, 'periodSub', { period: a.title, days: t(lang, 'workDays', { n: a.days }), claude: fmt.duration(lang, a.claudeMs) }),
})

/** The week block shows only when the week holds more than today does. */
export const showWeek = (a: Extract<ChatAnswer, { kind: 'today' }>) =>
  a.week !== undefined && a.week.rows.length > 0 && Math.round(a.weekMs / MIN) !== Math.round(a.todayMs / MIN)

const NAME_MAX = 28

/** Aligned project lines for a fenced block: name, time, share (aligned by width). */
function table(lang: Lang, rows: ChatRow[]): string {
  const names = rows.map(r => ell(r.project, NAME_MAX))
  const times = rows.map(r => fmt.duration(lang, r.ms))
  const nw = Math.max(...names.map(textWidth))
  const tw = Math.max(...times.map(textWidth))

  return rows
    .map((r, i) => `${padEndW(names[i] as string, nw)}   ${padStartW(times[i] as string, tw)}   ${`${percentOf(r.ms, rows)}%`.padStart(4)}`)
    .join('\n')
}
const fence = (lang: Lang, rows: ChatRow[]) => `\`\`\`\n${table(lang, rows)}\n\`\`\``

/** The markdown of an answer: what the transcript, the terminal and the model's record show. */
export function chatText(lang: Lang, a: ChatAnswer): string {
  if (a.kind === 'done') return `✓ **${a.title}**\n\n${a.sub}`
  if (a.kind === 'error') return `⚠ **${a.title}**\n\n${a.sub}`
  if (a.kind === 'today') {
    const { big } = todayParts(lang, a)
    const out = [`${big} · ${t(lang, 'todaySubText', { claude: fmt.duration(lang, a.claudeMs), week: fmt.duration(lang, a.weekMs) })}`]
    if (a.today.rows.length === 0) out.push(t(lang, 'emptyToday'))
    else out.push(fence(lang, a.today.rows), ...(a.today.isParallel ? [parallelText(lang, a.today)] : []))
    if (showWeek(a) && a.week !== undefined) {
      out.push(t(lang, 'weekByProjectsText'), fence(lang, a.week.rows), ...(a.week.isParallel ? [parallelText(lang, a.week)] : []))
    }

    return out.join('\n\n')
  }
  const { big, sub } = periodParts(lang, a)
  const out = [`${big} · ${sub}`]
  if (a.block.rows.length === 0) out.push(t(lang, 'emptyPeriod'))
  else {
    out.push(
      fence(lang, a.block.rows),
      t(lang, 'billedText', { hours: fmt.decimal(lang, billMsOf(a) / HOUR) }),
      ...(a.block.isParallel ? [parallelText(lang, a.block)] : []),
    )
  }
  out.push(t(lang, 'breakdownText'))

  return out.join('\n\n')
}
