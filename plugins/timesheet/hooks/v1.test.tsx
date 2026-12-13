import { expect, mock, test } from 'claude-code/testing'

import { DEFAULTS, detectLang, firstAppleLanguage, isUsableDir, langFromLocale, resolveConfig, tilde, type ConfigIo } from './config'
import { dict, ell, fmt, LANGS, t, textWidth } from './i18n'
import { billable, compute, HOUR, MIN, projectFromCwd, type Rule, type SessionFile, type Span } from './model'
import { toCsv } from './csv'
import { safeName } from './commands'
import { clientReport, overviewReport } from './report'
import { weekChart } from './ui/pieces'
import { derivedTitle } from './model'

const derivedOk = (text: string) => !/[\uD800-\uDBFF]…$/.test(derivedTitle(text))

// timesheet 1.0, stage 1: rounding rules, settings, language detection, formats, width.

const at = (h: number, m: number, day = 13) => new Date(2026, 11, day, h, m).getTime()
const DEC = { from: at(0, 0, 1), to: at(0, 0, 31) }
const NOW = at(23, 0, 20)
const sess = (id: string, project: string, spans: Partial<Span>[]): SessionFile => ({
  v: 1,
  sessionId: id,
  cwd: `/x/${project}`,
  project,
  projectSource: 'folder',
  spans: spans.map(s => ({ kind: 'turn' as const, ...s }) as Span),
  open: null,
})
const rule = (stepMin: Rule['stepMin'], per: Rule['per']): Rule => ({ stepMin, per })
const h2 = (h: number) => Math.round(h * 100) / 100
/** billable() is in ms; hours only to compare with the table. */
const hrs = (ms: number) => ms / HOUR

/** 13 December: 58 + 56 + 34 minutes on three projects, far apart (no pause joins them). */
const dec13 = (split: boolean) =>
  compute(
    split
      ? [
          sess('a', 'A', [{ start: at(8, 0), end: at(8, 50), task: 'a1' }, { start: at(9, 30), end: at(9, 38), task: 'a2' }]),
          sess('b', 'B', [{ start: at(11, 0), end: at(11, 46), task: 'b1' }, { start: at(12, 30), end: at(12, 40), task: 'b2' }]),
          sess('c', 'C', [{ start: at(15, 0), end: at(15, 31), task: 'c1' }, { start: at(16, 0), end: at(16, 3), task: 'c2' }]),
        ]
      : [
          sess('a', 'A', [{ start: at(8, 0), end: at(8, 58), task: 'a' }]),
          sess('b', 'B', [{ start: at(11, 0), end: at(11, 56), task: 'b' }]),
          sess('c', 'C', [{ start: at(15, 0), end: at(15, 34), task: 'c' }]),
        ],
    DEC,
    NOW,
  )

test('rounding table on 58 + 56 + 34 min: none 2.47, project-day 15 → 2.75, task-day 15 → 2.75 / 3.5 split, project-day 30 → 3', async () => {
  const one = dec13(false)
  expect(one.projects.map(p => p.workMs / MIN).sort()).toEqual([34, 56, 58])
  expect(h2(hrs(billable(one, null, rule(0, 'project-day'))))).toBe(2.47)
  expect(h2(hrs(billable(one, null, rule(0, 'task-day'))))).toBe(2.47)
  expect(hrs(billable(one, null, rule(15, 'project-day')))).toBe(2.75)
  expect(hrs(billable(one, null, rule(15, 'task-day')))).toBe(2.75)
  expect(hrs(billable(one, null, rule(30, 'project-day')))).toBe(3)
  // the same minutes as two tasks per project: per task-day each task rounds up alone (the 0.1 rule)
  const split = dec13(true)
  expect(split.projects.map(p => p.workMs / MIN).sort()).toEqual([34, 56, 58])
  expect(hrs(billable(split, null, rule(15, 'task-day')))).toBe(3.5)
  expect(hrs(billable(split, null, rule(15, 'project-day')))).toBe(2.75)
  // one project; 5-minute step
  expect(hrs(billable(one, 'C', rule(15, 'project-day')))).toBe(0.75)
  expect(h2(hrs(billable(one, null, rule(5, 'project-day'))))).toBe(2.58) // 60 + 60 + 35 min
  // formatted as the chat and the English mockup show it
  // decimal hours from ms, one or two digits: the same figure everywhere
  expect(fmt.hours('en', billable(one, null, rule(0, 'project-day')))).toMatch(/^2\.47\u00a0/)
  expect(fmt.hours('en', 4 * HOUR)).toMatch(/^4\.0\u00a0/)
  expect(fmt.hours('uk', 2.75 * HOUR)).toBe('2,75\u00a0год')
  expect(fmt.hours('uk', 4 * HOUR)).toBe('4,0\u00a0год')
  expect(fmt.decimal('uk', 2)).toBe('2,0')
  expect(fmt.decimal('uk', 0.75)).toBe('0,75')
})

