import { ell, fmt, list, t, textWidth, type Lang } from '../i18n'
import { dayKey, monthRange, recentTasks, todayRange, weekRange } from '../model'
import { computeIn, config, sessionsNow, type St } from '../session'
import { buildCard, type CardData } from './card'
import {
  BG,
  CELL_PX,
  G,
  PAD_COLS,
  T1,
  T2,
  T3,
  codeChip,
  heroText,
  letterTile,
  progressBar,
  statusTile,
  timerChip,
  weekChart,
  type PaneData,
  type Piece,
} from './pieces'

// The "Time" pane: the widget card, the terminal text and the full-height
// desktop pane of the approved mockup pane-full.html.

const hhmm = (ms: number) => {
  const at = new Date(ms)

  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
}

async function cardData($: any, st: St): Promise<CardData> {
  const { lang } = await config($, st)
  const now: number = await $.clock.now()
  const all = await sessionsNow($, st)
  const today = await computeIn($, st, all, todayRange(now), now)
  const week = await computeIn($, st, all, weekRange(now), now)
  const cur = st.file
  const hasAny = all.some(s => s.spans.length > 0 || s.open !== null)
  const weekRows = week.projects.map(p => ({ project: p.project, ms: p.workMs }))
  const base = { todayMs: today.total.workMs, claudeMs: today.total.claudeMs, weekMs: week.total.workMs, weekRows }
  if (!hasAny || cur === null) return { state: 'first', ...base }

  const own = await computeIn($, st, [cur], todayRange(now), now)
  const last = cur.spans[cur.spans.length - 1]
  const task = cur.open?.task ?? cur.tag?.task ?? last?.task ?? cur.title ?? t(lang, 'sessionFallback')
  const stage = cur.open?.stage ?? cur.tag?.stage ?? last?.stage
  const session = { project: cur.project, task, ...(stage !== undefined && stage !== '' ? { stage } : {}), timerMs: own.total.workMs }
  if (cur.open !== null) return { state: 'active', ...base, session }
  const since = last === undefined ? undefined : hhmm(last.end)

  return { state: 'pause', ...base, session, ...(since === undefined ? {} : { pauseSince: since }) }
}

async function paneData($: any, st: St, d: CardData): Promise<PaneData> {
  const { lang } = await config($, st)
  const now: number = await $.clock.now()
  const all = await sessionsNow($, st)
  const week = await computeIn($, st, all, weekRange(now), now)
  const nowD = new Date(now)
  const month = await computeIn($, st, all, monthRange(nowD.getFullYear(), nowD.getMonth()), now)
  const monday = weekRange(now).from
  const todayKey = dayKey(now)
  const byDay = new Map(week.days.map(x => [x.day, x.workMs]))
  const days = list(lang, 'weekdaysShort').map((wd, i) => {
    const dt = new Date(new Date(monday).getFullYear(), new Date(monday).getMonth(), new Date(monday).getDate() + i)
    const key = dayKey(dt.getTime())

    return { label: t(lang, 'paneDay', { wd, d: dt.getDate() }), ms: byDay.get(key) ?? 0, isToday: key === todayKey }
  })
  const tasks = recentTasks(week, 30).filter(x => x.workMs >= 60000).slice(0, 5).map(x => ({ ...x, isToday: dayKey(x.start) === todayKey }))

  return {
    ...d,
    session: d.session === undefined ? undefined : { ...d.session, stage: d.session.stage ?? '' },
    monthMs: month.total.workMs,
    monthIdx: nowD.getMonth(),
    days,
    tasks,
  } as PaneData
}

/** The ui.render hook of the pane: widget card, desktop pane or terminal text. */
export async function renderPane($: any, e: any, st: St) {
  const { Box, Text } = $.ui.resolve(e)
  const { lang } = await config($, st)
  const dur = (ms: number) => fmt.duration(lang, ms)
  const d = await cardData($, st)

  if (e.surface !== 'terminal' && e.props.placement === 'widget') {
    const { Svg } = $.ui.resolve(e) as unknown as { Svg: (props: { source: string; alt: string }) => never }
    const card = buildCard(d, lang)

    return <Svg source={card.source} alt={card.alt} />
  }

  if (e.surface !== 'terminal') return desktopPane($, e, await paneData($, st, d), lang)

  if (d.state === 'first') {
    return (
      <Box flexDirection="column">
        <Text dimColor>{t(lang, 'termFirst')}</Text>
      </Box>
    )
  }

  const state = d.state === 'pause' ? (d.pauseSince !== undefined ? t(lang, 'pauseSince', { time: d.pauseSince }) : t(lang, 'pause')) : t(lang, 'sessionRunning')

  return (
    <Box flexDirection="column">
      <Text bold>{t(lang, 'todayBig', { time: dur(d.todayMs) })}</Text>
      <Text dimColor>
        {state} · Claude {dur(d.claudeMs)}
      </Text>
      {d.session !== undefined && (
        <Box marginTop={1}>
          <Text color={d.state === 'active' ? '#3ee07a' : undefined} dimColor={d.state !== 'active'}>
            {d.session.project} · {d.session.task} · {dur(d.session.timerMs)}
          </Text>
        </Box>
      )}
      <Box marginTop={1} flexDirection="column">
        <Text dimColor>
          {t(lang, 'thisWeek')} {dur(d.weekMs)}
        </Text>
        {d.weekRows.slice(0, 4).map(r => (
          <Text>
            {r.project}: {dur(r.ms)}
          </Text>
        ))}
      </Box>
    </Box>
  )
}

