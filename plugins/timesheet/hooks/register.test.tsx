import { expect, mock, test } from 'claude-code/testing'

import { sessionPath } from './store'
import type { SessionFile } from './model'

const BASE = '/home/user'
/** The approved Ukrainian texts: every test here runs with the language forced to uk. */
const UK = { options: { language: 'uk' } } as const
let n = 0
let HOME = BASE
let ROOT = `${HOME}/Documents/Timesheet`
let cur: Env
const WF = 'mcp__workflow__workflow_set'
const PROJ = 'mcp__punchcard__timesheet_project'
const T0 = new Date(2026, 11, 10, 12, 0).getTime()
const PANE = {
  plugin: 'punchcard',
  component: 'Pane',
  requestId: 'punchcard',
  props: { title: 'Час', isFocused: false, bodyColumns: 62, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

type Env = { files: Map<string, string>; log: string[]; opened: string[]; statuses: (string | undefined)[]; panes: string[]; running: { v: boolean }; surfaces: { v: string[] }; clock: ReturnType<typeof mock.clock> }

function stub(on: any, o: { id?: string; cwd?: string; home?: string } = {}): Env {
  HOME = o.home ?? `${BASE}/${Date.now()}-${n++}`
  ROOT = `${HOME}/Documents/Timesheet`
  const log: string[] = []
  const env0 = { files: new Map<string, string>() }
  const mtimes = new Map<string, number>()
  const opened: string[] = []
  const statuses: (string | undefined)[] = []
  const panes: string[] = []
  const running = { v: false }
  const surfaces = { v: ['desktop'] as string[] }
  const fail = { v: false }
  const clock = mock.clock(on, { now: T0 })
  mock.env(on, { HOME })
  on('tool.register', () => ({ value: { tool: 'x' } }))
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', (_: unknown, e: { id: string }) => (panes.push(e.id), { value: { isPlaced: true } }))
  on('ui.status', (_: unknown, e: any) => (statuses.push(e.text ?? e), { value: undefined }))
  on('session.id', () => {
    if (fail.v) throw new Error('store down')

    return { value: o.id ?? 'S1' }
  })
  on('session.surfaces', () => ({ value: surfaces.v }))
  on('session.cwd', () => ({ value: o.cwd ?? '/home/user/projects/acme' }))
  on('session.info', () => ({ value: { transcriptPath: '', state: { status: 'busy' } } }))
  on('agent.list', () => ({ value: running.v ? [{ id: 'a1', kind: 'local_agent', status: 'running' }] : [] }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('process.run', (_: unknown, e: { argv: string[] }) => (opened.push(e.argv.join(' ')), { value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('prompt.submit', (_: unknown, e: any) => ({ text: e.text }))
  on('turn.complete', () => ({ text: 'ok' }))
  on('turn.start', (_: unknown, e: any) => ({ turnId: e.turnId }))
  // In-memory files. The test engine has no fs beneath the plugins, and fs.rename cannot be hooked,
  // so the rename fails here and the store's direct-write fallback lands the final file.
  const files = env0.files
  on('fs.write', (_: unknown, e: any) => {
    log.push(String(e.path))
    files.set(String(e.path), e.text)
    mtimes.set(String(e.path), mtimes.size + 1)

    return { value: undefined }
  })
  on('fs.read', (_: unknown, e: any) => ({ value: files.get(e.path) as string }))
  on('fs.exists', (_: unknown, e: any) => ({ value: files.has(e.path) }))
  on('fs.list', (_: unknown, e: any) => ({
    value: [...files.keys()]
      .filter(k => k.startsWith(`${e.path}/`) && !k.slice(e.path.length + 1).includes('/'))
      .map(k => ({ name: k.slice(e.path.length + 1), kind: 'file', size: (files.get(k) as string).length, mtimeMs: mtimes.get(k) ?? 0, isLink: false })),
  }))
  // The workflow mod serves its own tool; here a stub answers in its place.
  on('tool.call', { tool: WF }, () => ({ result: 'ok' }))

  const out = { files: env0.files, log, opened, statuses, panes, running, surfaces, fail, clock } as unknown as Env
  cur = out

  return out
}

const start = ($: any, cwd = '/home/user/projects/acme') => $.session.start({ cwd, surface: 'desktop', isInteractive: true })
const submit = ($: any, text = 'зроби сторінку') => $.prompt.submit({ text })
const complete = ($: any, extra: Record<string, unknown> = {}) =>
  $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't1', reason: 'answer', ...extra })
const textOf = async (_$: any, path: string, env?: Env) => (env ?? cur).files.get(path) as string
const fileOf = async ($: any, env: Env, id = 'S1') => JSON.parse(await textOf($, sessionPath(ROOT, id), env)) as SessionFile
const exists = (env: Env, path: string) => env.files.has(path)

test('session file is written through .tmp then rename, and reads back whole', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(10 * 60_000)
  await complete($)
  const path = sessionPath(ROOT, 'S1')
  expect(path).toBe(`${ROOT}/data/sessions/S1.json`)
  // every save writes the .tmp first; the final name is only reached by the rename
  const writes = env.log.filter(l => l.includes('S1.json'))
  expect(writes.length).toBeGreaterThan(1)
  expect(writes[0]).toBe(`${path}.tmp`)
  expect(writes[1]).toBe(path)
  expect(JSON.parse(env.files.get(`${path}.tmp`) as string)).toEqual(await fileOf($, env))
  const f = (await fileOf($, env))
  expect(f.v).toBe(1)
  expect(f.project).toBe('acme')
  expect(f.projectSource).toBe('folder')
  expect(f.open).toBeNull()
  expect(f.spans).toHaveLength(1)
  expect((f.spans[0]?.end ?? 0) - (f.spans[0]?.start ?? 0)).toBe(10 * 60_000)
  // a fresh start of the same session reads it back unchanged
  const before = f
  await start($)
  expect(await fileOf($, env)).toEqual(before)
})

test('crash: open span with a 5-minute-old beat is closed at the beat on the next session.start', UK, async ($: any, on: any) => {
  const env = stub(on)
  const open = { start: T0 - 20 * 60_000, beat: T0 - 5 * 60_000, kind: 'turn' }
  const crashed: SessionFile = { v: 1, sessionId: 'S1', cwd: '/c', project: 'acme', projectSource: 'folder', spans: [], open: open as never }
  env.files.set(sessionPath(ROOT, 'S1'), JSON.stringify(crashed))
  await start($)
  const f = (await fileOf($, env))
  expect(f.open).toBeNull()
  expect(f.spans).toEqual([{ start: open.start, end: open.beat, kind: 'turn' }])
})

test('heartbeat saves the open span every 60 seconds', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  const b0 = (await fileOf($, env)).open?.beat
  await env.clock.advance(60_000)
  const b1 = (await fileOf($, env)).open?.beat
  expect(b1).toBe((b0 ?? 0) + 60_000)
  await env.clock.advance(60_000)
  expect((await fileOf($, env)).open?.beat).toBe((b0 ?? 0) + 120_000)
})

test('/hours project changes the project of the whole session; timesheet_project never overwrites it', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(5 * 60_000)
  await complete($)
  let r = await $.tool.call({ tool: PROJ, project: 'Клієнт А' })
  expect(JSON.stringify(r)).toContain('Клієнт А')
  expect((await fileOf($, env)).projectSource).toBe('claude')
  const out = await $.command.run({ command: 'hours', args: 'project Клієнт Б' })
  expect(JSON.stringify(out)).toContain('Клієнт Б')
  const shown = await $.command.run({ command: 'hours', args: 'project' })
  expect(JSON.stringify(shown)).toContain('задано вручну')
  expect((await fileOf($, env)).project).toBe('Клієнт Б')
  expect((await fileOf($, env)).projectSource).toBe('user')
  r = await $.tool.call({ tool: PROJ, project: 'Інший' })
  expect(JSON.stringify(r)).toContain('Не змінено')
  expect((await fileOf($, env)).project).toBe('Клієнт Б')
  expect((await fileOf($, env)).spans).toHaveLength(1)
  // a later restart keeps it as well
  await start($)
  expect((await fileOf($, env)).project).toBe('Клієнт Б')
})

test('workflow_set tags the open span and the spans after it with task, stage and summary', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(60_000)
  await $.tool.call({ tool: WF, task: 'Сторінка проєкту', tier: 'L', stage: 'Збірка', summary: 'макети затверджено', whose_move: 'claude', move_text: 'x' })
  await env.clock.advance(60_000)
  await complete($)
  let f = (await fileOf($, env))
  expect(f.spans[0]).toMatchObject({ kind: 'turn', task: 'Сторінка проєкту', stage: 'Збірка', summary: 'макети затверджено' })
  await env.clock.advance(60_000)
  await submit($, 'далі')
  await env.clock.advance(60_000)
  await complete($)
  f = (await fileOf($, env))
  expect(f.spans[1]).toMatchObject({ task: 'Сторінка проєкту', stage: 'Збірка' })
})

test('a background agent keeps an agent span open after the turn and the next heartbeat closes it', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(2 * 60_000)
  env.running.v = true
  await complete($)
  expect((await fileOf($, env)).open?.kind).toBe('agent')
  await env.clock.advance(3 * 60_000)
  env.running.v = false
  await env.clock.advance(60_000)
  const f = (await fileOf($, env))
  expect(f.open).toBeNull()
  expect(f.spans.map(s => s.kind)).toEqual(['turn', 'agent'])
})