test('settings: defaults, values, bad values fall back; ~ expands from HOME', async () => {
  const io = (env: Record<string, string>, stdout?: string): ConfigIo => ({
    env: { get: async name => env[name] },
    process: { run: async () => (stdout === undefined ? Promise.reject(new Error('no process')) : { exitCode: 0, stdout }) },
  })
  expect(DEFAULTS).toEqual({ language: 'auto', brand: '', dataDir: '~/Documents/Timesheet', roundingStep: '15', roundingPer: 'project-day', rewriteTitles: true })
  const d = await resolveConfig({ ...DEFAULTS }, io({ HOME: '/home/user', LANG: 'uk_UA.UTF-8' }))
  expect(d).toEqual({ lang: 'uk', brand: '', dataDir: '/home/user/Documents/Timesheet', rounding: { stepMin: 15, per: 'project-day' }, rewriteTitles: true })
  // nothing given at all: the same defaults
  expect(await resolveConfig({}, io({ HOME: '/home/user/', LANG: 'uk_UA.UTF-8' }))).toEqual(d)
  const c = await resolveConfig(
    { language: 'de', brand: ' Acme Studio ', dataDir: '~/Work/time/', roundingStep: '30', roundingPer: 'task-day', rewriteTitles: false },
    io({ HOME: '/home/user' }),
  )
  expect(c).toEqual({ lang: 'de', brand: 'Acme Studio', dataDir: '/home/user/Work/time', rounding: { stepMin: 30, per: 'task-day' }, rewriteTitles: false })
  const bad = await resolveConfig({ language: 'xx', roundingStep: '7', roundingPer: 'week', dataDir: '/abs/path' }, io({ HOME: '/h' }, 'ja_JP'))
  expect(bad.lang).toBe('ja')
  expect(bad.rounding).toEqual({ stepMin: 15, per: 'project-day' })
  expect(bad.dataDir).toBe('/abs/path')
})

test('detectLang: LC_ALL → LC_MESSAGES → LANG → AppleLocale → en', async () => {
  const io = (env: Record<string, string>, stdout?: string): ConfigIo => ({
    env: { get: async name => env[name] },
    process: { run: async () => (stdout === undefined ? Promise.reject(new Error('no process')) : { exitCode: 0, stdout: `${stdout}\n` }) },
  })
  expect(await detectLang(io({ LANG: 'uk_UA.UTF-8' }))).toBe('uk')
  expect(await detectLang(io({ LANG: 'en_US.UTF-8' }))).toBe('en')
  expect(await detectLang(io({ LANG: 'de_DE.UTF-8' }))).toBe('de')
  expect(await detectLang(io({ LANG: 'ja_JP.UTF-8' }))).toBe('ja')
  expect(await detectLang(io({ LANG: 'zh_CN.UTF-8' }))).toBe('zh-CN')
  expect(await detectLang(io({ LANG: 'pt_BR.UTF-8' }))).toBe('pt-BR')
  expect(await detectLang(io({ LANG: 'it_IT.UTF-8' }))).toBe('en')
  // order: LC_ALL wins over LANG; C/POSIX count as unset
  expect(await detectLang(io({ LC_ALL: 'fr_FR.UTF-8', LANG: 'de_DE.UTF-8' }))).toBe('fr')
  expect(await detectLang(io({ LC_ALL: 'C', LC_MESSAGES: 'pl_PL.UTF-8', LANG: 'de_DE.UTF-8' }))).toBe('pl')
  // nothing in the environment: macOS AppleLocale, else English
  expect(await detectLang(io({}, 'uk_UA'))).toBe('uk')
  expect(await detectLang(io({}, 'zh-Hans_CN'))).toBe('zh-CN')
  expect(await detectLang(io({}))).toBe('en')
  expect(langFromLocale('')).toBeUndefined()
  expect(langFromLocale('es_ES@euro')).toBe('es')
})

