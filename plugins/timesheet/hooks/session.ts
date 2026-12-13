import type { PluginOptions } from 'claude-code'

import { DEFAULTS, expandHome, resolveConfig, tilde, type Config } from './config'
import { fmt, t } from './i18n'
import { compute, derivedTitle, isOpenLive, projectFromCwd, todayRange, type Computed, type Range, type SessionFile, type Span, type Tag } from './model'
import { listSessions, readSession, writeSession, type SessionCache } from './store'
import { polishInBackground, readTitles } from './titles'

// The session file of this session: load, ensure, save, spans and the heartbeat.

/** The plugin's name: the pane id, the MCP server name of the tool. register.tsx and commands.ts repeat it as a literal where the engine reads it statically. */
export const PLUGIN = 'punchcard'
export const PANE = PLUGIN
export const PROJECT_TOOL_NAME = 'timesheet_project'
export const PROJECT_TOOL = `mcp__${PLUGIN}__${PROJECT_TOOL_NAME}`
/**
 * Optional: an optional workflow integration's tool. When some setup has it, its task and
 * stage tag the spans; nothing depends on it (no dependency is declared), and
 * any setup can name the task through timesheet_project's `task` instead.
 */
export const WF_TOOL = 'mcp__workflow__workflow_set'
const BEAT_MS = 60_000

export type St = {
  options: PluginOptions
  cfg: Promise<Config> | null
  file: SessionFile | null
  root: string
  timer: { cancel: () => void } | null
  queue: Promise<unknown>
  cache: SessionCache
  /** The OS temp folders (TMPDIR, TEMP, TMP), read once: sessions there are scripted runs. */
  tmpDirs: string[] | null
  /** One-time notices already shown in this load. */
  noticed: Set<string>
}
export const newState = (options: PluginOptions): St => ({
  options,
  cfg: null,
  file: null,
  root: '',
  timer: null,
  queue: Promise.resolve(),
  cache: new Map(),
  tmpDirs: null,
  noticed: new Set(),
})

/** The settings, resolved once per load (a failure is retried on the next call). */
export function config($: any, st: St): Promise<Config> {
  if (st.cfg === null) {
    st.cfg = resolveConfig(st.options, $).then(
      c => ((st.root = c.dataDir), c),
      err => {
        st.cfg = null
        throw err
      },
    )
  }

  return st.cfg
}

const clean = (tg: Tag): Tag => {
  const o: Tag = {}
  if (tg.task !== undefined && tg.task !== '') o.task = tg.task
  if (tg.stage !== undefined && tg.stage !== '') o.stage = tg.stage
  if (tg.summary !== undefined && tg.summary !== '') o.summary = tg.summary

  return o
}

export const closeOpen = (f: SessionFile, at: number) => {
  const o = f.open
  if (o === null) return
  const span: Span = { start: o.start, end: Math.max(at, o.start), kind: o.kind, ...clean(o) }
  f.spans.push(span)
  f.open = null
}

export const openSpan = (f: SessionFile, at: number, kind: 'turn' | 'agent') => {
  f.open = { start: at, beat: at, kind, ...clean(f.tag ?? {}) }
}

/** The first failed write tells once, in the UI language, that time is not being saved. */
async function writeFailed($: any, st: St, root: string): Promise<void> {
  try {
    const cfg = await config($, st)
    const home: string | undefined = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
    noticeOnce($, st, 'writeFailed', t(cfg.lang, 'noticeWriteFailed', { path: tilde(root, home) }))
  } catch {
    /* a notice is never worth a failure */
  }
}

export function save($: any, st: St): Promise<unknown> {
  const f = st.file
  if (f === null) return st.queue
  const snap = JSON.parse(JSON.stringify(f)) as SessionFile
  const root = st.root
  st.queue = st.queue.then(() => writeSession($, root, snap)).catch(() => writeFailed($, st, root))

  return st.queue
}

/** Whether the session draws on any surface now; undefined when the host cannot say (then the session is kept). */
async function surfacesDrawn($: any): Promise<boolean | undefined> {
  try {
    const list = (await $.session.surfaces()) as readonly unknown[]

    return Array.isArray(list) ? list.length > 0 : undefined
  } catch {
    return undefined
  }
}