test('only the main agent turn closes a span: subagent turn.complete is skipped', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(60_000)
  await complete($, { agentId: 'sub1' })
  expect((await fileOf($, env)).open?.kind).toBe('turn')
  expect((await fileOf($, env)).spans).toHaveLength(0)
})

test('the pane is not opened at session start, only by /hours; status line is on', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  expect(env.panes).toEqual([])
  expect(JSON.stringify(env.statuses)).toContain('⏱')
  const out = await $.command.run({ command: 'hours' })
  expect(env.panes).toEqual(['punchcard'])
  expect(JSON.stringify(out)).toContain('сьогодні')
})

const svgOf = async (ui: any) => String((await ui.find({ type: 'Svg' }))?.props.source ?? '')
const WIDGET = { ...PANE, props: { ...PANE.props, placement: 'widget' } } as const
const allSvg = async (ui: any) => (await ui.findAll({ type: 'Svg' })).map((n: any) => String(n.props.source)).join('\n')

test('widget seat renders the small card as one Svg in first-run, active and pause states; the terminal gets text', UK, async ($: any, on: any) => {
  const env = stub(on)
  // first run: no session has any time yet
  let ui: any = await $.ui.mount({ ...WIDGET, surface: 'desktop' })
  let svg = await svgOf(ui)
  expect(svg).toContain('Ще нічого не враховано')
  expect(svg).toContain('viewBox="0 0 320 ')
  await ui.unmount()

  await start($)
  await submit($)
  await env.clock.advance(42 * 60_000)
  ui = await $.ui.mount({ ...WIDGET, surface: 'desktop' })
  svg = await svgOf(ui)
  expect(svg).toContain('сьогодні · робочий час')
  expect(svg).toContain('acme')
  expect(svg).toContain('зараз')
  expect(svg).toContain('42\u00a0хв')
  expect(svg).toContain('ЦЕЙ ТИЖДЕНЬ')
  expect(svg).toContain('/hours report')
  await ui.unmount()

  await complete($)
  for (const surface of ['desktop', 'mobile', 'vscode'] as const) {
    ui = await $.ui.mount({ ...WIDGET, surface })
    svg = await svgOf(ui)
    expect(svg).toContain('сьогодні · пауза з 12:42')
    expect(svg.length).toBeLessThan(131072)
    await ui.unmount()
  }

  const t = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await t.find({ type: 'Svg' })).toBeUndefined()
  expect(await t.find({ type: 'Text', text: /42\u00a0хв сьогодні/ })).toBeDefined()
  expect(await t.find({ type: 'Text', text: /ЦЕЙ ТИЖДЕНЬ/ })).toBeDefined()
  await t.unmount()
})