test('formats: NBSP between number and unit, plurals by language, width counts CJK as 2', async () => {
  expect(fmt.duration('uk', 69 * MIN)).toBe('1\u00a0год 9\u00a0хв')
  expect(fmt.duration('uk', 42 * MIN)).toContain('\u00a0')
  expect(fmt.duration('uk', 120 * MIN)).toBe('2\u00a0год')
  for (const lang of LANGS) expect([lang, fmt.duration(lang, 69 * MIN).includes('\u00a0')]).toEqual([lang, true])
  expect(t('uk', 'workDays', { n: 1 })).toBe('1 робочий день')
  expect(t('uk', 'workDays', { n: 3 })).toBe('3 робочі дні')
  expect(t('uk', 'workDays', { n: 11 })).toBe('11 робочих днів')
  expect(t('uk', 'workDays', { n: 22 })).toBe('22 робочі дні')
  expect(fmt.periodLabel('uk', at(0, 0, 1), at(12, 0, 13))).toBe('1–13 грудня 2026')
  expect(fmt.dayLabel('uk', '2026-12-01')).toBe('1 грудня')
  expect(textWidth('日本')).toBe(4)
  expect(textWidth('abc')).toBe(3)
  expect(textWidth('Проєкт')).toBe(6)
  expect(ell('日本語のプロジェクト名', 9)).toBe('日本語の…')
  expect(textWidth(ell('日本語のプロジェクト名', 9))).toBeLessThan(10)
  expect(ell('Дуже-довга-назва', 8)).toBe('Дуже-до…')
  expect(ell('😀😀😀😀', 5)).toBe('😀😀…')
})

test('client report: brand as typed or none; project-day rows exact + rounding line = total; task-day rows rounded; total in decimal hours', async () => {
  const c = dec13(true)
  const period = { range: DEC, label: '2026-12', title: 'грудень 2026' }
  const branded = clientReport(c, 'A', period, NOW, { lang: 'uk', brand: 'Acme Studio', rounding: rule(15, 'project-day') })
  expect(branded).toContain('<div class="brand">Acme Studio<small>Звіт про виконану роботу</small></div>')
  expect(branded).toContain('<html lang="uk">')
  // project-day: rows exact (50 and 8 min), rounding +2 min, total 58 → 1 h as decimal hours
  expect(branded).toContain('50\u00a0хв')
  expect(branded).toContain('8\u00a0хв')
  expect(branded).toContain('Округлення до 15 хв за день: +2\u00a0хв')
  expect(branded).toContain('<b>1,0\u00a0год</b>')
  expect(branded).toContain('Час кожного проєкту за день округлено вгору до 15 хвилин.')
  const plain = clientReport(c, 'A', period, NOW, { lang: 'uk', brand: '', rounding: rule(15, 'task-day') })
  expect(plain).toContain('<div class="brand"><small>Звіт про виконану роботу</small></div>')
  // task-day: each task-day rounded (50 → 1 h, 8 → 15 min), no rounding line, total 1,25 h, the 0.1 fine print verbatim
  expect(plain).toContain('15\u00a0хв')
  expect(plain).not.toContain('Округлення до')
  expect(plain).toContain('<b>1,25\u00a0год</b>')
  expect(plain).toContain('Час кожної задачі за день округлено вгору до 15 хвилин. Ураховано роботу в сесіях, включно з короткими перервами на перевірку до 15 хвилин.')
  const none = clientReport(c, 'A', period, NOW, { lang: 'uk', brand: '', rounding: rule(0, 'project-day') })
  expect(none).not.toContain('Округлення до')
  expect(none).toContain('Час не округлено.')
})

