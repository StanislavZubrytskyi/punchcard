import { expect, mock, test } from 'claude-code/testing'

import { dict, fmt, LANGS, textWidth, type Lang } from './i18n'
import { MIN } from './model'

// timesheet 1.0, stage 2: translations. English must hold no Cyrillic anywhere; German and
// Japanese (long words, wide characters) must render and keep every figure column wide enough.

const CYR = /[Ѐ-ӿ]/
const clean = (label: string, s: string) => expect([label, CYR.test(s) ? s : 'clean']).toEqual([label, 'clean'])

const BASE = '/home/tester'
let n = 0
type Seeded = Record<string, string>
function world(on: any, seed?: (home: string) => Seeded) {
  const HOME = `${BASE}/s2-${Date.now()}-${n++}`
  const files = new Map<string, string>(Object.entries(seed?.(HOME) ?? {}))
  const statuses: string[] = []
  const toasts: string[] = []
  const clock = mock.clock(on, { now: new Date(2026, 11, 10, 12, 0).getTime() })
  mock.env(on, { HOME })
  on('tool.register', () => ({ value: { tool: 'x' } }))
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', (_: unknown, e: any) => (statuses.push(String(e.text ?? e)), { value: undefined }))
  on('session.id', () => ({ value: 'S1' }))
  on('session.cwd', () => ({ value: '/home/user/projects/shop' }))
  on('session.info', () => ({ value: { transcriptPath: '', state: { status: 'busy' } } }))
  on('ui.toast', (_: unknown, e: any) => (toasts.push(String(e.text ?? e)), { value: undefined }))
  on('agent.list', () => ({ value: [] }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Building the shop page' } }))
  on('prompt.submit', (_: unknown, e: any) => ({ text: e.text }))
  on('turn.complete', () => ({ text: 'ok' }))
  on('fs.write', (_: unknown, e: any) => (files.set(String(e.path), e.text), { value: undefined }))
  on('fs.read', (_: unknown, e: any) => ({ value: files.get(e.path) as string }))
  on('fs.exists', (_: unknown, e: any) => ({ value: files.has(e.path) }))
  on('fs.list', (_: unknown, e: any) => ({
    value: [...files.keys()]
      .filter(k => k.startsWith(`${e.path}/`) && !k.slice(e.path.length + 1).includes('/'))
      .map(k => ({ name: k.slice(e.path.length + 1), kind: 'file', size: (files.get(k) as string).length, mtimeMs: 1, isLink: false })),
  }))
  on('ui.render', ($$: any, e: any) => {
    const { Text } = $$.ui.resolve(e)

    return <Text>engine</Text>
  })

  return { HOME, ROOT: `${HOME}/Documents/Timesheet`, files, statuses, toasts, clock }
}

const other = (id: string, project: string, start: number, mins: number) =>
  JSON.stringify({ v: 1, sessionId: id, cwd: '/c', project, projectSource: 'user', spans: [{ start, end: start + mins * 60_000, kind: 'turn', task: 'Review notes' }], open: null })
const T0 = new Date(2026, 11, 10, 12, 0).getTime()
/** A Tuesday session and one running in parallel with today's: week block and parallel note appear. */
const seedOthers = (home: string): Seeded => ({
  [`${home}/Documents/Timesheet/data/sessions/S2.json`]: other('S2', 'Tuesday-project', T0 - 2 * 86_400_000, 30),
  [`${home}/Documents/Timesheet/data/sessions/S3.json`]: other('S3', 'Parallel', T0 + 5 * 60_000, 20),
})

const PROJ = 'mcp__zubrytskyi-timesheet__timesheet_project'
const PANE = { plugin: 'zubrytskyi-timesheet', component: 'Pane', requestId: 'zubrytskyi-timesheet', props: { title: 'Time', isFocused: false, bodyColumns: 62, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} } } as const
const WIDGET = { ...PANE, props: { ...PANE.props, placement: 'widget' } } as const
const row = (args: string, text: string, isErrored = false) =>
  ({ plugin: 'zubrytskyi-timesheet', component: 'CommandOutput', requestId: `r-${args}`, props: { command: 'hours', args, text, isErrored } }) as const

const textsOf = async (ui: any) => (await ui.findAll({ type: 'Text' })).map((x: any) => String(x.text ?? x.props?.children ?? '')).join('\n')
const svgsOf = async (ui: any) => (await ui.findAll({ type: 'Svg' })).map((x: any) => String(x.props.source)).join('\n')
/** Everything a mounted component shows: its text nodes and its drawn Svg. */
const shown = async (ui: any) => `${await textsOf(ui)}\n${await svgsOf(ui)}`
const run = async ($: any, args: string) => (await $.command.run({ command: 'hours', args })) as { text: string }

async function work($: any, w: ReturnType<typeof world>, mins = 42) {
  await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'make the shop page' })
  await w.clock.advance(mins * MIN)
  await $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't1', reason: 'answer' })
}

