// Every text the mod shows goes through here: t() for strings and plurals,
// fmt for durations, hours and dates, textWidth/ell for cutting by width.

import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { ja } from './ja'
import { pl } from './pl'
import { ptBR } from './pt-BR'
import { ru } from './ru'
import { LANGS, type Lang, type Messages, type Plural, type PluralCategory } from './types'
import { uk } from './uk'
import { zhCN } from './zh-CN'

export { LANGS, type Lang, type Messages, type Plural }

const DICTS: Record<Lang, Messages> = { en, uk, ru, de, fr, es, 'pt-BR': ptBR, pl, ja, 'zh-CN': zhCN }

export const dict = (lang: Lang): Messages => DICTS[lang]
export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s)

type Params = Readonly<Record<string, string | number>>
type KeysOf<V> = { [K in keyof Messages]: Messages[K] extends V ? K : never }[keyof Messages]
export type StrKey = KeysOf<string>
export type PluralKey = KeysOf<Plural>
export type ListKey = KeysOf<readonly string[]>

const fill = (s: string, p: Params | undefined) =>
  p === undefined ? s : s.replace(/\{(\w+)\}/g, (all, k: string) => (p[k] !== undefined ? String(p[k]) : all))

/** Plural rules without Intl (a runtime without ICU): the integer rules of the 10 languages. */
function pluralFallback(lang: Lang, n: number): PluralCategory {
  const a = Math.abs(n)
  const i = Math.floor(a)
  if (i !== a) return 'other'
  const d10 = i % 10
  const d100 = i % 100
  switch (lang) {
    case 'uk':
    case 'ru':
      if (d10 === 1 && d100 !== 11) return 'one'
      if (d10 >= 2 && d10 <= 4 && (d100 < 12 || d100 > 14)) return 'few'
      return 'many'
    case 'pl':
      if (i === 1) return 'one'
      if (d10 >= 2 && d10 <= 4 && (d100 < 12 || d100 > 14)) return 'few'
      return 'many'
    case 'fr':
    case 'pt-BR':
      return i === 0 || i === 1 ? 'one' : 'other'
    case 'ja':
    case 'zh-CN':
      return 'other'
    default:
      return i === 1 ? 'one' : 'other'
  }
}

const pluralRules = new Map<Lang, Intl.PluralRules>()
export function pluralCategory(lang: Lang, n: number): PluralCategory {
  if (typeof Intl === 'undefined' || typeof Intl.PluralRules === 'undefined') return pluralFallback(lang, n)
  let r = pluralRules.get(lang)
  if (r === undefined) pluralRules.set(lang, (r = new Intl.PluralRules(lang)))

  return r.select(n) as PluralCategory
}

/** A text of the dictionary; a plural key takes `n` and picks the form by the language's rules. */
export function t(lang: Lang, key: StrKey, params?: Params): string
export function t(lang: Lang, key: PluralKey, params: Params & { n: number }): string
export function t(lang: Lang, key: StrKey | PluralKey, params?: Params): string {
  const m = DICTS[lang][key] as string | Plural
  if (typeof m === 'string') return fill(m, params)
  const n = Number(params?.n ?? 0)

  return fill(m[pluralCategory(lang, n)] ?? m.other, params)
}

export const list = (lang: Lang, key: ListKey): readonly string[] => DICTS[lang][key]

// ---- numbers -------------------------------------------------------------

const MIN = 60_000
const HOUR = 60 * MIN
const COMMA: readonly Lang[] = ['uk', 'ru', 'de', 'fr', 'es', 'pt-BR', 'pl']

function decimalOf(lang: Lang, v: number, minDigits: number): string {
  if (typeof Intl !== 'undefined' && typeof Intl.NumberFormat !== 'undefined') {
    return new Intl.NumberFormat(lang, { minimumFractionDigits: minDigits, maximumFractionDigits: 2, useGrouping: false }).format(v)
  }
  const r = Math.round(v * 100) / 100
  let s = String(r)
  if (minDigits > 0 && !s.includes('.')) s = `${s}.0`

  return COMMA.includes(lang) ? s.replace('.', ',') : s
}