test('under a minute: hidden from the report and the overview, never billed', async () => {
  const c = compute(
    [
      sess('a', 'A', [{ start: at(9, 0), end: at(9, 20), task: 'real' }, { start: at(14, 0), end: at(14, 0) + 40_000, task: 'blip' }]),
      sess('z', 'Z', [{ start: at(16, 0), end: at(16, 0) + 30_000, task: 'tiny' }]),
    ],
    DEC,
    NOW,
  )
  // task-day: the 40-second task-day and the 30-second project are not billed; 20 min → 30 min
  expect(hrs(billable(c, null, rule(15, 'task-day')))).toBe(0.5)
  expect(billable(c, 'Z', rule(15, 'project-day'))).toBe(0)
  // project-day: the blip is part of A's day (20 min 40 s → 30 min)
  expect(hrs(billable(c, 'A', rule(15, 'project-day')))).toBe(0.5)
  const period = { range: DEC, label: '2026-12', title: 'грудень 2026' }
  const report = clientReport(c, 'A', period, NOW, { lang: 'uk', brand: '', rounding: rule(15, 'project-day') })
  expect(report).not.toContain('blip')
  // rows (20 min) + rounding (+10 min) = total (0,5 h)
  expect(report).toContain('Округлення до 15 хв за день: +10\u00a0хв')
  expect(report).toContain('<b>0,5\u00a0год</b>')
  const overview = overviewReport(c, period, NOW, { lang: 'uk', rounding: rule(15, 'project-day') })
  expect(overview).not.toContain('tiny')
  expect(overview).not.toContain('blip')
  expect(overview).toContain('<th class="n">До рахунку</th>')
  expect(overview).toContain('0,5\u00a0год')
  expect(overview).not.toContain('У звіті клієнту')
})

test('projectFromCwd: last folder, a worktree counts as its repo; no rule for any personal folder', async () => {
  expect(projectFromCwd('/home/user/projects/acme')).toBe('acme')
  expect(projectFromCwd('/home/user/projects/acme/web')).toBe('web')
  expect(projectFromCwd('C:\\Users\\me\\projects\\acme')).toBe('acme')
  expect(projectFromCwd('C:\\Users\\me\\shop\\.claude\\worktrees\\feat-2')).toBe('shop')
  expect(projectFromCwd('/home/user/projects/shop/.claude/worktrees/feat-1')).toBe('shop')
})

// ---- through the engine: the settings as register(on, options) receives them ----------------------

const BASE = '/home/tester'
let n = 0
type WorldOpts = { cwd?: string; failWrite?: boolean; platform?: string; model?: (prompt: string) => unknown; seed?: (home: string) => Record<string, string> }
function world(on: any, env: Record<string, string> = {}, o: WorldOpts = {}) {
  const HOME = `${BASE}/${Date.now()}-${n++}`
  const files = new Map<string, string>(Object.entries(o.seed?.(HOME) ?? {}))
  const ran: string[] = []
  const statuses: string[] = []
  const toasts: string[] = []
  const models = { calls: 0, prompts: [] as string[] }
  const clock = mock.clock(on, { now: new Date(2026, 11, 10, 12, 0).getTime() })
  mock.env(on, { HOME, ...env })
  on('tool.register', () => ({ value: { tool: 'x' } }))
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', (_: unknown, e: any) => (statuses.push(String(e.text ?? e)), { value: undefined }))
  on('session.id', () => ({ value: 'S1' }))
  on('session.cwd', () => ({ value: o.cwd ?? '/home/user/projects/shop' }))
  on('session.info', () => ({ value: { transcriptPath: '', state: { status: 'busy' }, ...(o.platform !== undefined ? { platform: o.platform } : {}) } }))
  on('ui.toast', (_: unknown, e: any) => (toasts.push(String(e.text ?? e)), { value: undefined }))
  on('agent.list', () => ({ value: [] }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('process.run', (_: unknown, e: { argv: string[] }) => (ran.push(e.argv.join(' ')), { value: { exitCode: 0, stdout: '', stderr: '' } }))
  on('model.complete', (_: unknown, e: any) => {
    models.calls++
    models.prompts.push(String(e.prompt ?? e.request?.prompt ?? ''))

    return { value: o.model !== undefined ? o.model(String(e.prompt ?? '')) : { isAnswered: true, text: 'Розробка магазину' } }
  })
  on('prompt.submit', (_: unknown, e: any) => ({ text: e.text }))
  on('turn.complete', () => ({ text: 'ok' }))
  on('fs.write', (_: unknown, e: any) => {
    if (o.failWrite === true) throw new Error('read-only')
    files.set(String(e.path), e.text)

    return { value: undefined }
  })
  on('fs.read', (_: unknown, e: any) => ({ value: files.get(e.path) as string }))
  on('fs.exists', (_: unknown, e: any) => ({ value: files.has(e.path) }))
  on('fs.list', (_: unknown, e: any) => ({
    value: [...files.keys()]
      .filter(k => k.startsWith(`${e.path}/`) && !k.slice(e.path.length + 1).includes('/'))
      .map(k => ({ name: k.slice(e.path.length + 1), kind: 'file', size: (files.get(k) as string).length, mtimeMs: 1, isLink: false })),
  }))

  return { HOME, files, ran, statuses, toasts, models, clock }
}
const work = async ($: any, w: ReturnType<typeof world>, prompt = 'чуєш, зроби магазин') => {
  await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: prompt })
  await w.clock.advance(42 * 60_000)
  await $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't1', reason: 'answer' })
}

