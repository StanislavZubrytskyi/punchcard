/** One project line of an answer: already without projects under one minute, sorted by time. */
export type ChatRow = { project: string; ms: number }

/** Project lines of one range and the numbers the parallel-work note needs. */
export type ChatBlock = {
  rows: ChatRow[]
  /** Real (wall-clock) work time of the range. */
  realMs: number
  /** True when the projects add up to more than the real time. */
  isParallel: boolean
}

/**
 * What one `/hours` answer says, as data. The markdown text and the desktop card
 * are both drawn from it, so they cannot disagree.
 */
export type ChatAnswer =
  | { kind: 'today'; todayMs: number; claudeMs: number; weekMs: number; today: ChatBlock; week?: ChatBlock }
  | {
      kind: 'period'
      title: string
      totalMs: number
      claudeMs: number
      days: number
      /** Billable time in ms under the rounding rule of the moment it answered (1.0 and later). */
      billMs?: number
      /** Billable quarters of an hour: answers stored before 1.0 only. */
      billQuarters?: number
      block: ChatBlock
    }
  | { kind: 'done'; title: string; sub: string }
  | { kind: 'error'; title: string; sub: string }

/** An answer and the text it was printed as: the row is found again by both. */
export type ChatEntry = { args: string; text: string; answer: ChatAnswer }

declare module 'claude-code' {
  interface PluginState {
    'zubrytskyi-timesheet': {
      /** The last answers of /hours, newest last: what the desktop card of a row is drawn from. */
      answers: ChatEntry[]
    }
  }
}
