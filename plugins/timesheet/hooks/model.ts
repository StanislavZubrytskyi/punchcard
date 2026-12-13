// Raw facts in, numbers out. Nothing here touches the host: every figure the
// card, the status line, /hours, the reports and the CSV show comes from
// compute(), so any number can be recomputed from the session files.

export const MIN = 60_000
export const PAUSE_LIMIT = 15 * MIN
/** An open span whose last beat is older than this is treated as ended at the beat. */
export const STALE_BEAT = 3 * MIN
export const HOUR = 60 * MIN

export type ProjectSource = 'folder' | 'claude' | 'user'
export type SpanKind = 'turn' | 'agent'
export type Tag = { task?: string; stage?: string; summary?: string }
export type Span = { start: number; end: number; kind: SpanKind } & Tag
export type OpenSpan = { start: number; beat: number; kind: SpanKind } & Tag
export type SessionFile = {
  v: 1
  sessionId: string
  cwd: string
  title?: string
  project: string
  projectSource: ProjectSource
  spans: Span[]
  open: OpenSpan | null
  /** false: the session never drew on any surface (claude -p, plugin checks, SDK runs): not work. Missing in old files: counts. */
  drawn?: boolean
  /** Task and stage of the last workflow_set: later spans start with them. */
  tag?: { task?: string; stage?: string }
}

export type Range = { from: number; to: number }
export type SegKind = 'claude' | 'agent' | 'pause'
export type Segment = {
  start: number
  end: number
  kind: SegKind
  project: string
  task: string
  stage: string
  summary: string
  sessionId: string
  /** Local date, YYYY-MM-DD. */
  day: string
}
export type ProjectTotal = { project: string; workMs: number; claudeMs: number; pauseMs: number }
export type DayTotal = { day: string; workMs: number; claudeMs: number }
export type TaskDay = {
  project: string
  task: string
  day: string
  workMs: number
  claudeMs: number
  summaries: string[]
  stages: string[]
  titles: string[]
}
export type Computed = {
  segments: Segment[]
  total: { workMs: number; claudeMs: number; pauseMs: number }
  projects: ProjectTotal[]
  days: DayTotal[]
  taskDays: TaskDay[]
  /** Projects with a session whose span is open and fresh at `now`, with its task. */
  live: { project: string; task: string; sessionId: string }[]
  /** True when the projects' own times add up to more than the wall-clock total (parallel work). */
  isParallel: boolean
}

type Item = {
  start: number
  end: number
  pri: 0 | 1 | 2
  project: string
  sessionId: string
  task: string
  stage: string
  summary: string
  title: string
}

export const pad2 = (n: number) => String(n).padStart(2, '0')
export const dayKey = (ms: number) => {
  const d = new Date(ms)

  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}
export const startOfDay = (ms: number) => {
  const d = new Date(ms)

  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}
const nextMidnight = (ms: number) => {
  const d = new Date(ms)

  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()
}

/** Monday 00:00 local of the week holding `ms`. */
export const startOfWeek = (ms: number) => {
  const d = new Date(ms)
  const back = (d.getDay() + 6) % 7

  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back).getTime()
}
export const startOfMonth = (ms: number) => {
  const d = new Date(ms)

  return new Date(d.getFullYear(), d.getMonth(), 1).getTime()
}

export const todayRange = (now: number): Range => ({ from: startOfDay(now), to: nextMidnight(now) })
export const weekRange = (now: number): Range => {
  const from = startOfWeek(now)
  const d = new Date(from)

  return { from, to: new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7).getTime() }
}
export const monthRange = (year: number, month0: number): Range => ({
  from: new Date(year, month0, 1).getTime(),
  to: new Date(year, month0 + 1, 1).getTime(),
})

/** The project a folder stands for: its last segment (either slash), a worktree's repo. */
export function projectFromCwd(cwd: string): string {
  // A worktree inside a repo (<repo>/.claude/worktrees/<name>): the repo.
  const wt = /^(.*)[\\/]\.claude[\\/]worktrees[\\/][^\\/]+/.exec(cwd)
  if (wt !== null && wt[1] !== undefined) return projectFromCwd(wt[1])
  const parts = cwd.split(/[\\/]/).filter(Boolean)

  return parts[parts.length - 1] ?? cwd
}

