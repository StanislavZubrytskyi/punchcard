import { ell, fmt, t, textWidth, type Lang } from '../i18n'
import type { RecentTask } from '../model'

// The full-height desktop pane of the approved mockup (timesheet-mockups/pane-full.html).
// Text blocks are Box/Text; what needs exact drawing is a small fixed-size Svg piece.

export const BG = '#0e100e'
export const G = '#3ee07a'
export const T1 = '#f2f5f2'
export const T2 = '#a9b0aa'
export const T3 = '#7d847e'
const FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace"
/** Assumed CSS px of one terminal cell on the desktop (a guess, the API gives only cells). */
export const CELL_PX = 8.9 // measured on the desktop band
export const PAD_COLS = 3

export { ell }
export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
const letter = (s: string) => (Array.from(s.trim())[0] ?? '·').toUpperCase()
const shrink = (s: string) => s.replace(/(\d+\.\d)\d{2,}/g, '$1')
export const wrap = (w: number, h: number, inner: string, defs = '') =>
  shrink(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${FONT}">${defs ? `<defs>${defs}</defs>` : ''}${inner}</svg>`,
  )

export type PaneData = {
  state: 'first' | 'active' | 'pause'
  todayMs: number
  claudeMs: number
  pauseSince?: string
  session?: { project: string; task: string; stage: string; timerMs: number }
  weekMs: number
  monthMs: number
  monthIdx: number
  /** Monday..Sunday of this week. */
  days: { label: string; ms: number; isToday: boolean }[]
  weekRows: { project: string; ms: number }[]
  tasks: (RecentTask & { isToday: boolean })[]
}

export type Piece = { source: string; alt: string; width: number; height: number }

const stroke = (d: string, x: number, y: number, size: number, color: string) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
const CLOCK = 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2'
const PAUSE = 'M9 6v12M15 6v12'

/** The big square at the left of the hero: the state icon. */
export function statusTile(state: PaneData['state']): Piece {
  const act = state === 'active'
  const inner =
    `<rect x=".5" y=".5" width="55" height="55" rx="16" fill="${act ? 'url(#tg)' : '#ffffff08'}" stroke="${act ? '#3ee07a33' : '#ffffff14'}"/>` +
    stroke(state === 'pause' ? PAUSE : CLOCK, 16, 16, 24, act ? G : state === 'pause' ? T2 : T3)
  const defs = '<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3d28"/><stop offset="1" stop-color="#10261a"/></linearGradient>'

  return { source: wrap(56, 56, inner, defs), alt: '', width: 56, height: 56 }
}

/** Big figure and the line under it, drawn as one piece so the size is exact. */
export function heroText(big: string, sub: string, bigSize = 34): Piece {
  const w = Math.ceil(Math.max(textWidth(big) * bigSize * 0.6, textWidth(sub) * 7.2) + 6)
  const inner =
    `<text x="0" y="${bigSize - 2}" font-size="${bigSize}" font-weight="700" letter-spacing="-.5" fill="${T1}">${esc(big)}</text>` +
    `<text x="0" y="${bigSize + 20}" font-size="13" fill="${T2}">${esc(sub)}</text>`

  return { source: wrap(w, bigSize + 26, inner), alt: `${big}. ${sub}`, width: w, height: bigSize + 26 }
}

/** A 36px rounded tile with a letter: green when `hot`, neutral otherwise. */
export function letterTile(name: string, hot: boolean): Piece {
  const inner =
    `<rect width="36" height="36" rx="11" fill="${hot ? '#133322' : '#ffffff0a'}"/>` +
    `<text x="18" y="18" dy=".35em" text-anchor="middle" font-size="14" font-weight="700" fill="${hot ? G : T2}">${esc(letter(name))}</text>`

  return { source: wrap(36, 36, inner), alt: '', width: 36, height: 36 }
}