// ---- the desktop pane (approved mockup pane-full.html) ----------------------

function desktopPane($: any, e: any, d: PaneData, lang: Lang) {
  const dur = (ms: number) => fmt.duration(lang, ms)
  const { Box, Text } = $.ui.resolve(e)
  const { Svg } = $.ui.resolve(e) as unknown as { Svg: (props: Piece) => never }
  const cols: number = typeof e.props.bodyColumns === 'number' ? e.props.bodyColumns : 80
  // Content width in cells and in px (CELL_PX is an assumption: the API counts cells only).
  const inner = Math.max(24, cols - PAD_COLS * 2)
  const innerPx = inner * CELL_PX
  const px = (p: Piece) => <Svg {...p} />
  const label = (left: string, right?: string) => (
    <Box justifyContent="space-between" marginBottom={1}>
      <Text bold color={T3}>
        {left}
      </Text>
      {right !== undefined && <Text color={T2}>{right}</Text>}
    </Box>
  )
  const root = (children: unknown[]) => (
    <Box flexDirection="column" flexGrow={1} backgroundColor={BG} paddingX={PAD_COLS} paddingY={1} overflow="hidden">
      {children as never[]}
    </Box>
  )

  const act = d.state === 'active'
  const first = d.state === 'first'
  const big = first ? t(lang, 'firstTitle') : dur(d.todayMs)
  const sub = first
    ? t(lang, 'paneFirstSub')
    : act
      ? t(lang, 'sessionRunning')
      : d.pauseSince !== undefined
        ? t(lang, 'todayPauseSince', { time: d.pauseSince })
        : t(lang, 'todayPause')
  const wide = innerPx >= 440
  const hero = heroText(ell(big, Math.floor((innerPx - 56 - 18) / 21)), ell(sub, Math.floor((innerPx - 56 - 18) / 7.2)))
  const stats = (
    <Box columnGap={3} flexShrink={0}>
      <Box flexDirection="column" alignItems="flex-end">
        <Text bold color={T1}>
          {dur(d.claudeMs)}
        </Text>
        <Text color={T3}>Claude</Text>
      </Box>
      <Box flexDirection="column" alignItems="flex-end">
        <Text bold color={T1}>
          {dur(d.monthMs)}
        </Text>
        <Text color={T3}>{fmt.monthNom(lang, d.monthIdx)}</Text>
      </Box>
    </Box>
  )
  const heroBlock = (
    <Box flexDirection="column">
      <Box alignItems="center">
        {px({ ...statusTile(d.state), alt: t(lang, first ? 'firstTitle' : act ? 'altRunning' : 'altPause') })}
        <Box marginLeft={2} flexShrink={first ? 1 : 0} minWidth={0}>
          {first ? (
            <Box flexDirection="column" flexShrink={1} minWidth={0}>
              <Text bold color={T1}>
                {big}
              </Text>
              <Text color={T2}>{sub}</Text>
            </Box>
          ) : (
            px(hero)
          )}
        </Box>
        {!first && wide && (
          <Box flexGrow={1} justifyContent="flex-end">
            {stats}
          </Box>
        )}
      </Box>
      {!first && !wide && <Box marginTop={1}>{stats}</Box>}
    </Box>
  )
  if (first) return root([heroBlock])

  // Text room in cells of width (CJK counts 2), from pixels: ~7.6 px per cell at 14px.
  const CH = 7.6
  const chars = (px: number) => Math.max(8, Math.floor(px / CH))
  // session row: border+padding 2 cells each side, tile 36, margins 2+2 cells, chip ~100
  const nameRoom = chars(innerPx - 8 * CELL_PX - 36 - 100)
  const s = d.session
  const sessionBlock =
    s === undefined ? null : (
      <Box flexDirection="column" marginTop={2}>
        {label(t(lang, act ? 'currentSession' : 'lastSession'))}
        <Box alignItems="center" paddingX={1} borderStyle="round" borderColor={act ? '#2e5a3f' : '#2a2c2a'}>
          {px(letterTile(s.project, act))}
          <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden" marginX={2}>
            <Text bold color={T1} wrap="truncate-end">
              {ell(s.project, nameRoom)}
            </Text>
            <Text color={act ? G : T3} wrap="truncate-end">
              {ell(s.stage !== undefined && s.stage !== '' ? `${s.task} · ${s.stage}` : s.task, nameRoom)}
            </Text>
          </Box>
          <Box flexShrink={0}>{px(timerChip(dur(s.timerMs), act))}</Box>
        </Box>
      </Box>
    )

  const chartW = Math.min(640, Math.max(220, innerPx))
  const weekBlock = (
    <Box flexDirection="column" marginTop={2}>
      {label(t(lang, 'thisWeek'), dur(d.weekMs))}
      {px(weekChart(d.days, chartW, lang))}
    </Box>
  )

  const rows = d.weekRows.filter(r => r.ms >= 60000).slice(0, 5)
  const share = rows.reduce((a, r) => a + r.ms, 0)
  const max = Math.max(1, ...rows.map(r => r.ms))
  // tile 36 px + its margin 2 cells + row padding 1 cell each side
  const barW = Math.max(80, Math.round(innerPx - 36 - 4 * CELL_PX))
  const projectsBlock =
    rows.length === 0 ? null : (
      <Box flexDirection="column" marginTop={2}>
        {label(t(lang, 'weekProjects'))}
        {rows.map((r, i) => {
          const fig = `${dur(r.ms)} · ${share > 0 ? Math.round((r.ms / share) * 100) : 0}%`

          return (
            <Box alignItems="center" paddingX={1} marginTop={i === 0 ? 0 : 1}>
              {px(letterTile(r.project, i === 0))}
              <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden" marginLeft={2}>
                <Box justifyContent="space-between">
                  <Text bold color={T1} wrap="truncate-end">
                    {ell(r.project, chars(innerPx - 5 * CELL_PX - 36 - textWidth(fig) * CH))}
                  </Text>
                  <Box flexShrink={0} marginLeft={1}>
                    <Text bold color={T1}>
                      {dur(r.ms)}
                    </Text>
                    <Text color={T3}> · {share > 0 ? Math.round((r.ms / share) * 100) : 0}%</Text>
                  </Box>
                </Box>
                {px(progressBar(r.ms / max, barW, i === 0))}
              </Box>
            </Box>
          )
        })}
      </Box>
    )

  // task row: padding 1+1, time 13, margins 1+1 cells, then a duration column
  // as wide as its longest figure in this language, so "1 h 12 min" never wraps.
  const durCells = Math.ceil((Math.max(0, ...d.tasks.map(x => textWidth(dur(x.workMs)))) * CH) / CELL_PX) + 1
  const taskRoom = chars(innerPx - (16 + durCells) * CELL_PX)
  const tasksBlock =
    d.tasks.length === 0 ? null : (
      <Box flexDirection="column" marginTop={2}>
        {label(t(lang, 'recentTasks'))}
        {d.tasks.map((task, i) => {
          const when = `${hhmm(task.start)}–${hhmm(task.end)}`

          return (
            <Box paddingX={1} marginTop={i === 0 ? 0 : 1}>
              <Box width={13} flexShrink={0}>
                <Text color={T3}>{when}</Text>
              </Box>
              <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden" marginX={1}>
                <Text color={T1} wrap="truncate-end">
                  {ell(task.task, taskRoom)}
                </Text>
                <Text color={T3} wrap="truncate-end">
                  {ell(task.stage !== '' ? `${task.project} · ${task.stage}` : task.project, taskRoom)}
                </Text>
              </Box>
              <Box flexShrink={0} width={durCells} justifyContent="flex-end">
                <Text color={T2}>{dur(task.workMs)}</Text>
              </Box>
            </Box>
          )
        })}
      </Box>
    )

  const footer = (
    <Box marginTop={1} alignItems="center" columnGap={1} flexShrink={0}>
      <Text color={T3}>{t(lang, 'reports')}</Text>
      {px(codeChip('/hours report'))}
      {px(codeChip('/hours export'))}
    </Box>
  )

  const blocks = [heroBlock, sessionBlock, weekBlock, projectsBlock, tasksBlock].filter(b => b !== null)

  return root([...blocks, <Box flexGrow={1} />, footer])
}