/** End of an open span at `now`: live while its beat is fresh, else cut at the beat. */
export function openEnd(o: OpenSpan, now: number): number {
  const end = now - o.beat <= STALE_BEAT ? now : o.beat

  return Math.max(end, o.start)
}

export function isOpenLive(o: OpenSpan, now: number): boolean {
  return now - o.beat <= STALE_BEAT
}

/** Everything one session contributes: its work spans and the pauses between them. */
function sessionItems(s: SessionFile, now: number, noTask: string): { items: Item[]; live: boolean; liveTask: string } {
  const raw: (Span | (OpenSpan & { end: number }))[] = s.spans.filter(x => x.end > x.start)
  let live = false
  if (s.open !== null) {
    const end = openEnd(s.open, now)
    live = isOpenLive(s.open, now)
    if (end > s.open.start) raw.push({ ...s.open, end })
  }
  raw.sort((a, b) => a.start - b.start || a.end - b.end)

  const base = {
    project: s.project,
    sessionId: s.sessionId,
    title: s.title ?? '',
  }
  const label = (sp: Tag) => ({
    task: sp.task !== undefined && sp.task !== '' ? sp.task : s.title !== undefined && s.title !== '' ? s.title : noTask,
    stage: sp.stage ?? '',
    summary: sp.summary ?? '',
  })
  const items: Item[] = []
  let curEnd = Number.NEGATIVE_INFINITY
  for (const sp of raw) {
    items.push({ ...base, ...label(sp), start: sp.start, end: sp.end, pri: sp.kind === 'turn' ? 0 : 1 })
    // A pause belongs to the span that follows it: the user prepared that request.
    if (curEnd !== Number.NEGATIVE_INFINITY && sp.start > curEnd && sp.start - curEnd < PAUSE_LIMIT) {
      items.push({ ...base, ...label(sp), start: curEnd, end: sp.start, pri: 2 })
    }
    curEnd = Math.max(curEnd, sp.end)
  }

  const o = s.open
  const liveTask = o === null ? noTask : label(o).task

  return { items, live, liveTask }
}

const KIND: Record<0 | 1 | 2, SegKind> = { 0: 'claude', 1: 'agent', 2: 'pause' }

const cmp = (a: Item, b: Item) =>
  a.pri - b.pri || a.start - b.start || (a.sessionId < b.sessionId ? -1 : a.sessionId > b.sessionId ? 1 : 0)

function sweep(items: Item[]): { start: number; end: number; it: Item }[] {
  const sorted = [...items].sort((a, b) => a.start - b.start)
  const cutSet = new Set<number>()
  for (const it of items) {
    cutSet.add(it.start)
    cutSet.add(it.end)
  }
  const cuts = [...cutSet].sort((a, b) => a - b)
  const out: { start: number; end: number; it: Item }[] = []
  let idx = 0
  let active: Item[] = []
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i] as number
    const b = cuts[i + 1] as number
    while (idx < sorted.length && (sorted[idx] as Item).start <= a) active.push(sorted[idx++] as Item)
    active = active.filter(x => x.end > a)
    if (active.length === 0) continue
    const best = active.reduce((m, x) => (cmp(x, m) < 0 ? x : m))
    const prev = out[out.length - 1]
    if (
      prev !== undefined &&
      prev.end === a &&
      prev.it.pri === best.pri &&
      prev.it.sessionId === best.sessionId &&
      prev.it.task === best.task &&
      prev.it.stage === best.stage &&
      prev.it.summary === best.summary
    ) {
      prev.end = b
    } else out.push({ start: a, end: b, it: best })
  }

  return out
}

/**
 * The one place numbers are made.
 *
 * Per project the time of all its sessions is unioned (two open sessions of one
 * project never count twice); projects are counted separately. Pauses shorter
 * than 15 minutes between consecutive spans of a session count as work and
 * belong to the following span. Segments are clipped to `range` and cut at
 * local midnight. `noTask` names a span with no task and no session title
 * (the dictionary's text; the caller passes it).
 */