/** The timer pill of the session row. */
export function timerChip(text: string, hot: boolean): Piece {
  const w = Math.ceil(textWidth(text) * 8 + 20)
  const inner =
    `<rect x=".5" y=".5" width="${w - 1}" height="31" rx="10" fill="none" stroke="${hot ? '#3ee07a55' : '#ffffff22'}"/>` +
    `<text x="${w / 2}" y="16" dy=".35em" text-anchor="middle" font-size="13" font-weight="600" font-family="${MONO}" fill="${hot ? G : T2}">${esc(text)}</text>`

  return { source: wrap(w, 32, inner), alt: `${text}`, width: w, height: 32 }
}

/** A command in a pill: `/hours report`. */
export function codeChip(text: string): Piece {
  const w = Math.ceil(textWidth(text) * 7.3 + 18)
  const inner =
    `<rect x=".5" y=".5" width="${w - 1}" height="25" rx="8" fill="none" stroke="#ffffff22"/>` +
    `<text x="${w / 2}" y="13" dy=".35em" text-anchor="middle" font-size="12" font-family="${MONO}" fill="${T2}">${esc(text)}</text>`

  return { source: wrap(w, 26, inner), alt: text, width: w, height: 26 }
}

/** Progress bar of a project row: track plus fill. */
export function progressBar(ratio: number, w: number, hot: boolean): Piece {
  const fw = Math.max(4, Math.round(Math.min(1, Math.max(0, ratio)) * w))
  const inner = `<rect width="${w}" height="4" rx="2" fill="#ffffff14"/><rect width="${fw}" height="4" rx="2" fill="${hot ? G : '#3ee07a66'}"/>`

  return { source: wrap(w, 4, inner), alt: '', width: w, height: 4 }
}

/** The seven day columns, Mon..Sun, one Svg of width `w`. */
export function weekChart(days: PaneData['days'], w: number, lang: Lang): Piece {
  const H = 125
  const gap = 10
  const colW = (w - gap * 6) / 7
  const barW = Math.min(44, colW)
  const maxBar = 62
  const base = 97 // the bars stand on this line (room above for a two-line figure)
  const max = Math.max(1, ...days.map(d => d.ms))
  let inner = ''
  days.forEach((d, i) => {
    const cx = i * (colW + gap) + colW / 2
    const x = cx - barW / 2
    const empty = d.ms <= 0
    const h = empty ? 3 : Math.max(6, (d.ms / max) * maxBar)
    if (!empty && d.isToday) inner += `<rect x="${x}" y="${base - h}" width="${barW}" height="${h}" rx="6" fill="${G}" fill-opacity=".45" filter="url(#glow)"/>`
    inner += `<rect x="${x}" y="${base - h}" width="${barW}" height="${h}" rx="${empty ? 1.5 : 6}" fill="${empty ? '#ffffff10' : d.isToday ? G : '#3ee07a40'}"/>`
    if (!empty) {
      // A figure wider than its column goes on two lines, hours over minutes
      // ("1 h" over "38 min"), split by structure, so CJK splits too.
      const label = fmt.duration(lang, d.ms)
      const parts = textWidth(label) * 6.6 > colW + gap - 2 ? fmt.durationParts(lang, d.ms) : [label]
      parts.forEach((p, k) => {
        inner += `<text x="${cx}" y="${base - h - 7 - (parts.length - 1 - k) * 13}" text-anchor="middle" font-size="11.5" fill="${T2}">${esc(p)}</text>`
      })
    }
    inner += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" ${d.isToday ? `font-weight="600" fill="${T1}"` : `fill="${T3}"`}>${esc(d.label)}</text>`
  })
  const defs = '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>'
  const total = days.reduce((a, d) => a + d.ms, 0)

  return {
    source: wrap(Math.round(w), H, inner, defs),
    alt: t(lang, 'weekChartAlt', { days: days.map(d => `${d.label} ${fmt.duration(lang, d.ms)}`).join(', '), total: fmt.duration(lang, total) }),
    width: Math.round(w),
    height: H,
  }
}