test('no options: the manifest defaults (auto language from LANG, ~/Documents/Timesheet, Haiku on)', async ($: any, on: any) => {
  const w = world(on, { LANG: 'uk_UA.UTF-8' })
  await work($, w)
  expect(w.statuses.join('\n')).toContain('⏱ 42\u00a0хв сьогодні')
  expect([...w.files.keys()].some(k => k.startsWith(`${w.HOME}/Documents/Timesheet/data/sessions/`))).toBe(true)
  expect(w.ran.some(r => r.startsWith('defaults'))).toBe(false)
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(w.models.calls).toBeGreaterThan(0)
})

const UKO = { options: { language: 'uk' } }
const SET = { options: { language: 'uk', dataDir: '/tmp/ts-data/', brand: 'Acme', rewriteTitles: false, roundingPer: 'task-day' } }

test('language forced, data folder, brand and rewriteTitles=false are honoured; no model call at all', SET, async ($: any, on: any) => {
  const w = world(on, { LANG: 'de_DE.UTF-8' })
  await work($, w)
  await $.command.run({ command: 'hours', args: 'report shop' })
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(w.models.calls).toBe(0)
  expect(w.ran.some(r => r.startsWith('defaults'))).toBe(false)
  const report = w.files.get('/tmp/ts-data/shop-2026-12.html') as string
  expect(report).toContain('<div class="brand">Acme<small>')
  // the raw first line of the prompt stays the title
  expect(report).toContain('чуєш, зроби магазин')
  expect(w.statuses.join('\n')).toContain('⏱ 42\u00a0хв сьогодні')
})

// ---- figure columns are as wide as their longest figure ("10 год 59 хв") ---------------------------

const CELL = 8.9 // CELL_PX of ui/pieces.ts
const LONG = fmt.duration('uk', 659 * MIN) // 10 год 59 хв

test('a 10 h 59 min figure fits its column in the chat card, the pane and the widget', UKO, async ($: any, on: any) => {
  const w = world(on)
  on('ui.render', ($$: any, e: any) => {
    const { Text } = $$.ui.resolve(e)

    return <Text>engine</Text>
  })
  await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'work' })
  await w.clock.advance(659 * 60_000)
  const { text } = (await $.command.run({ command: 'hours', args: '' })) as { text: string }
  expect(text).toContain(LONG)

  // chat card: the value Box (duration + share) is at least as wide as its text
  let ui: any = await $.ui.mount({ plugin: 'zubrytskyi-timesheet', component: 'CommandOutput', requestId: 'r', props: { command: 'hours', args: '', text, isErrored: false }, surface: 'desktop' })
  const boxes = (await ui.findAll({ type: 'Box' })).filter((b: any) => typeof b.props?.width === 'number' && b.props?.flexShrink === 0)
  const value = boxes.find((b: any) => JSON.stringify(b).includes(LONG.replace(/\u00a0/g, '\\u00a0')) || JSON.stringify(b).includes(LONG))
  expect(value).toBeDefined()
  expect(value.props.width * CELL).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6 + 8 + textWidth('100%') * 6)
  await ui.unmount()

  // desktop pane: the recent-task duration column
  ui = await $.ui.mount({ plugin: 'zubrytskyi-timesheet', component: 'Pane', requestId: 'zubrytskyi-timesheet', props: { title: 'x', isFocused: false, bodyColumns: 62, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} }, surface: 'desktop' })
  const cols = (await ui.findAll({ type: 'Box' })).filter((b: any) => typeof b.props?.width === 'number' && b.props?.justifyContent === 'flex-end')
  const durCol = cols.find((b: any) => JSON.stringify(b).includes(LONG))
  expect(durCol).toBeDefined()
  expect(durCol.props.width * CELL).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6)
  // the week chart splits a figure wider than its column into two lines
  expect((await ui.findAll({ type: 'Svg' })).map((n: any) => String(n.props.source)).join('\n')).toContain('>10\u00a0год</text>')
  await ui.unmount()

  // widget: the project bar ends before the right-aligned figure starts
  ui = await $.ui.mount({ plugin: 'zubrytskyi-timesheet', component: 'Pane', requestId: 'zubrytskyi-timesheet', props: { title: 'x', isFocused: false, bodyColumns: 62, placement: 'widget', scroll: { offset: 0, bodyRows: 20 }, view: {} }, surface: 'desktop' })
  const svg = String((await ui.find({ type: 'Svg' }))?.props.source ?? '')
  expect(svg).toContain(LONG)
  const bar = /<rect x="75" y="[\d.]+" width="(\d+)" height="4"/.exec(svg)
  expect(bar).not.toBeNull()
  expect(75 + Number(bar?.[1]) + 12).toBeLessThanOrEqual(294 - textWidth(LONG) * 7.4)
  // the session row: name room stops at the timer chip, which is as wide as its figure
  const chip = /<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)" height="25" rx="10"/.exec(svg)
  expect(Number(chip?.[2])).toBeGreaterThanOrEqual(textWidth(LONG) * 7.6)
  await ui.unmount()
})

