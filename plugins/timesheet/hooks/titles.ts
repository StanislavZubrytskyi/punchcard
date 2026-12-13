import type { Config } from './config'
import { t } from './i18n'
import type { SessionFile } from './model'

// Professional task titles. A session with no workflow task falls back to its
// first prompt, which is chat. Haiku rewrites it once into a work-item title, in
// the UI language; titles live in <data>/data/titles.json keyed by session, so
// no session file of another live session is ever written from here. Off in
// the settings (rewriteTitles): no model call, and the raw first line stays.
// A failed rewrite is stored as '' (keep the raw line): each session is tried once.

const titlesPath = (root: string) => `${root}/data/titles.json`

export async function readTitles($: any, root: string): Promise<Record<string, string>> {
  try {
    if (!(await $.fs.exists(titlesPath(root)))) return {}
    const j = JSON.parse(String(await $.fs.read(titlesPath(root))))
    return j !== null && typeof j === 'object' ? (j as Record<string, string>) : {}
  } catch {
    return {}
  }
}

async function saveTitles($: any, root: string, add: Record<string, string>): Promise<void> {
  const cur = await readTitles($, root)
  await $.fs.write(titlesPath(root), JSON.stringify({ ...cur, ...add }))
}

/** One model call may take this long; /hours runs its calls side by side, so it waits about this long at most. */
const MODEL_MS = 3000
const MAX_TITLE = 80

/**
 * A polished title; '' when the rewrite failed or came back unusable (stored as
 * "keep the raw first line", so a session is tried once); undefined when the call
 * ran out of time (tried again later).
 */
async function polishTitle($: any, cfg: Config, raw: string): Promise<string | undefined> {
  try {
    if (!cfg.rewriteTitles) return undefined
    const prompt = t(cfg.lang, 'titlePrompt') + Array.from(raw).slice(0, 600).join('')
    const r = await $.model.complete({ model: 'haiku', prompt, timeoutMs: MODEL_MS })
    if (r?.isAnswered === false && r.reason === 'aborted') return undefined
    const s = String(r?.text ?? '')
      .split('\n')[0]!
      .trim()
      .replace(/[.。]+$/, '')
      .replace(/^["«„“「『]+|["»“”」』]+$/g, '')
      .replace(/[.。]+$/, '')
      .trim()
    const n = Array.from(s).length

    return n > 0 && n <= MAX_TITLE ? s : ''
  } catch {
    return ''
  }
}

/** Rewrites one session's first prompt in the background (prompt.submit). */
export function polishInBackground($: any, cfg: Config, sessionId: string, raw: string): void {
  if (!cfg.rewriteTitles) return
  void polishTitle($, cfg, raw)
    .then(p => (p !== undefined ? saveTitles($, cfg.dataDir, { [sessionId]: p }) : undefined))
    .catch(() => {})
}

/** Gives every session with a raw title a polished one (at most 20 per call, side by side, about 3 s at most). */
export async function polishMissing($: any, cfg: Config, all: SessionFile[]): Promise<void> {
  if (!cfg.rewriteTitles) return
  const known = await readTitles($, cfg.dataDir)
  const todo = all.filter(f => f.title !== undefined && f.title !== '' && known[f.sessionId] === undefined).slice(0, 20)
  if (todo.length === 0) return
  const got = await Promise.all(todo.map(async f => [f.sessionId, await polishTitle($, cfg, f.title as string)] as const))
  const add: Record<string, string> = {}
  for (const [id, s] of got) if (s !== undefined) add[id] = s
  if (Object.keys(add).length > 0) await saveTitles($, cfg.dataDir, add)
}
