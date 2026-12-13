import { expect, test } from 'claude-code/testing'

import { toCsv } from './csv'
import { t } from './i18n'
import { overviewReport } from './report'
import { billable, compute, dayKey, recentTasks, roundUp, taskDayMs, HOUR, MIN, type SessionFile, type Span, type TaskDay } from './model'

const PARALLEL_NOTE = t('uk', 'parallelOverview')
const UK = { lang: 'uk', rounding: { stepMin: 15, per: 'task-day' } } as const

const at = (h: number, m: number, day = 10) => new Date(2026, 11, day, h, m).getTime()
const DAY = { from: at(0, 0, 1), to: at(0, 0, 31) }
const NOW = at(23, 0, 20)

const sess = (id: string, project: string, spans: Partial<Span>[], extra: Partial<SessionFile> = {}): SessionFile => ({
  v: 1,
  sessionId: id,
  cwd: `/x/${project}`,
  project,
  projectSource: 'folder',
  spans: spans.map(s => ({ kind: 'turn' as const, ...s }) as Span),
  open: null,
  ...extra,
})
const min = (ms: number) => ms / MIN

test('a 10-minute turn is 10 minutes of Claude and 10 of work', async () => {
  const c = compute([sess('a', 'P', [{ start: at(10, 0), end: at(10, 10) }])], DAY, NOW)
  expect(min(c.total.claudeMs)).toBe(10)
  expect(min(c.total.workMs)).toBe(10)
  expect(c.total.pauseMs).toBe(0)
})

test('a pause of 14 minutes counts, a pause of 15 does not', async () => {
  const two = (gap: number) =>
    compute([sess('a', 'P', [{ start: at(10, 0), end: at(10, 10) }, { start: at(10, 10 + gap), end: at(10, 20 + gap) }])], DAY, NOW)
  const short = two(14)
  expect(min(short.total.workMs)).toBe(10 + 10 + 14)
  expect(min(short.total.claudeMs)).toBe(20)
  expect(min(short.total.pauseMs)).toBe(14)
  const long = two(15)
  expect(min(long.total.workMs)).toBe(20)
  expect(long.total.pauseMs).toBe(0)
})

test('a pause belongs to the task of the span that follows it', async () => {
  const c = compute(
    [sess('a', 'P', [{ start: at(10, 0), end: at(10, 10), task: 'A' }, { start: at(10, 20), end: at(10, 30), task: 'B' }])],
    DAY,
    NOW,
  )
  const b = c.taskDays.find(t => t.task === 'B')
  expect(min(b?.workMs ?? 0)).toBe(20)
  expect(min(c.taskDays.find(t => t.task === 'A')?.workMs ?? 0)).toBe(10)
})

test('an agent that outlives the turn counts to its end; overlap with the next turn is not doubled', async () => {
  const c = compute(
    [
      sess('a', 'P', [
        { start: at(10, 0), end: at(10, 10), kind: 'turn' },
        { start: at(10, 10), end: at(10, 40), kind: 'agent' },
        { start: at(10, 30), end: at(10, 50), kind: 'turn' },
      ]),
    ],
    DAY,
    NOW,
  )
  expect(min(c.total.claudeMs)).toBe(50)
  expect(min(c.total.workMs)).toBe(50)
  expect(c.segments.some(s => s.kind === 'agent')).toBe(true)
})

test('parallel sessions of one project are unioned; different projects each get their time', async () => {
  const a = sess('a', 'P', [{ start: at(10, 0), end: at(11, 0) }])
  const b = sess('b', 'P', [{ start: at(10, 30), end: at(11, 30) }])
  const same = compute([a, b], DAY, NOW)
  expect(min(same.total.workMs)).toBe(90)
  expect(same.projects).toHaveLength(1)

  const other = compute([a, sess('b', 'Q', [{ start: at(10, 30), end: at(11, 30) }])], DAY, NOW)
  expect(other.projects.map(p => [p.project, min(p.workMs)]).sort()).toEqual([['P', 60], ['Q', 60]])
})

test('a span across midnight is split by local day: 10 and 20 minutes', async () => {
  const c = compute([sess('a', 'P', [{ start: at(23, 50, 10), end: at(0, 20, 11) }])], DAY, NOW)
  expect(c.days.map(d => [d.day, min(d.workMs)])).toEqual([['2026-12-10', 10], ['2026-12-11', 20]])
  expect(dayKey(at(0, 20, 11))).toBe('2026-12-11')
})

test('an open span is live up to now, and a dead one is cut at its beat', async () => {
  const now = at(12, 0)
  const live = compute([sess('a', 'P', [], { open: { start: at(11, 0), beat: at(11, 59), kind: 'turn' } })], DAY, now)
  expect(min(live.total.workMs)).toBe(60)
  expect(live.live).toHaveLength(1)
  const dead = compute([sess('a', 'P', [], { open: { start: at(9, 0), beat: at(9, 30), kind: 'turn' } })], DAY, now)
  expect(min(dead.total.workMs)).toBe(30)
  expect(dead.live).toHaveLength(0)
})