/** A non-empty surfaces list makes the session drawn for good; returns true when the file changed. */
async function markDrawn($: any, f: SessionFile): Promise<boolean> {
  if (f.drawn === true) return false
  if ((await surfacesDrawn($)) !== true) return false
  f.drawn = true

  return true
}

export async function load($: any, st: St, id: string, isStart: boolean): Promise<SessionFile> {
  const cfg = await config($, st)
  const now: number = await $.clock.now()
  const cwd: string = await sessionDir($)
  let f = await readSession($, st.root, id, t(cfg.lang, 'noProject'))
  if (f === undefined) {
    f = { v: 1, sessionId: id, cwd, project: projectFromCwd(cwd), projectSource: 'folder', spans: [], open: null }
    const drawn = await surfacesDrawn($)
    if (drawn !== undefined) f.drawn = drawn
  } else {
    await markDrawn($, f)
    // A session that died with a span open: close it at its last beat, not at "now".
    if (f.open !== null && (isStart || !isOpenLive(f.open, now))) closeOpen(f, f.open.beat)
    if (f.projectSource === 'folder' && f.cwd !== cwd) {
      f.cwd = cwd
      f.project = projectFromCwd(cwd)
    }
  }
  st.file = f
  await save($, st)

  return f
}

/** The session's project root (follows worktree moves), else its cwd. */
async function sessionDir($: any): Promise<string> {
  try {
    const root: string = await $.session.root()
    if (typeof root === 'string' && root !== '') return root
  } catch {
    // fall through to cwd
  }

  return await $.session.cwd()
}

export async function ensure($: any, st: St): Promise<SessionFile> {
  await config($, st)
  const id: string = await $.session.id()
  if (st.file === null || st.file.sessionId !== id) {
    if (st.file !== null && st.file.open !== null) {
      closeOpen(st.file, await $.clock.now())
      await save($, st)
    }
    st.file = await load($, st, id, false)
  }
  if (st.timer === null) st.timer = $.clock.every(BEAT_MS, () => void tick($, st))
  // A desktop or remote client may attach after the start: from then on the session counts.
  if (await markDrawn($, st.file)) await save($, st)
  // The desktop app starts sessions in a pre-warmed folder and then moves them
  // into the real project or worktree: follow the session's root, while the
  // project still comes from the folder.
  if (st.file.projectSource === 'folder') {
    const cwd = await sessionDir($)
    if (cwd !== st.file.cwd) {
      st.file.cwd = cwd
      st.file.project = projectFromCwd(cwd)
      await save($, st)
    }
  }

  return st.file
}

async function agentsRunning($: any): Promise<boolean> {
  try {
    const list = (await $.agent.list()) as { kind: string; status: string }[]

    return list.some(a => a.kind === 'local_agent' && (a.status === 'running' || a.status === 'pending'))
  } catch {
    return false
  }
}

const slashes = (p: string) => p.replace(/\\/g, '/').replace(/\/+$/, '')