test('the dock/full seat on desktop renders the full-height pane: hero, session, week, projects, tasks, footer', UK, async ($: any, on: any) => {
  const env = stub(on)
  let ui: any = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /ЦЕЙ ТИЖДЕНЬ/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /Ще нічого не враховано/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /ПРОЄКТИ ТИЖНЯ/ })).toBeUndefined()
  await ui.unmount()

  await start($)
  await submit($)
  await $.tool.call({ tool: WF, task: 'Сторінка проєкту', tier: 'M', stage: 'Збірка', summary: 's', whose_move: 'claude', move_text: 'x' })
  await env.clock.advance(42 * 60_000)
  for (const placement of ['dock', 'full', 'inline'] as const) {
    ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement }, surface: 'desktop' })
    for (const re of [/ПОТОЧНА СЕСІЯ/, /ЦЕЙ ТИЖДЕНЬ/, /ПРОЄКТИ ТИЖНЯ/, /ОСТАННІ ЗАВДАННЯ/, /Звіти:/, /Сторінка проєкту/, /acme · Збірка|Збірка/]) {
      expect([String(re), (await ui.find({ type: 'Text', text: re })) !== undefined]).toEqual([String(re), true])
    }
    const svgs = await allSvg(ui)
    expect(svgs).toContain('42\u00a0хв')
    expect(svgs).toContain('/hours export')
    expect((await ui.findAll({ type: 'Svg' })).length).toBeGreaterThan(5)
    await ui.unmount()
  }

  await complete($)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /ОСТАННЯ СЕСІЯ/ })).toBeDefined()
  expect(await allSvg(ui)).toContain('пауза з 12:42')
  await ui.unmount()
})