test('rounding: 1 h 1 min becomes 1,25 and the total is the sum of rounded task-days', async () => {
  const TD15 = { stepMin: 15, per: 'task-day' } as const
  const quarters = (t: TaskDay | undefined) => (t === undefined ? 0 : taskDayMs(t, TD15) / (15 * MIN))
  expect(roundUp(61 * MIN, 15) / HOUR).toBe(1.25)
  expect(roundUp(60 * MIN, 15) / HOUR).toBe(1)
  const c = compute(
    [
      sess('a', 'P', [
        { start: at(9, 0), end: at(10, 1), task: 'A' },
        { start: at(14, 0), end: at(14, 31), task: 'B' },
        { start: at(9, 0, 11), end: at(9, 5, 11), task: 'A' },
      ]),
    ],
    DAY,
    NOW,
  )
  expect(quarters(c.taskDays.find(t => t.task === 'A' && t.day === '2026-12-10'))).toBe(5)
  expect(quarters(c.taskDays.find(t => t.task === 'B'))).toBe(3)
  expect(quarters(c.taskDays.find(t => t.task === 'A' && t.day === '2026-12-11'))).toBe(1)
  expect(billable(c, 'P', TD15) / HOUR).toBe(2.25)
})

test('CSV minutes add up to the work time of compute()', async () => {
  const c = compute(
    [
      sess('a', 'P', [{ start: at(23, 50), end: at(0, 20, 11), task: 'T, "q"' }, { start: at(0, 30, 11), end: at(1, 0, 11), kind: 'agent' }]),
      sess('b', 'Q', [{ start: at(9, 0), end: at(9, 45) }]),
    ],
    DAY,
    NOW,
  )
  const csv = toCsv(c, 'uk').replace(/^\uFEFF/, '')
  const lines = csv.trim().split('\n')
  expect(lines[0]).toContain('хвилини')
  expect(lines).toHaveLength(c.segments.length + 1)
  let sum = 0
  for (const l of lines.slice(1)) {
    // the minutes column is the 8th; quoted cells hold no newline here
    const cells = l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) as string[]
    sum += Number(cells[7]?.replace(/,$/, ''))
  }
  expect(Math.abs(sum - min(c.total.workMs))).toBeLessThan(0.05)
  expect(csv).toContain('"T, ""q"""')
})

test('totals are the wall-clock union of all projects; each project keeps its own time', async () => {
  const a = sess('a', 'P', [{ start: at(10, 0), end: at(11, 0) }])
  const b = sess('b', 'Q', [{ start: at(10, 30), end: at(11, 30) }])
  const c = compute([a, b], DAY, NOW)
  expect(min(c.total.workMs)).toBe(90)
  expect(min(c.total.claudeMs)).toBe(90)
  expect(c.projects.map(p => [p.project, min(p.workMs)]).sort()).toEqual([['P', 60], ['Q', 60]])
  expect(c.days.map(d => min(d.workMs))).toEqual([90])
  expect(c.isParallel).toBe(true)
  const html = overviewReport(c, { range: DAY, label: '2026-12', title: 'грудень 2026' }, NOW, UK)
  expect(html).toContain(PARALLEL_NOTE)
  expect(overviewReport(compute([a], DAY, NOW), { range: DAY, label: 'x', title: 'x' }, NOW, UK)).not.toContain(PARALLEL_NOTE)
  const apart = compute([a, sess('c', 'Q', [{ start: at(12, 0), end: at(12, 30) }])], DAY, NOW)
  expect(apart.isParallel).toBe(false)
  expect(min(apart.total.workMs)).toBe(90)
})

test('recentTasks groups by project, task and day, newest first, with the last stage', async () => {
  const c = compute(
    [
      sess('a', 'P', [
        { start: at(9, 0), end: at(9, 10), task: 'Старе', stage: 'Бриф' },
        { start: at(11, 0), end: at(11, 10), task: 'Нове', stage: 'Збірка' },
        { start: at(11, 20), end: at(11, 30), task: 'Нове', stage: 'Перевірка' },
      ]),
      sess('b', 'Q', [{ start: at(10, 0), end: at(10, 5), task: 'Середнє' }, { start: at(9, 0, 9), end: at(9, 20, 9), task: 'Учора' }]),
    ],
    DAY,
    NOW,
  )
  const r = recentTasks(c, 3)
  expect(r.map(t => t.task)).toEqual(['Нове', 'Середнє', 'Старе'])
  expect(r[0]?.stage).toBe('Перевірка')
  expect(r[0]?.start).toBe(at(11, 0))
  expect(min(r[0]?.workMs ?? 0)).toBe(30)
  expect(recentTasks(c, 10).length).toBe(4)
  expect(recentTasks(compute([], DAY, NOW), 5)).toEqual([])
})