/** Sessions run in a temp folder are scripted runs (claude -p from a tool), not work. */
export const isScratch = (cwd: string, tmpDirs: readonly string[] = []) => {
  if (/^(\/private)?\/(tmp|var\/folders)\//.test(cwd)) return true
  const c = slashes(cwd).toLowerCase()

  return tmpDirs.some(d => d !== '' && (c === d || c.startsWith(`${d}/`)))
}

async function tmpDirsOf($: any, st: St): Promise<string[]> {
  if (st.tmpDirs === null) {
    const read = async (f: () => Promise<string | undefined>) => {
      try {
        return slashes((await f()) ?? '').toLowerCase()
      } catch {
        return ''
      }
    }
    st.tmpDirs = (await Promise.all([read(() => $.env.get('TMPDIR')), read(() => $.env.get('TEMP')), read(() => $.env.get('TMP'))])).filter(d => d !== '')
  }

  return st.tmpDirs
}

/** Every session on disk plus this one, with polished titles when the settings allow them. */
export async function sessionsNow($: any, st: St): Promise<SessionFile[]> {
  const cfg = await config($, st)
  const all = await listSessions($, st.root, st.cache, t(cfg.lang, 'noProject'))
  const cur = st.file
  const rest = cur === null ? all : all.filter(s => s.sessionId !== cur.sessionId)
  const tmp = await tmpDirsOf($, st)
  // the one place that decides what counts: not in a temp folder, and not a session that never drew on a surface
  const list = (cur === null ? rest : [...rest, cur]).filter(f => !isScratch(f.cwd, tmp) && f.drawn !== false)
  if (!cfg.rewriteTitles) return list
  const titles = await readTitles($, st.root)

  // an empty title is the "keep the raw first line" mark of a rewrite that failed
  return list.map(f => (titles[f.sessionId] !== undefined && titles[f.sessionId] !== '' ? { ...f, title: titles[f.sessionId] } : f))
}

/** compute() with the dictionary's name for a span without a task. */
export async function computeIn($: any, st: St, all: readonly SessionFile[], range: Range, now: number): Promise<Computed> {
  return compute(all, range, now, t((await config($, st)).lang, 'noTask'))
}

async function statusText($: any, st: St): Promise<string> {
  const { lang } = await config($, st)
  const now: number = await $.clock.now()
  const all = await sessionsNow($, st)
  const c = await computeIn($, st, all, todayRange(now), now)
  const cur = st.file
  const p = cur === null ? undefined : c.projects.find(x => x.project === cur.project)
  const head = t(lang, 'status', { today: fmt.duration(lang, c.total.workMs) })

  return cur === null ? head : head + t(lang, 'statusProject', { project: cur.project, time: fmt.duration(lang, p?.workMs ?? 0) })
}

export async function refresh($: any, st: St) {
  try {
    $.ui.status(await statusText($, st))
    $.ui.invalidate('ui.render')
  } catch {
    /* the screens are never worth breaking a turn */
  }
}

async function tick($: any, st: St) {
  try {
    const f = await ensure($, st)
    const now: number = await $.clock.now()
    if (f.open !== null) {
      const info = (await $.session.info().catch(() => undefined)) as { state?: { status: string } } | undefined
      const isIdle = info?.state?.status === 'idle'
      // Idle with a span open: the agents are done, or the turn ended without turn.complete (Esc).
      if (f.open.kind === 'agent' && !(await agentsRunning($))) closeOpen(f, now)
      else if (f.open.kind === 'turn' && isIdle && now - f.open.start > 5000 && !(await agentsRunning($))) closeOpen(f, f.open.beat)
      else f.open.beat = now
      await save($, st)
    }
    await refresh($, st)
  } catch {
    /* next beat tries again */
  }
}

// ---- what the hooks do -----------------------------------------------------

/** Shows a notice once per load (a toast; never worth failing for). */
function noticeOnce($: any, st: St, key: string, text: string) {
  if (st.noticed.has(key)) return
  st.noticed.add(key)
  try {
    $.ui.toast(text, { timeoutMs: 10_000 })
  } catch {
    /* no toast on this surface */
  }
}

/** A refused data folder, and data left behind in the default folder when another one is set. */
async function dataNotices($: any, st: St, cfg: Config) {
  const home: string | undefined = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
  if (cfg.dataDirRefused !== undefined) {
    noticeOnce($, st, 'dataDir', t(cfg.lang, 'noticeDataDir', { path: cfg.dataDirRefused, fallback: tilde(cfg.dataDir, home) }))
  }
  const old = await expandHome($, DEFAULTS.dataDir)
  if (old === cfg.dataDir) return
  const has = async (root: string) => {
    try {
      return (await listSessions($, root, new Map())).length > 0
    } catch {
      return false
    }
  }
  if ((await has(old)) && !(await has(cfg.dataDir))) {
    noticeOnce($, st, 'oldData', t(cfg.lang, 'noticeOldData', { old: tilde(old, home), current: tilde(cfg.dataDir, home) }))
  }
}

export async function onStart($: any, st: St) {
  const cfg = await config($, st)
  const { lang } = cfg
  await $.tool.register({
    name: PROJECT_TOOL_NAME,
    description: t(lang, 'toolDescription'),
    inputSchema: {
      type: 'object',
      properties: {
        project: { type: 'string', description: t(lang, 'toolProjectParam') },
        task: { type: 'string', description: t(lang, 'toolTaskParam') },
      },
    },
    isDeferred: false,
  })
  await $.command.register({ name: 'hours', description: t(lang, 'commandDescription'), argumentHint: t(lang, 'commandHint') })
  try {
    await dataNotices($, st, cfg)
  } catch {
    /* a notice is never worth a failed start */
  }
  st.file = await load($, st, await $.session.id(), true)
  st.timer?.cancel()
  st.timer = $.clock.every(BEAT_MS, () => void tick($, st))
  await refresh($, st)
}

export async function onPrompt($: any, st: St, text: string) {
  const f = await ensure($, st)
  const now: number = await $.clock.now()
  if (f.title === undefined || f.title === '') {
    const tl = derivedTitle(text)
    if (tl !== '') {
      f.title = tl
      // a scripted run (temp folder, or no surface drawn yet) gets no rewrite: it is not work and would spend tokens
      if (f.drawn !== false && !isScratch(f.cwd, await tmpDirsOf($, st))) polishInBackground($, await config($, st), f.sessionId, text)
    }
  }
  if (f.open === null || f.open.kind === 'agent') {
    closeOpen(f, now)
    openSpan(f, now, 'turn')
  }
  await save($, st)
  void refresh($, st)
}

export async function onTurnStart($: any, st: St) {
  const f = await ensure($, st)
  const now: number = await $.clock.now()
  if (f.open === null || f.open.kind === 'agent') {
    closeOpen(f, now)
    openSpan(f, now, 'turn')
    await save($, st)
  }
}

export async function onTurnComplete($: any, st: St, e: { agentId?: string; durationMs?: number }) {
  const f = await ensure($, st)
  const now: number = await $.clock.now()
  if (e.agentId !== undefined) {
    // A subagent finished: if no background agent is left, an "agent" span ends.
    if (f.open?.kind === 'agent' && !(await agentsRunning($))) {
      closeOpen(f, now)
      await save($, st)
      void refresh($, st)
    }

    return
  }
  if (f.open !== null) closeOpen(f, now)
  else if (typeof e.durationMs === 'number' && e.durationMs > 0) {
    f.spans.push({ start: now - e.durationMs, end: now, kind: 'turn', ...clean(f.tag ?? {}) })
  }
  if (await agentsRunning($)) openSpan(f, now, 'agent')
  await save($, st)
  void refresh($, st)
}

/** A client joined the session: it draws somewhere now (ensure marks it). */
export async function onAttach($: any, st: St) {
  await ensure($, st)
  await refresh($, st)
}

export async function onEnd($: any, st: St) {
  if (st.file !== null) {
    closeOpen(st.file, await $.clock.now())
    await save($, st)
  }
  st.timer?.cancel()
  st.timer = null
  st.file = null
  $.ui.status(undefined)
}

/**
 * timesheet_project: Claude names the project (unless the user already did) and/or
 * the current task, which tags the open span and the spans after it, as workflow_set does.
 */
export async function onProjectTool($: any, st: St, name: string, task = ''): Promise<{ deny: string } | { result: string }> {
  const f = await ensure($, st)
  const { lang } = await config($, st)
  if (name === '' && task === '') return { deny: t(lang, 'toolNeedsName') }
  const out: string[] = []
  if (name !== '') {
    if (f.projectSource === 'user') out.push(t(lang, 'toolUserSet', { project: f.project }))
    else {
      f.project = name
      f.projectSource = 'claude'
      out.push(t(lang, 'toolSet', { project: name }))
    }
  }
  if (task !== '') {
    const now: number = await $.clock.now()
    // a new task: the previous task's stage does not carry over
    f.tag = { task }
    if (f.open === null) openSpan(f, now, 'turn')
    else {
      f.open.task = task
      delete f.open.stage
    }
    out.push(t(lang, 'toolTaskSet', { task }))
  }
  await save($, st)
  void refresh($, st)

  return { result: out.join(' ') }
}

/** workflow_set: its task, stage and summary tag the open span and the spans after it. */
export async function onWorkflowSet($: any, st: St, task: string, stage: string, summary: string) {
  const f = await ensure($, st)
  const now: number = await $.clock.now()
  f.tag = { ...(task !== '' ? { task } : {}), ...(stage !== '' ? { stage } : {}) }
  if (f.open === null) openSpan(f, now, 'turn')
  const o = f.open as NonNullable<SessionFile['open']>
  if (task !== '') o.task = task
  if (stage !== '') o.stage = stage
  if (summary !== '') o.summary = summary
  await save($, st)
}
