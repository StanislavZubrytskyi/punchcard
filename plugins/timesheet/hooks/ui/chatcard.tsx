import type { ChatAnswer, ChatBlock } from '../../types'
import { billMsOf, parallelNote, percentOf, periodParts, showWeek, todayParts } from '../chat'
import { ell, fmt, t, textWidth, type Lang } from '../i18n'
import { HOUR } from '../model'
import { CELL_PX, G, T1, T2, T3, codeChip, progressBar, wrap, type Piece } from './pieces'

// The desktop card of every /hours answer (approved mockup chat-output.html).
// Text is Box/Text; the bars, tiles and the command chip are small fixed-size Svg pieces.

const CARD_MAX_PX = 560
const CARD_MIN_PX = 280
const BAR_PX = 120
const VALUE_PX = 92
const TILE_PX = 30
const CH = 7.6 // px per cell of width at 14px, a guess: the API counts cells only
const CH_BOLD = 7.2 // the bold 14px line
const CH_SUB = 6 // the 12.5px line
const AMBER = '#f0a35e'
const CARD_BG = '#131513'
const CARD_LINE = '#262826'

/** The 30px tile of a confirmation: a green check or an amber exclamation mark. */
export function resultTile(ok: boolean, lang: Lang): Piece {
  const inner =
    `<rect width="${TILE_PX}" height="${TILE_PX}" rx="9" fill="${ok ? '#133322' : '#3a2a18'}"/>` +
    `<text x="15" y="15" dy=".35em" text-anchor="middle" font-size="15" font-weight="700" fill="${ok ? G : AMBER}">${ok ? '✓' : '!'}</text>`

  return { source: wrap(TILE_PX, TILE_PX, inner), alt: t(lang, ok ? 'altDone' : 'altError'), width: TILE_PX, height: TILE_PX }
}

/** Card width in px: the mockup's 560, narrower when the transcript is. */
export const cardPx = (columns: number | undefined) =>
  columns === undefined ? CARD_MAX_PX : Math.max(CARD_MIN_PX, Math.min(CARD_MAX_PX, Math.floor(columns * CELL_PX) - 3 * CELL_PX))