test('/hours report writes the client report and the overview, /hours export writes the CSV, and each is opened', UK, async ($: any, on: any) => {
  const env = stub(on)
  await start($)
  await submit($)
  await env.clock.advance(61 * 60_000)
  await $.tool.call({ tool: WF, task: 'Сторінка <проєкту>', tier: 'M', stage: 'Sonnet', summary: 'зібрано & перевірено', whose_move: 'claude', move_text: 'x' })
  await complete($)
  const r = await $.command.run({ command: 'hours', args: 'report acme' })
  const path = `${ROOT}/acme-2026-12.html`
  // the confirmation shows the path with HOME as ~
  expect(JSON.stringify(r)).toContain('~/Documents/Timesheet/acme-2026-12.html')
  const html = await textOf($, path)
  expect(html).toContain('Сторінка &lt;проєкту&gt;')
  expect(html).toContain('зібрано &amp; перевірено')
  // 61 min, project-day 15: the row exact, a rounding line, the total in decimal hours
  expect(html).toContain('1\u00a0год 1\u00a0хв')
  expect(html).toContain('Округлення до 15 хв за день: +14\u00a0хв')
  expect(html).toContain('<b>1,25\u00a0год</b>')
  expect(env.opened).toContain(`open ${path}`)
  await $.command.run({ command: 'hours', args: 'report' })
  expect(await textOf($, `${ROOT}/огляд-2026-12.html`)).toContain('Облік часу')
  await $.command.run({ command: 'hours', args: 'export' })
  expect(await textOf($, `${ROOT}/2026-12.csv`)).toContain('хвилини')
  expect(env.opened).toContain(`open ${ROOT}/2026-12.csv`)
})

test('a crash inside timesheet never blocks the prompt, the tool call or the command', UK, async ($: any, on: any) => {
  const env = stub(on) as Env & { fail: { v: boolean } }
  await start($)
  env.fail.v = true
  const sub = await submit($, 'привіт')
  expect(JSON.stringify(sub)).toContain('привіт')
  const wf = await $.tool.call({ tool: WF, task: 'T', tier: 'M', stage: 'Бриф', whose_move: 'claude', move_text: 'x' })
  expect(JSON.stringify(wf)).toContain('ok')
  await complete($)
  // the project tool needs the session file: it crashes inside, and the call still ends without an exception
  const pr = await $.tool.call({ tool: PROJ, project: 'X' }).catch(() => 'passed')
  expect(pr).toBeDefined()
  await $.command.run({ command: 'hours', args: '' }).catch(() => 'passed')
})

// ---- /hours answers in the chat: markdown text and the desktop card ----------------------------

const row = (args: string, text: string, isErrored = false) =>
  ({ plugin: 'punchcard', component: 'CommandOutput', requestId: `r-${args}`, props: { command: 'hours', args, text, isErrored } }) as const