// ---- review fixes ---------------------------------------------------------------------------------

test('dataDir: relative, ~user and $VAR are refused for the default; absolute, ~ and Windows paths are taken', async () => {
  for (const ok of ['/data/t', '~', '~/t', 'C:\\t', 'D:/t', '\\\\server\\t']) expect([ok, isUsableDir(ok)]).toEqual([ok, true])
  for (const bad of ['t', './t', '~bob/t', '$HOME/t', '%USERPROFILE%\\t', 'data/../t']) expect([bad, isUsableDir(bad)]).toEqual([bad, false])
  const io: ConfigIo = { env: { get: async name => ({ HOME: '/home/user' })[name] }, process: { run: async () => ({ exitCode: 1 }) } }
  const c = await resolveConfig({ language: 'uk', dataDir: '$HOME/time' }, io)
  expect(c.dataDir).toBe('/home/user/Documents/Timesheet')
  expect(c.dataDirRefused).toBe('$HOME/time')
  expect(tilde('/home/user/Documents/x.csv', '/home/user')).toBe('~/Documents/x.csv')
  expect(tilde('/home/username/x', '/home/user')).toBe('/home/username/x')
  expect(tilde('C:\\Users\\me\\x.csv', 'C:\\Users\\me')).toBe('~\\x.csv')
})

test('a refused data folder shows a one-time notice and the default is used', { options: { language: 'uk', dataDir: 'relative/dir' } }, async ($: any, on: any) => {
  const w = world(on)
  await work($, w)
  await $.session.start({ cwd: '/home/user/projects/shop', surface: 'desktop', isInteractive: true })
  expect(w.toasts.filter(x => x.includes('relative/dir'))).toHaveLength(1)
  expect(w.toasts[0]).toContain('~/Documents/Timesheet')
  expect([...w.files.keys()].some(k => k.startsWith(`${w.HOME}/Documents/Timesheet/data/sessions/`))).toBe(true)
})

const oldSession = (home: string) => ({
  [`${home}/Documents/Timesheet/data/sessions/OLD.json`]: JSON.stringify({ v: 1, sessionId: 'OLD', cwd: '/c', project: 'p', projectSource: 'folder', spans: [], open: null }),
})

test('story 6: a new data folder tells once that the old data stays in the old one', { options: { language: 'uk', dataDir: '/data/new-time' } }, async ($: any, on: any) => {
  const w = world(on, {}, { seed: oldSession })
  await work($, w)
  expect(w.toasts).toHaveLength(1)
  expect(w.toasts[0]).toContain('~/Documents/Timesheet')
  expect(w.toasts[0]).toContain('/data/new-time')
  expect([...w.files.keys()].some(k => k.startsWith('/data/new-time/data/sessions/'))).toBe(true)
})

for (const [platform, cmd] of [['linux', 'xdg-open '], ['windows', 'cmd /c start  '], ['macos', 'open ']] as const) {
  test(`opening a report on ${platform} runs ${cmd.trim()}`, UKO, async ($: any, on: any) => {
    const w = world(on, {}, { platform })
    await work($, w)
    await $.command.run({ command: 'hours', args: 'export' })
    expect(w.ran.filter(r => r.endsWith('2026-12.csv'))).toEqual([`${cmd}${w.HOME}/Documents/Timesheet/2026-12.csv`])
  })
}

