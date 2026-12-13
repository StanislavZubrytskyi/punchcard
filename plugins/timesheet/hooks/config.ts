import type { PluginOptions } from 'claude-code'

import { isLang, type Lang } from './i18n'
import type { Rule } from './model'

// The mod's settings: plugin.json `userConfig`, as register(on, options) gets
// them, turned into one Config. Missing or unknown values take the defaults.

export type Config = {
  lang: Lang
  brand: string
  dataDir: string
  rounding: Rule
  rewriteTitles: boolean
  /** The configured data folder when it was refused (relative, ~user, $VAR): the default is used instead. */
  dataDirRefused?: string
}

/** The userConfig defaults (also in plugin.json; kept here for a load without them). */
export const DEFAULTS = {
  language: 'auto',
  brand: '',
  dataDir: '~/Documents/Timesheet',
  roundingStep: '15',
  roundingPer: 'project-day',
  rewriteTitles: true,
} as const

type Env = { get: (name: string) => Promise<string | undefined> }
type Proc = { run: (argv: string[]) => Promise<unknown> }
/** The slice of `$` config needs: the environment and, for macOS, one process. */
export type ConfigIo = { env: Env; process: Proc }

/** The language of a locale string (`uk_UA.UTF-8`, `zh-Hans_CN`, `pt_BR`); undefined for C/POSIX/empty. */
export function langFromLocale(locale: string | undefined): Lang | undefined {
  const s = (locale ?? '').trim().replace(/^"|"$/g, '')
  const low = s.toLowerCase()
  if (low === '' || low === 'c' || low === 'posix' || low.startsWith('c.')) return undefined
  const prefix = (low.split(/[_.@-]/)[0] ?? '')
  // Simplified Chinese only: Traditional (Hant, Taiwan, Hong Kong, Macau) falls back to English.
  if (prefix === 'zh') return /hant|[_-](tw|hk|mo)\b/.test(low) ? 'en' : 'zh-CN'
  if (prefix === 'pt') return 'pt-BR'

  return isLang(prefix) ? prefix : 'en'
}

/** The first entry of `defaults read -g AppleLanguages`: `(\n    "uk-UA",\n    "en-US"\n)`. */
export const firstAppleLanguage = (out: string | undefined): string | undefined => /"([^"]+)"|^\s*\(?\s*([A-Za-z][\w-]*)/m.exec(out ?? '')?.slice(1).find(x => x !== undefined)

/** LC_ALL → LC_MESSAGES → LANG → macOS AppleLanguages (first) → AppleLocale → 'en'. */
export async function detectLang($: ConfigIo): Promise<Lang> {
  // The engine lists the variables a module reads: each name is a literal.
  const reads = [() => $.env.get('LC_ALL'), () => $.env.get('LC_MESSAGES'), () => $.env.get('LANG')]
  for (const read of reads) {
    let v: string | undefined
    try {
      v = await read()
    } catch {
      v = undefined
    }
    const lang = langFromLocale(v)
    if (lang !== undefined) return lang
  }
  try {
    const r = (await $.process.run(['defaults', 'read', '-g', 'AppleLanguages'])) as { exitCode?: number; stdout?: string } | undefined
    const lang = r !== undefined && r.exitCode === 0 ? langFromLocale(firstAppleLanguage(r.stdout)) : undefined
    if (lang !== undefined) return lang
  } catch {
    /* not macOS, or no process */
  }
  try {
    const r = (await $.process.run(['defaults', 'read', '-g', 'AppleLocale'])) as { exitCode?: number; stdout?: string } | undefined
    if (r !== undefined && r.exitCode === 0) return langFromLocale(r.stdout) ?? 'en'
  } catch {
    /* not macOS, or no process: English */
  }

  return 'en'
}

const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d)

/** A path with the home folder shown as ~, whatever the home is. */
export const tilde = (p: string, home: string | undefined) =>
  home !== undefined && home !== '' && (p === home || p.startsWith(`${home}/`) || p.startsWith(`${home}\\`)) ? `~${p.slice(home.length)}` : p

/** A data folder the mod takes: absolute (/x, C:\x, \\server\x) or ~ / ~/x; never relative, ~user or $VAR / %VAR%. */
export const isUsableDir = (p: string) =>
  !/[$%]/.test(p) && (p === '~' || p.startsWith('~/') || p.startsWith('/') || /^[A-Za-z]:[\\/]/.test(p) || p.startsWith('\\\\'))

/** `~` and `~/x` from HOME; trailing slashes off. */
export async function expandHome($: ConfigIo, path: string): Promise<string> {
  let p = path.trim() === '' ? DEFAULTS.dataDir : path.trim()
  if (p === '~' || p.startsWith('~/')) {
    const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
    if (home === undefined || home === '') throw new Error('timesheet: no home directory in the environment')
    p = home.replace(/\/+$/, '') + p.slice(1)
  }

  return p.length > 1 ? p.replace(/\/+$/, '') : p
}

export async function resolveConfig(options: PluginOptions, $: ConfigIo): Promise<Config> {
  const language = str(options.language, DEFAULTS.language)
  const step = Number(str(options.roundingStep, DEFAULTS.roundingStep))
  const per = str(options.roundingPer, DEFAULTS.roundingPer)
  const dir = str(options.dataDir, DEFAULTS.dataDir).trim()
  const refused = dir !== '' && !isUsableDir(dir)

  return {
    lang: isLang(language) ? language : await detectLang($),
    brand: str(options.brand, DEFAULTS.brand).trim(),
    dataDir: await expandHome($, refused ? DEFAULTS.dataDir : dir),
    rounding: {
      stepMin: step === 0 || step === 5 || step === 30 ? step : 15,
      per: per === 'task-day' ? 'task-day' : 'project-day',
    },
    rewriteTitles: typeof options.rewriteTitles === 'boolean' ? options.rewriteTitles : DEFAULTS.rewriteTitles,
    ...(refused ? { dataDirRefused: dir } : {}),
  }
}
