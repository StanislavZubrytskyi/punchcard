import { ell, fmt, t, textWidth, type Lang } from '../i18n'
import { esc } from './pieces'

// The pane card of the approved mockup (timesheet-mockups/index.html, "B" style),
// drawn as one SVG, 320 CSS px wide.
const W = 320
const G = '#3ee07a'
const T1 = '#f2f5f2'
const T2 = '#a9b0aa'
const T3 = '#7d847e'
const FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace"

const letter = (s: string) => (Array.from(s.trim())[0] ?? '·').toUpperCase()

export type CardData = {
  state: 'first' | 'active' | 'pause'
  todayMs: number
  claudeMs: number
  /** Local HH:MM of the last span's end, for the pause state. */
  pauseSince?: string
  session?: { project: string; task: string; stage?: string; timerMs: number }
  weekMs: number
  weekRows: { project: string; ms: number }[]
}

const stroke = (d: string, x: number, y: number, size: number, color: string) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
const CLOCK = 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2'
const PAUSE = 'M9 7v10M15 7v10'

export function buildCard(d: CardData, lang: Lang) {
  const dur = (ms: number) => fmt.duration(lang, ms)
  let body = ''
  let y = 22
  const muted = d.state !== 'active'
  const tx = (W - 56) / 2
  body += `<rect x="${tx + 0.5}" y="${y + 0.5}" width="55" height="55" rx="16" fill="${d.state === 'active' ? 'url(#tg)' : '#ffffff08'}" stroke="${d.state === 'active' ? '#3ee07a33' : d.state === 'pause' ? '#ffffff14' : '#ffffff14'}"/>`
  body += stroke(d.state === 'pause' ? PAUSE : CLOCK, tx + 16, y + 16, 24, d.state === 'active' ? G : d.state === 'pause' ? T2 : T3)
  y += 56 + 14

  let alt: string
  if (d.state === 'first') {
    body += `<text x="${W / 2}" y="${y + 20}" text-anchor="middle" font-size="20" font-weight="700" fill="${T1}">${esc(ell(t(lang, 'firstTitle'), Math.floor((W - 40) / 12)))}</text>`
    body += `<text x="${W / 2}" y="${y + 42}" text-anchor="middle" font-size="13" fill="${T2}">${esc(ell(t(lang, 'firstLine1'), Math.floor((W - 40) / 7)))}</text>`
    body += `<text x="${W / 2}" y="${y + 60}" text-anchor="middle" font-size="13" fill="${T2}">${esc(ell(t(lang, 'firstLine2'), Math.floor((W - 40) / 7)))}</text>`
    y += 70
    alt = t(lang, 'firstAlt')
  } else {
    body += `<text x="${W / 2}" y="${y + 30}" text-anchor="middle" font-size="30" font-weight="700" fill="${T1}">${esc(dur(d.todayMs))}</text>`
    y += 42
    const sub =
      d.state === 'pause'
        ? d.pauseSince !== undefined
          ? t(lang, 'todayPauseSince', { time: d.pauseSince })
          : t(lang, 'todayPause')
        : t(lang, 'todayActive')
    body += `<text x="${W / 2}" y="${y + 15}" text-anchor="middle" font-size="13" fill="${T2}">${esc(sub)}</text>`
    y += 20
    if (d.state === 'active') {
      body += `<text x="${W / 2}" y="${y + 14}" text-anchor="middle" font-size="12" fill="${T3}">${esc(t(lang, 'cardClaude', { time: dur(d.claudeMs) }))}</text>`
      y += 18
    }
    y += 18

    if (d.session !== undefined) {
      const s = d.session
      const act = d.state === 'active'
      if (act) body += `<rect x="18.5" y="${y + 0.5}" width="283" height="53" rx="14" fill="#3ee07a0d" stroke="#3ee07a40"/>`
      else body += `<rect x="18.5" y="${y + 0.5}" width="283" height="53" rx="14" fill="none" stroke="#ffffff14"/>`
      const rx = 27
      const ry = y + 9
      body += `<rect x="${rx}" y="${ry}" width="36" height="36" rx="11" fill="${act ? '#133322' : '#ffffff0a'}"/>`
      body += `<text x="${rx + 18}" y="${ry + 18}" dy=".35em" text-anchor="middle" font-size="14" font-weight="700" fill="${act ? G : T2}">${esc(letter(s.project))}</text>`
      const tw = Math.ceil(textWidth(dur(s.timerMs)) * 7.6 + 18)
      const room = 302 - 9 - tw - 8 - (rx + 48) // px between the tile and the timer chip
      body += `<text x="${rx + 48}" y="${y + 24}" font-size="14" font-weight="600" fill="${T1}">${esc(ell(s.project, Math.floor(room / 8)))}</text>`
      body += `<text x="${rx + 48}" y="${y + 41}" font-size="12.5" fill="${act ? G : T3}">${esc(ell(`${s.task} · ${t(lang, act ? 'cardNow' : 'cardPause')}`, Math.floor(room / 6.6)))}</text>`
      body += `<rect x="${302 - 9 - tw + 0.5}" y="${y + 14.5}" width="${tw - 1}" height="25" rx="10" fill="none" stroke="${act ? '#3ee07a55' : '#ffffff22'}"/>`
      body += `<text x="${302 - 9 - tw / 2}" y="${y + 31.5}" text-anchor="middle" font-size="13" font-weight="600" font-family="${MONO}" fill="${act ? G : T3}">${esc(dur(s.timerMs))}</text>`
      y += 54 + 14
    }

    body += `<text x="26" y="${y + 14}" font-size="11.5" font-weight="600" letter-spacing=".5" fill="${T3}">${esc(t(lang, 'thisWeek'))}</text>`
    body += `<text x="294" y="${y + 14}" text-anchor="end" font-size="11.5" font-weight="600" letter-spacing=".5" fill="${T3}">${esc(dur(d.weekMs))}</text>`
    y += 26
    const max = Math.max(1, ...d.weekRows.map(r => r.ms))
    d.weekRows.slice(0, 4).forEach((r, i) => {
      const first = i === 0
      body += `<rect x="27" y="${y + 8}" width="36" height="36" rx="11" fill="${first ? '#133322' : '#ffffff0a'}"/>`
      body += `<text x="45" y="${y + 26}" dy=".35em" text-anchor="middle" font-size="14" font-weight="700" fill="${first ? G : T2}">${esc(letter(r.project))}</text>`
      // name and bar stop short of the figure, however long ("10 h 59 min", German, CJK)
      const barW = Math.max(60, Math.min(150, 294 - 12 - Math.ceil(textWidth(dur(r.ms)) * 7.4) - 75))
      body += `<text x="75" y="${y + 21}" font-size="14" font-weight="600" fill="${T1}">${esc(ell(r.project, Math.floor((barW + 4) / 8)))}</text>`
      const bw = Math.max(4, Math.round((r.ms / max) * barW))
      body += `<rect x="75" y="${y + 29}" width="${barW}" height="4" rx="2" fill="#ffffff14"/><rect x="75" y="${y + 29}" width="${bw}" height="4" rx="2" fill="${first ? G : '#3ee07a66'}"/>`
      body += `<text x="294" y="${y + 31}" text-anchor="end" font-size="13" font-weight="600" fill="${T1}">${esc(dur(r.ms))}</text>`
      y += 52
    })
    if (d.state === 'active' && d.weekRows.length > 0) {
      y += 14 - 0
      const b1 = '/hours'
      const b2 = '/hours report'
      const w1 = textWidth(b1) * 7.4 + 26
      const w2 = textWidth(b2) * 7.4 + 26
      body += `<rect x="18.5" y="${y + 0.5}" width="${w1}" height="33" rx="12" fill="none" stroke="#ffffff22"/><text x="${18.5 + w1 / 2}" y="${y + 21.5}" text-anchor="middle" font-size="13" fill="${T2}">${esc(b1)}</text>`
      body += `<rect x="${302 - w2 + 0.5}" y="${y + 0.5}" width="${w2 - 1}" height="33" rx="12" fill="none" stroke="#ffffff22"/><text x="${302 - w2 / 2}" y="${y + 21.5}" text-anchor="middle" font-size="13" fill="${T2}">${esc(b2)}</text>`
      y += 34
    }
    alt = t(lang, muted ? 'cardAltPause' : 'cardAltActive', { today: dur(d.todayMs), week: dur(d.weekMs) })
  }

  const H = Math.ceil(y + 18)
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141614"/><stop offset="1" stop-color="#0c0d0c"/></linearGradient>
<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3d28"/><stop offset="1" stop-color="#10261a"/></linearGradient>
<linearGradient id="beam" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".11"/><stop offset=".6" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<linearGradient id="edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${G}" stop-opacity="0"/><stop offset=".5" stop-color="${G}"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></linearGradient>
<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1" fill="#ffffff" fill-opacity=".07"/></pattern>
<filter id="g9" filterUnits="userSpaceOnUse" x="-20" y="0" width="60" height="${H}"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="g18" filterUnits="userSpaceOnUse" x="-120" y="-140" width="400" height="320"><feGaussianBlur stdDeviation="18"/></filter>
<clipPath id="clip"><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5"/></clipPath>
</defs>
<g clip-path="url(#clip)">
<rect id="card" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="url(#bg)"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="url(#dots)"/>
<rect x="-90" y="-110" width="300" height="240" fill="url(#beam)" filter="url(#g18)"/>
<rect x="-3" y="${H * 0.14}" width="6" height="${H * 0.46}" fill="#3ee07a55" filter="url(#g9)"/>
<rect x="0" y="${H * 0.14}" width="2" height="${H * 0.46}" fill="url(#edge)"/>
${body}
</g>
<rect id="rim" x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#ffffff14"/>
</svg>`

  return { source: source.replace(/(\d+\.\d)\d{2,}/g, '$1'), alt, height: H }
}
