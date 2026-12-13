import type { Register } from 'claude-code'

import { chatText } from './chat'
import { findAnswer, hoursCommand, remember } from './commands'
import { t } from './i18n'
import {
  config,
  newState,
  onAttach,
  onEnd,
  onProjectTool,
  onPrompt,
  onStart,
  onTurnComplete,
  onTurnStart,
  onWorkflowSet,
  PROJECT_TOOL,
  WF_TOOL,
} from './session'
import { chatCard } from './ui/chatcard'
import { renderPane } from './ui/pane'

// Wiring only: which event runs what. The work is in session.ts (time tracking),
// commands.ts (/hours), titles.ts, ui/* and the reports; texts in i18n/.

/** The stored /hours answers. The engine reads state references statically: 'punchcard' is PLUGIN (session.ts) written as a literal. */
const ANSWERS = { plugin: 'punchcard', key: 'answers' } as const

export const register: Register = (on, options) => {
  const st = newState(options)

  on('session.start', async ($, e, next) => {
    try {
      await onStart($, st)
    } catch {
      /* a failed start must not stop the session */
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'hours' }, async ($, e) => {
    const args = (e.args ?? '').trim()
    const answer = await hoursCommand($, st, args)
    const text = chatText((await config($, st)).lang, answer)
    await remember($, { args, text, answer })

    return { text }
  }).catch(($, e, next) => next(e))

  // Every /hours row, drawn as a card. The data comes from what
  // the command stored when it answered, never from a fresh compute: an old row keeps its own figures.
  // Terminal, mobile, and a row whose data is gone (/clear) keep the markdown text.
  on('ui.render', { plugin: '*', component: 'CommandOutput' }, async ($, e, next) => {
    if (e.props.command !== 'hours' || e.surface !== 'desktop') return next(e)
    const held = await $.state.get(ANSWERS)
    const answer = findAnswer(held.value ?? [], e.props.args ?? '', e.props.text ?? '')

    return answer === undefined ? next(e) : chatCard($, e, answer, (await config($, st)).lang)
  }).catch(($, e, next) => next(e))

  on('prompt.compose', async ($, e, next) => {
    const out = await next(e)
    const text = t((await config($, st)).lang, 'instructions', { tool: PROJECT_TOOL })

    return { sections: [...out.sections, { id: 'timesheet:instructions', text, scope: 'session' as const }] }
  }).catch(($, e, next) => next(e))

  on('prompt.submit', async ($, e, next) => {
    if (e.command === undefined && e.isMeta !== true) {
      try {
        await onPrompt($, st, e.text)
      } catch {
        /* never block the prompt */
      }
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      try {
        await onTurnStart($, st)
      } catch {
        /* ignore */
      }
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    try {
      await onTurnComplete($, st, e)
    } catch {
      /* ignore */
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.attach', async ($, e, next) => {
    try {
      await onAttach($, st)
    } catch {
      /* ignore */
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('session.end', async ($, e, next) => {
    try {
      await onEnd($, st)
    } catch {
      /* ignore */
    }

    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    const tool = String(e.tool)
    const input = e as unknown as Record<string, unknown>
    const str = (k: string) => (typeof input[k] === 'string' ? (input[k] as string).trim() : '')

    if (tool === PROJECT_TOOL) return onProjectTool($, st, str('project'), str('task'))
    // The workflow integration's tool is optional: when some setup has it, its task and stage tag the spans too.
    if (tool !== WF_TOOL) return next(e)

    const out = await next(e)
    if ('deny' in out && typeof out.deny === 'string') return out
    try {
      await onWorkflowSet($, st, str('task'), str('stage'), str('summary'))
    } catch {
      /* ignore */
    }

    return out
  }).catch(($, e, next) => next(e))

  // 'punchcard' is PANE (= PLUGIN, session.ts), written as a literal so the engine can list the matcher
  on('ui.render', { component: 'Pane', requestId: 'punchcard' }, async ($, e) => renderPane($, e, st))
}
