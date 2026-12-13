import type { ChatAnswer, ChatEntry } from '../types'
import { blockOf, periodAnswer, rowsOf } from './chat'
import { tilde } from './config'
import { toCsv } from './csv'
import { fmt, list, t, type Lang } from './i18n'
import { billable, dayKey, monthRange, pad2, todayRange, weekRange, type Period, type SessionFile } from './model'
import { clientReport, overviewReport } from './report'
import { computeIn, config, ensure, PANE, refresh, save, sessionsNow, type St } from './session'
import { polishMissing } from './titles'
import { BG } from './ui/pieces'

// /hours: its arguments, what it answers (as data: chatText() and the desktop
// card are both drawn from it), and the answers kept for the card.

const PERIOD_EN = { month: ['month'], week: ['week'] }

/** Period words: English always, the UI language's, and Ukrainian. */
const wordsOf = (lang: Lang, key: 'periodMonth' | 'periodWeek') =>
  new Set([...(key === 'periodMonth' ? PERIOD_EN.month : PERIOD_EN.week), ...list(lang, key), ...list('uk', key)].map(w => w.toLowerCase()))

/** "", a month word, a week word, "YYYY-MM". */
export function parsePeriod(word: string, now: number, lang: Lang): Period | undefined {
  const w = word.trim().toLowerCase()
  const d = new Date(now)
  const monthTitle = (y: number, mo: number) => t(lang, 'monthTitle', { month: fmt.monthNom(lang, mo), y })
  if (w === '' || wordsOf(lang, 'periodMonth').has(w)) {
    return { range: monthRange(d.getFullYear(), d.getMonth()), label: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`, title: monthTitle(d.getFullYear(), d.getMonth()) }
  }
  if (wordsOf(lang, 'periodWeek').has(w)) {
    const r = weekRange(now)
    const from = dayKey(r.from)

    return { range: r, label: t(lang, 'weekLabel', { date: from }), title: t(lang, 'weekTitle', { date: fmt.dayLabel(lang, from) }) }
  }
  const m = /^(\d{4})-(\d{2})$/.exec(w)
  if (m !== null) {
    const y = Number(m[1])
    const mo = Number(m[2]) - 1
    if (mo >= 0 && mo <= 11) return { range: monthRange(y, mo), label: `${y}-${pad2(mo + 1)}`, title: monthTitle(y, mo) }
  }

  return undefined
}

const splitArgs = (words: string[], now: number, lang: Lang): { period: Period; rest: string[] } => {
  const rest: string[] = []
  let period: Period | undefined
  for (const w of words) {
    const p = period === undefined && w !== '' ? parsePeriod(w, now, lang) : undefined
    if (p !== undefined) period = p
    else rest.push(w)
  }

  return { period: period ?? (parsePeriod('', now, lang) as Period), rest }
}

/**
 * Everything this command writes goes to `<data folder>/<safeName(...)>.html` or `.csv`: the data folder is a fixed
 * directory from the settings, the file name is sanitized by safeName (no separators, no leading dots, 80 chars at most).
 * The files are static reports (HTML with inline styles, no scripts) and plain CSV.
 */
/** A project name as a file name: no path separators or reserved characters, no leading dots or "..", at most 80 characters. */
export function safeName(name: string): string {
  const s = name
    .replace(/[\/\\:*?"'<>|&^%!`$;()\u0000-\u001f]/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/^[.\s]+/, '')
    .trim()
  const cut = Array.from(s).slice(0, 80).join('').trim()

  return cut === '' ? 'project' : cut
}

/**
 * Opens a file in its default app; false when that did not work. The program names are fixed
 * literals per platform (open / xdg-open / cmd start); the only variable part is the path of
 * a file this mod just wrote: <data folder>/<sanitized name>.html (or .csv).
 */
async function openFile($: any, path: string): Promise<boolean> {
  try {
    const info = (await $.session.info().catch(() => undefined)) as { platform?: string } | undefined
    const platform = info?.platform
    let r: { exitCode: number }
    if (platform === 'windows') r = (await $.process.run(['cmd', '/c', 'start', '', path])) as { exitCode: number }
    else if (platform === 'linux' || platform === 'wsl') r = (await $.process.run(['xdg-open', path])) as { exitCode: number }
    else r = (await $.process.run(['open', path])) as { exitCode: number }

    return r.exitCode === 0
  } catch {
    return false
  }
}

const done = (title: string, sub: string): ChatAnswer => ({ kind: 'done', title, sub })
const fail = (title: string, sub: string): ChatAnswer => ({ kind: 'error', title, sub })