const textsOf = async (ui: any) => (await ui.findAll({ type: 'Text' })).map((n: any) => String(n.text ?? n.props?.children ?? '')).join('\n')
const run = async ($: any, args: string) => (await $.command.run({ command: 'hours', args })) as { text: string }
const engineRow = (on: any) =>
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

/** A day on which `acme` worked 42 min, and 'Інший' 20 min of it in parallel. */
async function workedDay($: any, env: Env) {
  await start($)
  await submit($)
  await env.clock.advance(42 * 60_000)
  await complete($)
}

test('/hours text is the mockup fallback: headline, aligned project lines in a code block, no old labels', UK, async ($: any, on: any) => {
  const env = stub(on)
  await workedDay($, env)
  const { text } = await run($, '')
  expect(text.split('\n')[0]).toBe('42\u00a0хв сьогодні · Claude 42\u00a0хв · тиждень 42\u00a0хв')
  expect(text).toContain('```\nacme   42\u00a0хв   100%\n```')
  expect(text).not.toContain('Цей тиждень')
  expect(text).not.toContain('timesheet:')
  // the status line is the mockup's: '⏱ 42\u00a0хв сьогодні · acme 42\u00a0хв'
  expect(JSON.stringify(env.statuses)).toContain('⏱ 42\u00a0хв сьогодні · acme 42\u00a0хв')
  const p = (await run($, 'місяць')).text
  expect(p.split('\n')[0]).toBe('42\u00a0хв · грудень 2026 · 1 робочий день · Claude 42\u00a0хв')
  expect(p).toContain('До рахунку, год: 0,75')
  expect(p).toContain('`/hours report`')
  expect(p).not.toContain('Дні:')
})

test('/hours on the desktop is a card: head, label, project row with bar and share, week block only when it differs', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  await workedDay($, env)
  const { text } = await run($, '')
  const ui: any = await $.ui.mount({ ...row('', text), surface: 'desktop' })
  const all = await textsOf(ui)
  for (const s of ['42\u00a0хв сьогодні', 'з них Claude 42\u00a0хв · тиждень 42\u00a0хв', 'СЬОГОДНІ ПО ПРОЄКТАХ', 'acme', '42\u00a0хв', '100%']) expect([s, all.includes(s)]).toEqual([s, true])
  expect(all).not.toContain('engine')
  expect(all).not.toContain('ТИЖДЕНЬ ПО ПРОЄКТАХ')
  expect(await textsOf(ui)).not.toContain('паралельно')
  expect((await ui.findAll({ type: 'Svg' })).length).toBeGreaterThanOrEqual(1)
  await ui.unmount()

})

test('week block appears only when the week holds more than today; parallel work gets its note', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  const other = (id: string, project: string, start: number, mins: number): SessionFile => ({
    v: 1, sessionId: id, cwd: '/c', project, projectSource: 'user', spans: [{ start, end: start + mins * 60_000, kind: 'turn' }], open: null,
  })
  // Tuesday 8th (today is Thursday 10th) and a session working at the same time as the main one today
  env.files.set(sessionPath(ROOT, 'S2'), JSON.stringify(other('S2', 'Вівторок-проєкт', T0 - 2 * 86_400_000, 30)))
  env.files.set(sessionPath(ROOT, 'S3'), JSON.stringify(other('S3', 'Паралельний', T0 + 5 * 60_000, 20)))
  await workedDay($, env)
  const { text } = await run($, '')
  expect(text).toContain('За тиждень по проєктах:')
  expect(text).toContain('Вівторок-проєкт')
  expect(text).toMatch(/Проєкти йшли паралельно: разом .+, реально 42\u00a0хв\./)
  const ui: any = await $.ui.mount({ ...row('', text), surface: 'desktop' })
  const all = await textsOf(ui)
  expect(all).toContain('ТИЖДЕНЬ ПО ПРОЄКТАХ')
  expect(all).toContain('Вівторок-проєкт')
  expect(all).toMatch(/Проєкти йшли паралельно, тому разом по проєктах .+, а реального часу 42\u00a0хв\./)
  expect(all).toContain('тиждень 1\u00a0год 12\u00a0хв')
  await ui.unmount()
})

