import { uk } from './uk'

export const LANGS = ['en', 'uk', 'ru', 'de', 'fr', 'es', 'pt-BR', 'pl', 'ja', 'zh-CN'] as const
export type Lang = (typeof LANGS)[number]

export type PluralCategory = 'zero' | 'one' | 'two' | 'few' | 'many' | 'other'
/** One string per Intl.PluralRules category the language uses; `other` always. */
export type Plural = { readonly other: string } & { readonly [C in Exclude<PluralCategory, 'other'>]?: string }

type Shape<T> = T extends string ? string : T extends readonly string[] ? readonly string[] : T extends { other: string } ? Plural : never

/**
 * Rules every dictionary follows: a non-breaking space (U+00A0) between a
 * number and its unit; `durHM` joins `{hours}` (durH) and `{minutes}` (durM)
 * with a plain space, even in Japanese and Chinese, because a narrow column
 * (the week chart) puts the two parts on two lines.
 *
 * The one type every dictionary is written against, taken from uk.ts. A
 * dictionary typed `Messages` that misses a key, or has one more, does not
 * compile (see parity.check.ts).
 */
export type Messages = { readonly [K in keyof typeof uk]: Shape<(typeof uk)[K]> }

// uk.ts itself must fit the shape (a plural without `other` would not).
const _uk: Messages = uk
void _uk