test('file names: separators, reserved characters, leading dots and ".." never reach the path', async () => {
  expect(safeName('../../etc/passwd')).toBe('-.-etc-passwd')
  expect(safeName('a/b\\c:d*e?f"g<h>i|j')).toBe('a-b-c-d-e-f-g-h-i-j')
  expect(safeName('.hidden')).toBe('hidden')
  expect(safeName('...')).toBe('project')
  // nothing that cmd.exe or a shell reads as a separator or an expansion survives
  expect(safeName('a&b^c%d!e`f$g;h(i)j\'k')).toBe('a-b-c-d-e-f-g-h-i-j-k')
  expect(safeName('x & calc')).toBe('x - calc')
  expect(Array.from(safeName('я'.repeat(200))).length).toBe(80)
})

test('CSV cells that a spreadsheet would run as a formula start with a quote', async () => {
  const c = compute([sess('a', '=HYPERLINK("x")', [{ start: at(9, 0), end: at(9, 30), task: '+cmd' }, { start: at(9, 40), end: at(9, 50), task: '@sum' }])], DEC, NOW)
  const csv = toCsv(c, 'uk')
  expect(csv).toContain('"\'=HYPERLINK(""x"")"')
  expect(csv).toContain(",'+cmd,")
  expect(csv).toContain(",'@sum,")
  expect(csv).not.toMatch(/,[=+@-]/)
})

test('titles: a failed rewrite is stored as an empty string (keep the raw line) and never asked again; the prompt is in the UI language', UKO, async ($: any, on: any) => {
  let mode: 'fail' | 'long' | 'slow' | 'cjk' = 'fail'
  const w = world(on, {}, {
    model: () =>
      mode === 'fail'
        ? { isAnswered: false, reason: 'api-error', status: 500 }
        : mode === 'long'
          ? { isAnswered: true, text: 'x'.repeat(120) }
          : mode === 'slow'
            ? { isAnswered: false, reason: 'aborted' }
            : { isAnswered: true, text: '「Розробка магазину」。' },
  })
  await work($, w)
  const titles = () => JSON.parse(w.files.get(`${w.HOME}/Documents/Timesheet/data/titles.json`) ?? '{}')
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(titles().S1).toBe('')
  const calls = w.models.calls
  mode = 'cjk'
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(w.models.calls).toBe(calls) // '' = keep raw: not asked again
  // the prompt is in the UI language and every call is bounded
  expect(w.models.prompts[0]).toContain('Перефразуй запит')
})

test('titles: a timeout leaves no mark (tried again), an answer in CJK quotes is cleaned', UKO, async ($: any, on: any) => {
  let slow = true
  const w = world(on, {}, { model: () => (slow ? { isAnswered: false, reason: 'aborted' } : { isAnswered: true, text: '「Розробка магазину」。' }) })
  await work($, w)
  const titles = () => JSON.parse(w.files.get(`${w.HOME}/Documents/Timesheet/data/titles.json`) ?? '{}')
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(titles().S1).toBeUndefined()
  slow = false
  await $.command.run({ command: 'hours', args: 'місяць' })
  expect(titles().S1).toBe('Розробка магазину')
})

test('timesheet_project names the task in any setup; project and task alone or together', UKO, async ($: any, on: any) => {
  const w = world(on)
  await work($, w)
  const PROJ = 'mcp__zubrytskyi-timesheet__timesheet_project'
  let r = await $.tool.call({ tool: PROJ, task: 'Розробка кошика' })
  expect(JSON.stringify(r)).toContain('Задача: Розробка кошика.')
  await $.prompt.submit({ text: 'далі' })
  await w.clock.advance(5 * 60_000)
  await $.turn.complete({ answer: 'ok', durationMs: 1000, isAborted: false, turnId: 't2', reason: 'answer' })
  const f = JSON.parse(w.files.get(`${w.HOME}/Documents/Timesheet/data/sessions/S1.json`) as string)
  expect(f.spans[f.spans.length - 1].task).toBe('Розробка кошика')
  r = await $.tool.call({ tool: PROJ, project: 'Globex', task: 'Звіт' })
  expect(JSON.stringify(r)).toContain('Globex')
  expect(JSON.stringify(r)).toContain('Звіт')
  r = await $.tool.call({ tool: PROJ })
  expect(JSON.stringify(r)).toContain('потрібна назва проєкту або задачі')
})