const EN = { options: { language: 'en', brand: 'Acme Studio' } }

test('en: the dictionary itself has no Cyrillic and keeps the placeholders of uk', async () => {
  clean('dict en', JSON.stringify(dict('en')))
  const slots = (v: unknown): string[] => (JSON.stringify(v).match(/\{\w+\}/g) ?? []).sort()
  const uk = dict('uk') as Record<string, unknown>
  for (const lang of LANGS) {
    for (const [k, v] of Object.entries(dict(lang) as Record<string, unknown>)) {
      // the placeholders of one plural form: collapse to the set used by the key
      const want = new Set(slots(uk[k]))
      const got = new Set(slots(v))
      expect([lang, k, [...got].sort().join()]).toEqual([lang, k, [...want].sort().join()])
    }
  }
})

test('en: pane in every state, widget card, status line, chat cards, reports, CSV and command texts hold no Cyrillic', EN, async ($: any, on: any) => {
  const w = world(on, seedOthers)

  // first run: pane and widget
  for (const seat of [PANE, WIDGET]) {
    const ui: any = await $.ui.mount({ ...seat, surface: 'desktop' })
    const all = await shown(ui)
    clean(`first ${seat.props.placement}`, all)
    expect(all).toContain('Nothing counted yet')
    await ui.unmount()
  }
  const term = await $.ui.mount({ ...PANE, surface: 'terminal' })
  clean('terminal first', await shown(term))
  await term.unmount()

  // active session
  await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'make the shop page' })
  await $.tool.call({ tool: PROJ, task: 'Shop page' })
  await w.clock.advance(42 * MIN)
  for (const placement of ['dock', 'full', 'inline', 'widget'] as const) {
    const ui: any = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement }, surface: 'desktop' })
    const all = await shown(ui)
    clean(`active ${placement}`, all)
    expect(all).toContain('42\u00a0min')
    await ui.unmount()
  }
  const active = await $.ui.mount({ ...PANE, props: { ...PANE.props, placement: 'dock' }, surface: 'desktop' })
  const act = await shown(active)
  for (const s of ['CURRENT SESSION', 'THIS WEEK', 'PROJECTS THIS WEEK', 'RECENT TASKS', 'Reports:', '/hours export']) expect([s, act.includes(s)]).toEqual([s, true])
  await active.unmount()
  const term2 = await $.ui.mount({ ...PANE, surface: 'terminal' })
  clean('terminal active', await shown(term2))
  await term2.unmount()
  expect(w.statuses.join('\n')).toContain('⏱ 42\u00a0min today')
  clean('status', w.statuses.join('\n'))

  // paused
  await $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't1', reason: 'answer' })
  for (const seat of [PANE, WIDGET]) {
    const ui: any = await $.ui.mount({ ...seat, surface: 'desktop' })
    const all = await shown(ui)
    clean(`paused ${seat.props.placement}`, all)
    expect(all).toContain('paused since 12:42')
    await ui.unmount()
  }

  // chat answers: markdown text and the desktop card, every kind
  const answers: [string, boolean][] = [['', true], ['month', true], ['week', true], ['report', true], ['report shop', true], ['export', true], ['project Globex', true], ['project', true], ['report nothing', false], ['nonsense words', false]]
  for (const [args, ok] of answers) {
    const { text } = await run($, args)
    clean(`text ${args}`, text)
    const ui: any = await $.ui.mount({ ...row(args, text, !ok), surface: 'desktop' })
    const all = await shown(ui)
    clean(`card ${args}`, all)
    expect([args, all.includes('engine')]).toEqual([args, false])
    await ui.unmount()
  }
  const today = (await run($, '')).text
  expect(today.split('\n')[0]).toMatch(/^\d+\u00a0\w+ today · Claude /)
  expect(today).toContain('This week by project:')
  expect(today).toContain('Projects ran in parallel')
  const month = (await run($, 'month')).text
  expect(month).toMatch(/December 2026 · \d+ working days? · Claude /)
  expect(month).toContain('Billable, h: ')
  expect(month).toMatch(/Billable, h: \d+\.\d+/)

  // reports, CSV
  const file = (name: string) => w.files.get(`${w.ROOT}/${name}`) as string
  const overview = file('overview-2026-12.html')
  const client = file('shop-2026-12.html')
  const csv = file('2026-12.csv')
  expect(overview).toContain('Timesheet: overview')
  expect(client).toContain('<html lang="en">')
  expect(client).toContain('<div class="brand">Acme Studio<small>Work report</small></div>')
  expect(csv).toContain('date,project,task,stage,type,start,end,minutes,session')
  for (const [label, s] of [['overview', overview], ['client report', client], ['csv', csv]] as const) clean(label, s)
  expect(client).toMatch(/billable for the period/)
  expect(client).toMatch(/Time per project per day is rounded up to 15 minutes\. Includes work in Claude Code sessions/)

  // the model-facing texts and the tool
  const r = JSON.stringify(await $.tool.call({ tool: PROJ }))
  expect(r).toContain('a project name or a task is required')
  clean('tool', r)
})