/** What /hours answers, as data. */
export async function hoursCommand($: any, st: St, args: string): Promise<ChatAnswer> {
  await ensure($, st)
  const cfg = await config($, st)
  const { lang } = cfg
  const now: number = await $.clock.now()
  const words = args.trim().split(/\s+/).filter(Boolean)
  let all = await sessionsNow($, st)
  const root = st.root
  await polishMissing($, cfg, all)
  all = await sessionsNow($, st)
  const calc = (r: Period['range']) => computeIn($, st, all, r, now)
  const home: string | undefined = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
  const where = (opened: boolean, path: string) => `${opened ? '' : `${t(lang, 'openFailed')} · `}${tilde(path, home)}`

  if (words.length === 0) {
    await $.ui.open({ id: PANE, title: t(lang, 'paneTitle'), backgroundColor: BG })
    const today = await calc(todayRange(now))
    const week = await calc(weekRange(now))

    return { kind: 'today', todayMs: today.total.workMs, claudeMs: today.total.claudeMs, weekMs: week.total.workMs, today: blockOf(today), week: blockOf(week) }
  }

  const head = (words[0] as string).toLowerCase()
  if (head === 'project') {
    const f = st.file as SessionFile
    const name = words.slice(1).join(' ')
    if (name === '') {
      const src = f.projectSource === 'user' ? 'sourceUser' : f.projectSource === 'claude' ? 'sourceClaude' : 'sourceFolder'

      return done(t(lang, 'projectShow', { project: f.project }), t(lang, src))
    }
    f.project = name
    f.projectSource = 'user'
    await save($, st)
    await refresh($, st)

    return done(t(lang, 'projectSet', { project: name }), t(lang, 'projectSetSub'))
  }
  if (head === 'report') {
    const { period, rest } = splitArgs(words.slice(1), now, lang)
    const c = await calc(period.range)
    const wanted = rest.join(' ')
    if (wanted === '') {
      const path = `${root}/${safeName(t(lang, 'fileOverview', { label: period.label }))}.html`
      await $.fs.write(path, overviewReport(c, period, now, cfg))
      const opened = await openFile($, path)

      return done(t(lang, opened ? 'overviewOpened' : 'overviewSaved', { period: period.title }), where(opened, path))
    }
    const known = c.projects.find(p => p.project.toLowerCase() === wanted.toLowerCase())
    if (known === undefined) {
      const names = rowsOf(c).map(r => r.project)

      return fail(t(lang, 'noTimeFor', { period: period.title, project: wanted }), names.length === 0 ? t(lang, 'noTimeYet') : t(lang, 'available', { names: names.join(', ') }))
    }
    const path = `${root}/${safeName(t(lang, 'fileClient', { project: known.project, label: period.label }))}.html`
    await $.fs.write(path, clientReport(c, known.project, period, now, cfg))
    const opened = await openFile($, path)
    const billed = fmt.hours(lang, billable(c, known.project, cfg.rounding))

    return done(
      t(lang, 'clientDone', { project: known.project, period: period.title, billed }),
      `${opened ? t(lang, 'openedInBrowser') : t(lang, 'openFailed')} · ${tilde(path, home)}`,
    )
  }

  if (head === 'export') {
    const { period } = splitArgs(words.slice(1), now, lang)
    const c = await calc(period.range)
    const path = `${root}/${safeName(t(lang, 'fileCsv', { label: period.label }))}.csv`
    await $.fs.write(path, toCsv(c, lang))
    const opened = await openFile($, path)
    const n = c.segments.length

    return done(t(lang, 'csvDone', { period: period.title, records: t(lang, 'records', { n }), time: fmt.duration(lang, c.total.workMs) }), where(opened, path))
  }

  const { period, rest } = splitArgs(words, now, lang)
  if (rest.length > 0) return fail(t(lang, 'notUnderstood', { words: rest.join(' ') }), t(lang, 'usage'))

  return periodAnswer(await calc(period.range), period, cfg.rounding)
}

// ---- answers kept with the conversation -------------------------------------

/** 'zubrytskyi-timesheet' is PLUGIN (session.ts): the engine reads state references as literals in the file that uses them. */
const ANSWERS = { plugin: 'zubrytskyi-timesheet', key: 'answers' } as const
const KEEP = 40
const MAX_CHARS = 90_000

/** Keeps the answer with the conversation, so its row can be drawn again later (scroll, reload, resume). */
export async function remember($: any, entry: ChatEntry) {
  try {
    for (let i = 0; i < 3; i++) {
      const cur = await $.state.get(ANSWERS)
      const kept = [...(cur.value ?? []).filter((x: ChatEntry) => !(x.args === entry.args && x.text === entry.text)), entry].slice(-KEEP)
      // a stored value may hold 100,000 characters: the oldest answers go first
      while (kept.length > 1 && JSON.stringify(kept).length > MAX_CHARS) kept.shift()
      const r = await $.state.set(ANSWERS, kept, { ifVersion: cur.version, lasts: 'transcript' })
      if (r.isSet) return
    }
  } catch {
    /* without it the row simply shows the markdown text */
  }
}

/** The stored answer of a row: the same arguments, and the row's text holds the text it was answered with. */
export const findAnswer = (kept: ChatEntry[], args: string, text: string): ChatAnswer | undefined =>
  [...kept].reverse().find(x => x.args === args.trim() && x.text !== '' && text.includes(x.text))?.answer