test('language detection: AppleLanguages first, Traditional Chinese → en, lowercase c/posix unset', async () => {
  expect(firstAppleLanguage('(\n    "uk-UA",\n    "en-US"\n)\n')).toBe('uk-UA')
  expect(firstAppleLanguage('(\n    en,\n    de\n)')).toBe('en')
  for (const [loc, lang] of [['zh-Hant-TW', 'en'], ['zh_TW', 'en'], ['zh_HK.UTF-8', 'en'], ['zh-Hans-CN', 'zh-CN'], ['pt_PT', 'pt-BR'], ['c', undefined], ['posix', undefined]] as const) {
    expect([loc, langFromLocale(loc)]).toEqual([loc, lang])
  }
  const io = (outs: Record<string, string>): ConfigIo => ({
    env: { get: async () => undefined },
    process: { run: async (argv: string[]) => ({ exitCode: 0, stdout: outs[argv[3] as string] ?? '' }) },
  })
  expect(await detectLang(io({ AppleLanguages: '(\n    "de-DE",\n    "en-US"\n)', AppleLocale: 'uk_UA' }))).toBe('de')
  expect(await detectLang(io({ AppleLocale: 'uk_UA' }))).toBe('uk')
})

test('width: combining marks and joiners take no cell, emoji transport block is wide', async () => {
  expect(textWidth('e\u0301')).toBe(1)
  expect(textWidth('👩\u200d💻')).toBe(4)
  expect(textWidth('🚀')).toBe(2)
  expect(ell('e\u0301e\u0301e\u0301e\u0301', 3)).toBe('e\u0301e\u0301…')
  expect(derivedOk('я'.repeat(70) + '😀')).toBe(true)
})

test('week chart: a figure too wide for its column splits into hours over minutes, by structure', async () => {
  expect(fmt.durationParts('uk', 98 * MIN)).toEqual(['1\u00a0год', '38\u00a0хв'])
  for (const lang of LANGS) {
    const p = fmt.durationParts(lang, 98 * MIN)
    expect([lang, p.length, fmt.duration(lang, 98 * MIN).includes(p[0] as string) && fmt.duration(lang, 98 * MIN).includes(p[1] as string)]).toEqual([lang, 2, true])
  }
  const days = [0, 98, 0, 0, 0, 0, 0].map((m, i) => ({ label: `D${i}`, ms: m * MIN, isToday: i === 1 }))
  const svg = weekChart(days, 220, 'uk').source
  expect(svg).toContain('>1\u00a0год</text>')
  expect(svg).toContain('>38\u00a0хв</text>')
})

// Stage 2 sets this to true: from then on no dictionary may still be the Ukrainian placeholder.
const STAGE2 = true
test('stage 2 guard: every non-uk dictionary is translated (on from stage 2)', async () => {
  if (!STAGE2) return
  for (const lang of LANGS) if (lang !== 'uk') expect([lang, JSON.stringify(dict(lang)) === JSON.stringify(dict('uk'))]).toEqual([lang, false])
})

test('report dates never wrap: the date cell is nowrap and sized to its content, in the client report and the overview', async () => {
  const c = dec13(true)
  const period = { range: DEC, label: '2026-12', title: 'December 2026' }
  for (const lang of LANGS) {
    const client = clientReport(c, 'A', period, NOW, { lang, brand: '', rounding: rule(15, 'project-day') })
    expect(client).toMatch(/td\.d \{[^}]*white-space: nowrap/)
    expect(client).toContain('<td class="d">')
    const over = overviewReport(c, period, NOW, { lang, rounding: rule(15, 'project-day') })
    expect(over).toContain('td.nw { white-space: nowrap; }')
    expect(over).toContain('<td class="nw">')
    expect(over).toContain('<td class="dim nw">')
  }
})

test('titles: a scratch (temp folder) session is never sent to Haiku', UKO, async ($: any, on: any) => {
  const w = world(on, {}, { cwd: '/tmp/scratch-run' })
  await work($, w)
  expect(w.models.calls).toBe(0)
})

test('a failed write tells once, in the UI language, that time is not being saved', UKO, async ($: any, on: any) => {
  const w = world(on, {}, { failWrite: true })
  await work($, w)
  const hits = w.toasts.filter(x => x.includes('не вдалося записати'))
  expect(hits).toHaveLength(1)
  expect(hits[0]).toContain('~/Documents/Timesheet')
})

test('every dictionary has the write-failure notice with its {path}', async () => {
  for (const lang of LANGS) expect([lang, t(lang, 'noticeWriteFailed', { path: 'P' }).includes('P')]).toEqual([lang, true])
})