export function chatCard($: any, e: any, a: ChatAnswer, lang: Lang) {
  const { Box, Text } = $.ui.resolve(e)
  const { Svg } = $.ui.resolve(e) as unknown as { Svg: (props: Piece) => never }
  const px = (p: Piece) => <Svg {...p} />
  const widthPx = cardPx(e.viewport?.columns)
  const cells = Math.floor(widthPx / CELL_PX)
  // inside the padding (2 cells each side); off the terminal the border is a hairline
  const innerPx = (cells - 4) * CELL_PX
  const chars = (n: number) => Math.max(8, Math.floor(n / CH))

  const shell = (children: unknown[]) => (
    <Box flexDirection="column" width={cells} borderStyle="round" borderColor={CARD_LINE} backgroundColor={CARD_BG} paddingX={2} paddingY={1}>
      {children as never[]}
    </Box>
  )
  const head = (big: string, sub: string) => (
    <Box alignItems="flex-end" columnGap={2} flexWrap="wrap">
      <Text bold size="title" color={T1}>
        {ell(big, chars(innerPx))}
      </Text>
      <Text size="footnote" color={T2}>
        {ell(sub, chars(innerPx))}
      </Text>
    </Box>
  )
  // The label row: the right figure keeps at most half the width, the left text the rest (caption ~6 px per cell).
  const label = (left: string, right?: string) => {
    const r = right === undefined ? undefined : ell(right, Math.max(8, Math.floor(innerPx / 2 / CH_SUB)))
    const leftRoom = Math.max(8, Math.floor((innerPx - (r === undefined ? 0 : textWidth(r) * CH_SUB + 2 * CELL_PX)) / CH_SUB))

    return (
      <Box justifyContent="space-between" marginBottom={1}>
        <Text bold size="caption" color={T3}>
          {ell(left.toLocaleUpperCase(lang), leftRoom)}
        </Text>
        {r !== undefined && (
          <Text size="caption" color={T2}>
            {r}
          </Text>
        )}
      </Box>
    )
  }
  const note = (s: string) => (
    <Box marginTop={1}>
      <Text size="caption" color={T3}>
        {s}
      </Text>
    </Box>
  )
  const rowsBlock = (b: ChatBlock, lbl: string, right?: string) => {
    const max = Math.max(1, ...b.rows.map(r => r.ms))
    // The value column fits its longest figure in this language ("10 h 59 min 100%"):
    // a fixed width wrapped "1 h 26 min" onto two lines.
    const valuePx = Math.max(
      VALUE_PX,
      ...b.rows.map(r => textWidth(fmt.duration(lang, r.ms)) * CH + 8 + textWidth(`${percentOf(r.ms, b.rows)}%`) * CH_SUB),
    )
    const valueCells = Math.ceil(valuePx / CELL_PX) + 1
    const nameRoom = chars(innerPx - BAR_PX - valueCells * CELL_PX - 2 * CELL_PX)

    return (
      <Box flexDirection="column" marginTop={1}>
        {label(lbl, right)}
        {b.rows.map((r, i) => (
          <Box alignItems="center" columnGap={1}>
            <Box flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden">
              <Text color={T1} wrap="truncate-end">
                {ell(r.project, nameRoom)}
              </Text>
            </Box>
            {px(progressBar(r.ms / max, BAR_PX, i === 0))}
            <Box width={valueCells} flexShrink={0} justifyContent="flex-end">
              <Text color={T1}>{fmt.duration(lang, r.ms)}</Text>
              <Text size="caption" color={T3}>
                {' '}
                {percentOf(r.ms, b.rows)}%
              </Text>
            </Box>
          </Box>
        ))}
      </Box>
    )
  }

  if (a.kind === 'today') {
    const { big, sub } = todayParts(lang, a)
    const week = showWeek(a) ? a.week : undefined

    return shell([
      head(big, sub),
      a.today.rows.length === 0 ? note(t(lang, 'emptyToday')) : rowsBlock(a.today, t(lang, 'labelTodayProjects')),
      a.today.rows.length > 0 && a.today.isParallel ? note(parallelNote(lang, a.today)) : null,
      week === undefined ? null : rowsBlock(week, t(lang, 'labelWeekProjects'), fmt.duration(lang, a.weekMs)),
      week !== undefined && week.isParallel ? note(parallelNote(lang, week)) : null,
    ].filter(x => x !== null))
  }

  if (a.kind === 'period') {
    const { big, sub } = periodParts(lang, a)

    return shell([
      head(big, sub),
      a.block.rows.length === 0
        ? note(t(lang, 'emptyPeriod'))
        : rowsBlock(a.block, t(lang, 'labelProjects'), t(lang, 'billedLabel', { hours: fmt.decimal(lang, billMsOf(a) / HOUR) })),
      a.block.rows.length > 0 && a.block.isParallel ? note(parallelNote(lang, a.block)) : null,
      <Box marginTop={1} alignItems="center" columnGap={1}>
        <Text size="caption" color={T3}>
          {t(lang, 'breakdown')}
        </Text>
        {px(codeChip('/hours report'))}
      </Box>,
    ].filter(x => x !== null))
  }

  // done / error: a tile, a bold line and a dim line
  const room = Math.max(8, Math.floor((innerPx - TILE_PX - 2 * CELL_PX) / CH_BOLD))
  const subRoom = Math.max(8, Math.floor((innerPx - TILE_PX - 2 * CELL_PX) / CH_SUB))

  return shell([
    <Box alignItems="center" columnGap={2}>
      {px(resultTile(a.kind === 'done', lang))}
      <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden">
        <Text bold color={T1} wrap="truncate-end">
          {ell(a.title, room)}
        </Text>
        <Text size="footnote" color={T3} wrap="truncate-end">
          {ell(a.sub, subRoom)}
        </Text>
      </Box>
    </Box>,
  ])
}