export const fmt = {
  /** The parts of a duration, hours then minutes, each with its unit: ["1 h", "9 min"], ["42 min"]. */
  durationParts(lang: Lang, ms: number): string[] {
    const m = Math.round(ms / MIN)
    const h = Math.floor(m / 60)
    const r = m % 60
    if (h === 0) return [t(lang, 'durM', { m: r })]
    if (r === 0) return [t(lang, 'durH', { h })]

    return [t(lang, 'durH', { h }), t(lang, 'durM', { m: r })]
  },
  /** "1 h 9 min", "42 min", "3 h" (U+00A0 between a number and its unit). */
  duration(lang: Lang, ms: number): string {
    const p = fmt.durationParts(lang, ms)

    return p.length === 1 ? (p[0] as string) : t(lang, 'durHM', { hours: p[0] as string, minutes: p[1] as string })
  },
  /** Billable time as decimal hours with the unit, from ms: "2.75 h" (en), "2,75 h" (comma locales). */
  hours: (lang: Lang, ms: number): string => t(lang, 'hoursFmt', { n: decimalOf(lang, ms / HOUR, 1) }),
  /** Decimal hours, one to two digits, no unit: "0,75", "2,0", "11,75". */
  decimal: (lang: Lang, h: number): string => decimalOf(lang, h, 1),
  monthNom: (lang: Lang, month0: number): string => list(lang, 'monthsNom')[month0] ?? '',
  /** "1 December" from a YYYY-MM-DD key. */
  dayLabel(lang: Lang, key: string): string {
    const [, m, d] = key.split('-').map(Number)

    return t(lang, 'dayMonth', { d: d as number, month: list(lang, 'monthsGen')[(m as number) - 1] ?? '' })
  },
  /** "1–13 December 2026" or "29 December 2026 – 4 January 2027". */
  periodLabel(lang: Lang, fromMs: number, lastMs: number): string {
    const a = new Date(fromMs)
    const b = new Date(lastMs)
    const mon = (d: Date) => list(lang, 'monthsGen')[d.getMonth()] ?? ''
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
      return a.getDate() === b.getDate()
        ? t(lang, 'rangeOneDay', { d: a.getDate(), month: mon(a), y: a.getFullYear() })
        : t(lang, 'rangeOneMonth', { d1: a.getDate(), d2: b.getDate(), month: mon(b), y: b.getFullYear() })
    }

    return t(lang, 'rangeCross', { d1: a.getDate(), m1: mon(a), y1: a.getFullYear(), d2: b.getDate(), m2: mon(b), y2: b.getFullYear() })
  },
}

// ---- width ---------------------------------------------------------------

/** East Asian wide and fullwidth code points: two cells each. */
const WIDE: readonly (readonly [number, number])[] = [
  [0x1100, 0x115f],
  [0x2e80, 0x303e],
  [0x3041, 0x33ff],
  [0x3400, 0x4dbf],
  [0x4e00, 0x9fff],
  [0xa000, 0xa4cf],
  [0xac00, 0xd7a3],
  [0xf900, 0xfaff],
  [0xfe30, 0xfe4f],
  [0xff00, 0xff60],
  [0xffe0, 0xffe6],
  [0x1f300, 0x1f64f],
  [0x1f680, 0x1f6ff],
  [0x1f900, 0x1f9ff],
  [0x20000, 0x3fffd],
]
/** Combining marks, zero-width joiner and variation selectors: no cell of their own. */
const ZERO: readonly (readonly [number, number])[] = [
  [0x0300, 0x036f],
  [0x1ab0, 0x1aff],
  [0x1dc0, 0x1dff],
  [0x200b, 0x200f],
  [0x20d0, 0x20ff],
  [0xfe00, 0xfe0f],
  [0xfe20, 0xfe2f],
  [0xe0100, 0xe01ef],
]
const inRanges = (cp: number, r: readonly (readonly [number, number])[]) => r.some(([a, b]) => cp >= a && cp <= b)
const charWidth = (cp: number) => (inRanges(cp, ZERO) ? 0 : inRanges(cp, WIDE) ? 2 : 1)

/** Width in cells: CJK, fullwidth and emoji count 2, combining marks and joiners 0, the rest 1. */
export const textWidth = (s: string): number => {
  let w = 0
  for (const ch of s) w += charWidth(ch.codePointAt(0) as number)

  return w
}

/** Cuts to at most `n` cells with an ellipsis, never inside a surrogate pair. */
export function ell(s: string, n: number): string {
  if (textWidth(s) <= n) return s
  const room = Math.max(1, n - 1)
  let out = ''
  let w = 0
  for (const ch of s) {
    const cw = charWidth(ch.codePointAt(0) as number)
    if (cw > 0 && w + cw > room && out !== '') break
    out += ch
    w += cw
  }

  return `${out.trimEnd()}…`
}

export const padEndW = (s: string, w: number) => s + ' '.repeat(Math.max(0, w - textWidth(s)))
export const padStartW = (s: string, w: number) => ' '.repeat(Math.max(0, w - textWidth(s))) + s