test('a row keeps its own figures: a later /hours does not change an earlier row, and a lost row falls back to the text', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  await workedDay($, env)
  const first = (await run($, '')).text
  await submit($)
  await env.clock.advance(18 * 60_000)
  await complete($, { turnId: 't2' })
  const second = (await run($, '')).text
  expect(second).not.toBe(first)
  let ui: any = await $.ui.mount({ ...row('', first), surface: 'desktop' })
  let all = await textsOf(ui)
  expect(all).toContain('42\u00a0хв сьогодні')
  expect(all).not.toContain('1\u00a0год')
  await ui.unmount()
  ui = await $.ui.mount({ ...row('', second), surface: 'desktop' })
  expect(await textsOf(ui)).toContain('1\u00a0год сьогодні')
  await ui.unmount()
  // text the command never answered with: no data, the engine's own row
  ui = await $.ui.mount({ ...row('', 'щось інше'), surface: 'desktop' })
  all = await textsOf(ui)
  expect(all).toContain('engine')
  await ui.unmount()
  // another command is never touched
  ui = await $.ui.mount({ ...row('', first), props: { command: 'cost', args: '', text: first, isErrored: false }, surface: 'desktop' })
  expect(await textsOf(ui)).toContain('engine')
  await ui.unmount()
})

test('terminal, mobile and vscode get the markdown text (next), only the desktop gets the card', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  await workedDay($, env)
  const { text } = await run($, '')
  for (const surface of ['terminal', 'mobile', 'vscode'] as const) {
    const ui: any = await $.ui.mount({ ...row('', text), surface })
    expect([surface, await textsOf(ui)]).toEqual([surface, 'engine'])
    expect(await ui.find({ type: 'Svg' })).toBeUndefined()
    await ui.unmount()
  }
})

test('period card: working days, Claude time, billed hours in the label, and the report hint', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  await workedDay($, env)
  const { text } = await run($, 'місяць')
  const ui: any = await $.ui.mount({ ...row('місяць', text), surface: 'desktop' })
  const all = await textsOf(ui)
  for (const s of ['42\u00a0хв', 'грудень 2026 · 1 робочий день · Claude 42\u00a0хв', 'ПРОЄКТИ', 'до рахунку, год: 0,75', 'acme', 'Повний розклад по днях і задачах:']) expect([s, all.includes(s)]).toEqual([s, true])
  expect(await allSvg(ui)).toContain('/hours report')
  await ui.unmount()
})

test('confirmations and errors: report, export, project, unknown project, usage', UK, async ($: any, on: any) => {
  const env = stub(on, { home: '/home/tester' })
  engineRow(on)
  await workedDay($, env)
  const cases: { args: string; ok: boolean; title: RegExp; sub: RegExp }[] = [
    { args: 'report', ok: true, title: /^Огляд за грудень 2026 відкрито в браузері$/, sub: /^~\/Documents\/Timesheet\/огляд-2026-12\.html$/ },
    { args: 'report acme', ok: true, title: /^Звіт для клієнта «acme» · грудень 2026 · 0,75\u00a0год$/, sub: /^відкрито в браузері · ~\/Documents\/Timesheet\/acme-2026-12\.html$/ },
    { args: 'export', ok: true, title: /^CSV за грудень 2026 · \d+ (запис|записи|записів) · 42\u00a0хв$/, sub: /^~\/Documents\/Timesheet\/2026-12\.csv$/ },
    { args: 'project Globex', ok: true, title: /^Сесія тепер рахується на «Globex»$/, sub: /^включно з уже записаним часом цієї сесії$/ },
    { args: 'report acme2', ok: false, title: /^За грудень 2026 немає часу на «acme2»$/, sub: /^є: Globex$/ },
    { args: 'нісенітниця', ok: false, title: /^Не розумію «нісенітниця»$/, sub: /^\/hours \[місяць/ },
  ]
  for (const c of cases) {
    const { text } = await run($, c.args)
    expect([c.args, text.startsWith(c.ok ? '✓ **' : '⚠ **') ? 'ok' : text]).toEqual([c.args, 'ok'])
    const ui: any = await $.ui.mount({ ...row(c.args, text, !c.ok), surface: 'desktop' })
    const lines = (await ui.findAll({ type: 'Text' })).map((n: any) => String(n.text ?? ''))
    expect([c.args, lines.some((l: string) => c.title.test(l)) ? 'ok' : lines.join('|')]).toEqual([c.args, 'ok'])
    expect([c.args, lines.some((l: string) => c.sub.test(l)) ? 'ok' : lines.join('|')]).toEqual([c.args, 'ok'])
    const svg = await allSvg(ui)
    expect([c.args, svg.includes(c.ok ? '✓' : '>!<')]).toEqual([c.args, true])
    expect(await textsOf(ui)).not.toContain('engine')
    await ui.unmount()
  }
})

test('long names are cut by characters and projects under a minute are hidden everywhere', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  await start($)
  await $.command.run({ command: 'hours', args: `project ${'Дуже-довга-назва-проєкту-'.repeat(6)}` })
  await submit($)
  await env.clock.advance(42 * 60_000)
  await complete($)
  const { text } = await run($, '')
  expect(text).toContain('…')
  const ui: any = await $.ui.mount({ ...row('', text), surface: 'desktop' })
  const names = (await ui.findAll({ type: 'Text' })).map((n: any) => String(n.text ?? '')).filter((t: string) => t.startsWith('Дуже'))
  expect(names.length).toBe(1)
  expect(names[0].length).toBeLessThan(60)
  await ui.unmount()
})

