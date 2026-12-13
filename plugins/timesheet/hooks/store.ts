import type { SessionFile } from './model'

// The slice of `$` the store needs: files.
export type Io = {
  fs: {
    read: (path: string) => Promise<unknown>
    write: (path: string, data: string) => Promise<unknown>
    rename: (from: string, to: string) => Promise<void>
    list: (path?: string) => Promise<readonly { name: string; kind: string; size: number; mtimeMs: number }[]>
    exists: (path: string) => Promise<boolean>
    remove: (path: string) => Promise<unknown>
  }
}

export const sessionsDir = (root: string) => `${root}/data/sessions`
export const sessionPath = (root: string, id: string) => `${sessionsDir(root)}/${id.replace(/[^A-Za-z0-9._-]/g, '_')}.json`

/** A session file, or undefined; `noProject` stands in for a missing project (the dictionary's text). */
export function parseSession(text: string, noProject = ''): SessionFile | undefined {
  try {
    const j = JSON.parse(text) as Partial<SessionFile> | null
    if (j === null || typeof j !== 'object' || j.v !== 1 || typeof j.sessionId !== 'string' || !Array.isArray(j.spans)) return undefined

    return {
      v: 1,
      sessionId: j.sessionId,
      cwd: typeof j.cwd === 'string' ? j.cwd : '',
      ...(typeof j.title === 'string' ? { title: j.title } : {}),
      project: typeof j.project === 'string' && j.project !== '' ? j.project : noProject,
      projectSource: j.projectSource === 'user' || j.projectSource === 'claude' ? j.projectSource : 'folder',
      spans: j.spans.filter(s => s !== null && typeof s.start === 'number' && typeof s.end === 'number'),
      open: j.open !== null && j.open !== undefined && typeof j.open.start === 'number' ? j.open : null,
      ...(typeof j.drawn === 'boolean' ? { drawn: j.drawn } : {}),
      ...(j.tag !== undefined ? { tag: j.tag } : {}),
    }
  } catch {
    return undefined
  }
}

export async function readSession($: Io, root: string, id: string, noProject = ''): Promise<SessionFile | undefined> {
  const path = sessionPath(root, id)
  if (!(await $.fs.exists(path))) return undefined
  const text = await $.fs.read(path)

  return typeof text === 'string' ? parseSession(text, noProject) : undefined
}

/** Atomic: the whole file goes to .tmp first, then replaces the real one (direct write only if rename fails). */
export async function writeSession($: Io, root: string, file: SessionFile): Promise<void> {
  const path = sessionPath(root, file.sessionId)
  const tmp = `${path}.tmp`
  const text = JSON.stringify(file)
  await $.fs.write(tmp, text)
  try {
    await $.fs.rename(tmp, path)
  } catch {
    // A rename that cannot happen (busy file, another device) must not lose a beat.
    await $.fs.write(path, text)
    try {
      await $.fs.remove(tmp)
    } catch {
      /* a stray .tmp is harmless: only .json files are read */
    }
  }
}

export type SessionCache = Map<string, { mtimeMs: number; size: number; file: SessionFile | undefined }>

/** Every session on disk, re-reading only files that changed since the last call. */
export async function listSessions($: Io, root: string, cache: SessionCache, noProject = ''): Promise<SessionFile[]> {
  const dir = sessionsDir(root)
  let entries: Awaited<ReturnType<Io['fs']['list']>> = []
  try {
    entries = await $.fs.list(dir)
  } catch {
    return []
  }
  const out: SessionFile[] = []
  const seen = new Set<string>()
  for (const e of entries) {
    if (e.kind !== 'file' || !e.name.endsWith('.json')) continue
    seen.add(e.name)
    const hit = cache.get(e.name)
    let file: SessionFile | undefined
    if (hit !== undefined && hit.mtimeMs === e.mtimeMs && hit.size === e.size) file = hit.file
    else {
      try {
        const text = await $.fs.read(`${dir}/${e.name}`)
        file = typeof text === 'string' ? parseSession(text, noProject) : undefined
      } catch {
        file = undefined
      }
      cache.set(e.name, { mtimeMs: e.mtimeMs, size: e.size, file })
    }
    if (file !== undefined) out.push(file)
  }
  for (const k of [...cache.keys()]) if (!seen.has(k)) cache.delete(k)

  return out
}