// ---- German and Japanese: renders, and figure columns fit -----------------------------------------

const CELL = 8.9 // CELL_PX of ui/pieces.ts

for (const lang of ['de', 'ja'] as const satisfies readonly Lang[]) {
  test(`${lang}: pane and chat card render; a 10 h 59 min figure fits its column in the card, the pane and the widget`, { options: { language: lang } }, async ($: any, on: any) => {
    const w = world(on)
    const LONG = fmt.duration(lang, 659 * MIN)
    const [LONG_H] = fmt.durationParts(lang, 659 * MIN)
    await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
    await $.prompt.submit({ text: 'work' })
    await w.clock.advance(659 * MIN)
    const { text } = await run($, '')
    expect(text).toContain(LONG)
    expect(text).not.toMatch(/undefined|\{\w+\}/)

    // chat card: the value Box is at least as wide as its text
    let ui: any = await $.ui.mount({ ...row('', text), surface: 'desktop' })
    const boxes = (await ui.findAll({ type: 'Box' })).filter((b: any) => typeof b.props?.width === 'number' && b.props?.flexShrink === 0)
    const value = boxes.find((b: any) => JSON.stringify(b).includes(LONG))
    expect(value).toBeDefined()
    expect(value.props.width * CELL).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6 + 8 + textWidth('100%') * 6)
    expect(await textsOf(ui)).not.toContain('engine')
    await ui.unmount()

    // desktop pane: the recent-task duration column; the week chart splits hours over minutes
    ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
    const cols = (await ui.findAll({ type: 'Box' })).filter((b: any) => typeof b.props?.width === 'number' && b.props?.justifyContent === 'flex-end')
    const durCol = cols.find((b: any) => JSON.stringify(b).includes(LONG))
    expect(durCol).toBeDefined()
    expect(durCol.props.width * CELL).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6)
    expect(await svgsOf(ui)).toContain(`>${LONG_H}</text>`)
    await ui.unmount()

    // widget: the project bar ends before the right-aligned figure; the timer chip is as wide as its figure
    ui = await $.ui.mount({ ...WIDGET, surface: 'desktop' })
    const svg = String((await ui.find({ type: 'Svg' }))?.props.source ?? '')
    expect(svg).toContain(LONG)
    const bar = /<rect x="75" y="[\d.]+" width="(\d+)" height="4"/.exec(svg)
    expect(bar).not.toBeNull()
    expect(75 + Number(bar?.[1]) + 12).toBeLessThanOrEqual(294 - textWidth(LONG) * 7.4)
    const chip = /<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)" height="25" rx="10"/.exec(svg)
    expect(Number(chip?.[2])).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6)
    await ui.unmount()
  })
}