export function compute(sessions: readonly SessionFile[], range: Range, now: number, noTask = ''): Computed {
  const byProject = new Map<string, Item[]>()
  const live: Computed['live'] = []
  for (const s of sessions) {
    const r = sessionItems(s, now, noTask)
    if (r.live && s.open !== null) {
      live.push({ project: s.project, task: r.liveTask, sessionId: s.sessionId })
    }
    for (const it of r.items) {
      if (it.end <= range.from || it.start >= range.to) continue
      const list = byProject.get(it.project)
      if (list === undefined) byProject.set(it.project, [it])
      else list.push(it)
    }
  }

  const segments: Segment[] = []
  for (const [project, items] of byProject) {
    for (const piece of sweep(items)) {
      let s = Math.max(piece.start, range.from)
      const e = Math.min(piece.end, range.to)
      while (s < e) {
        const cut = Math.min(e, nextMidnight(s))
        segments.push({
          start: s,
          end: cut,
          kind: KIND[piece.it.pri],
          project,
          task: piece.it.task,
          stage: piece.it.stage,
          summary: piece.it.summary,
          sessionId: piece.it.sessionId,
          day: dayKey(s),
        })
        s = cut
      }
    }
  }
  segments.sort((a, b) => a.start - b.start || (a.project < b.project ? -1 : a.project > b.project ? 1 : 0))

  // Wall-clock totals: one union over all sessions and projects, so parallel work
  // never adds up past real time. Per-project numbers stay per-project unions.
  const total = { workMs: 0, claudeMs: 0, pauseMs: 0 }
  const days = new Map<string, DayTotal>()
  const everything = [...byProject.values()].flat()
  for (const piece of sweep(everything)) {
    let s = Math.max(piece.start, range.from)
    const e = Math.min(piece.end, range.to)
    while (s < e) {
      const cut = Math.min(e, nextMidnight(s))
      const ms = cut - s
      total.workMs += ms
      if (piece.it.pri === 2) total.pauseMs += ms
      else total.claudeMs += ms
      const day = dayKey(s)
      const d = days.get(day) ?? { day, workMs: 0, claudeMs: 0 }
      d.workMs += ms
      if (piece.it.pri !== 2) d.claudeMs += ms
      days.set(day, d)
      s = cut
    }
  }
  const projects = new Map<string, ProjectTotal>()
  const tasks = new Map<string, TaskDay>()
  const titles = new Map<string, string>()
  for (const s of sessions) if (s.title !== undefined) titles.set(s.sessionId, s.title)

  for (const g of segments) {
    const ms = g.end - g.start
    const isClaude = g.kind !== 'pause'
    const p = projects.get(g.project) ?? { project: g.project, workMs: 0, claudeMs: 0, pauseMs: 0 }
    p.workMs += ms
    if (isClaude) p.claudeMs += ms
    else p.pauseMs += ms
    projects.set(g.project, p)

    const key = `${g.project}\u0000${g.task}\u0000${g.day}`
    const t =
      tasks.get(key) ??
      ({ project: g.project, task: g.task, day: g.day, workMs: 0, claudeMs: 0, summaries: [], stages: [], titles: [] } as TaskDay)
    t.workMs += ms
    if (isClaude) t.claudeMs += ms
    if (g.summary !== '' && !t.summaries.includes(g.summary)) t.summaries.push(g.summary)
    if (g.stage !== '' && !t.stages.includes(g.stage)) t.stages.push(g.stage)
    const title = titles.get(g.sessionId)
    if (title !== undefined && title !== '' && !t.titles.includes(title)) t.titles.push(title)
    tasks.set(key, t)
  }

  const taskDays = [...tasks.values()]
  const firstDay = new Map<string, string>()
  for (const t of taskDays) {
    const k = `${t.project}\u0000${t.task}`
    const cur = firstDay.get(k)
    if (cur === undefined || t.day < cur) firstDay.set(k, t.day)
  }
  taskDays.sort((a, b) => {
    if (a.project !== b.project) return a.project < b.project ? -1 : 1
    const fa = firstDay.get(`${a.project}\u0000${a.task}`) as string
    const fb = firstDay.get(`${b.project}\u0000${b.task}`) as string
    if (fa !== fb) return fa < fb ? -1 : 1
    if (a.task !== b.task) return a.task < b.task ? -1 : 1

    return a.day < b.day ? -1 : a.day > b.day ? 1 : 0
  })

  return {
    segments,
    total,
    projects: [...projects.values()].sort((a, b) => b.workMs - a.workMs || (a.project < b.project ? -1 : 1)),
    days: [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1)),
    taskDays,
    live,
    isParallel: [...projects.values()].reduce((a, p) => a + p.workMs, 0) > total.workMs + 1000,
  }
}