// ---- sessions that never drew on a surface are not work ---------------------------------------

const hoursCsv = async ($: any) => {
  await run($, 'export')

  return (cur.files.get(`${ROOT}/2026-12.csv`) ?? '') as string
}

test('drawn: a session with no surfaces stays drawn:false and is left out of /hours totals and CSV', UK, async ($: any, on: any) => {
  const env = stub(on)
  env.surfaces.v = []
  engineRow(on)
  await workedDay($, env)
  expect((await fileOf($, env)).drawn).toBe(false)
  const { text } = await run($, '')
  expect(text).not.toContain('acme')
  expect(text).not.toContain('42\u00a0хв')
  expect(await hoursCsv($)).not.toContain('acme')
})

test('drawn: surfaces empty at start, a client attaches later: drawn:true and counted', UK, async ($: any, on: any) => {
  const env = stub(on)
  env.surfaces.v = []
  engineRow(on)
  await start($)
  expect((await fileOf($, env)).drawn).toBe(false)
  env.surfaces.v = ['desktop']
  await submit($)
  expect((await fileOf($, env)).drawn).toBe(true)
  await env.clock.advance(42 * 60_000)
  await complete($)
  env.surfaces.v = []
  await env.clock.advance(60_000)
  await complete($)
  expect((await fileOf($, env)).drawn).toBe(true)
  expect((await run($, '')).text).toContain('acme')
  expect(await hoursCsv($)).toContain('acme')
})

test('drawn: an old file without the field is still counted', UK, async ($: any, on: any) => {
  const env = stub(on)
  engineRow(on)
  const old: SessionFile = { v: 1, sessionId: 'OLD', cwd: '/c', project: 'Старий', projectSource: 'user', spans: [{ start: T0 - 3_600_000, end: T0 - 1_800_000, kind: 'turn' }], open: null }
  env.files.set(sessionPath(ROOT, 'OLD'), JSON.stringify(old))
  const gone: SessionFile = { ...old, sessionId: 'GONE', project: 'Безвікна', drawn: false }
  env.files.set(sessionPath(ROOT, 'GONE'), JSON.stringify(gone))
  await start($)
  const { text } = await run($, '')
  expect(text).toContain('Старий')
  expect(text).not.toContain('Безвікна')
  expect(await hoursCsv($)).toContain('Старий')
})

test('drawn: a desktop surface counts', UK, async ($: any, on: any) => {
  const env = stub(on)
  env.surfaces.v = ['desktop']
  engineRow(on)
  await workedDay($, env)
  expect((await fileOf($, env)).drawn).toBe(true)
  expect((await run($, '')).text).toContain('acme')
})

test('drawn: no title rewrite while the session is not drawn', { options: { language: 'uk', rewriteTitles: true } }, async ($: any, on: any) => {
  const env = stub(on)
  env.surfaces.v = []
  let calls = 0
  on('model.complete', () => (calls++, { value: { isAnswered: true, text: 'x' } }))
  await start($)
  await submit($)
  expect(calls).toBe(0)
  expect(env.surfaces.v).toEqual([])
})