// ---- billable time -------------------------------------------------------

/** How billable time is rounded: up to `stepMin` minutes (0 = not at all), per project-day or per task-day. */
export type Rule = { stepMin: 0 | 5 | 15 | 30; per: 'project-day' | 'task-day' }

/** `ms` rounded up to the rule's step (unchanged for step 0). */
export const roundUp = (ms: number, stepMin: number) => (stepMin <= 0 ? ms : Math.ceil(ms / (stepMin * MIN) - 1e-9) * stepMin * MIN)

/** Under a minute of work: hidden in every list, and never billed. */
export const isShown = (ms: number) => ms >= MIN

/** What the client report shows for one task-day: rounded when the rule rounds per task-day, exact otherwise. */
export const taskDayMs = (t: TaskDay, rule: Rule) => (rule.per === 'task-day' ? roundUp(t.workMs, rule.stepMin) : t.workMs)

/**
 * Billable time in ms of one project (null: every project, each counted alone):
 * per project-day or per task-day, units under a minute dropped, each rounded up
 * to the rule's step, then added up. Hours only at display time.
 */
export function billable(c: Computed, project: string | null, rule: Rule): number {
  const rows = c.taskDays.filter(t => project === null || t.project === project)
  const units = new Map<string, number>()
  for (const t of rows) {
    const k = rule.per === 'task-day' ? `${t.project}\u0000${t.task}\u0000${t.day}` : `${t.project}\u0000${t.day}`
    units.set(k, (units.get(k) ?? 0) + t.workMs)
  }
  let ms = 0
  for (const v of units.values()) if (isShown(v)) ms += roundUp(v, rule.stepMin)

  return ms
}

// ---- periods -------------------------------------------------------------

export type Period = { range: Range; label: string; title: string }

export function derivedTitle(text: string): string {
  const line = text.split('\n').find(l => l.trim() !== '') ?? ''
  const t = Array.from(line.trim().replace(/\s+/g, ' '))

  return t.length > 60 ? `${t.slice(0, 59).join('').trimEnd()}…` : t.join('')
}

// ---- recent tasks (the desktop pane) ---------------------------------------

export type RecentTask = {
  project: string
  task: string
  stage: string
  /** Start of the group's first segment, ms. */
  start: number
  /** End of the group's last segment, ms. */
  end: number
  workMs: number
}

/**
 * The latest tasks of a computed range: segments grouped by project, task and
 * local day, newest end first. `stage` is the one of the group's last segment.
 */
export function recentTasks(c: Computed, limit: number): RecentTask[] {
  const groups = new Map<string, RecentTask>()
  for (const g of c.segments) {
    const key = `${g.project}\u0000${g.task}\u0000${g.day}`
    const cur = groups.get(key)
    if (cur === undefined) {
      groups.set(key, { project: g.project, task: g.task, stage: g.stage, start: g.start, end: g.end, workMs: g.end - g.start })
      continue
    }
    cur.start = Math.min(cur.start, g.start)
    if (g.end >= cur.end) {
      cur.end = g.end
      if (g.stage !== '') cur.stage = g.stage
    }
    cur.workMs += g.end - g.start
  }

  return [...groups.values()].sort((a, b) => b.end - a.end || (a.task < b.task ? -1 : 1)).slice(0, limit)
}
