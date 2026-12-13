import type { Config } from './config'
import { fmt, t, type Lang, type StrKey } from './i18n'
import { MIN, billable, isShown, taskDayMs, type Computed, type Period, type Rule, type TaskDay } from './model'

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const lastDayMs = (p: Period, now: number) => Math.min(p.range.to - 1, now)

function describe(t: TaskDay): string {
  if (t.summaries.length > 0) return t.summaries.join('; ')
  if (t.stages.length > 0) return t.stages.join(', ')

  return t.titles.join('; ')
}

const PAPER_CSS = `
  * { box-sizing: border-box; }
  html { color-scheme: light; }
  body { margin: 0; background: #eceeea; padding: 28px 16px; }
  .paper { background: #fbfbf9; color: #1b1d1b; border-radius: 6px; max-width: 760px; margin: 0 auto; padding: 48px 52px;
    font: 13.5px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; flex-wrap: wrap; }
  .brand { font-weight: 800; letter-spacing: 1.5px; font-size: 13px; }
  .brand small { display: block; font-weight: 400; letter-spacing: 0; color: #5d625e; font-size: 12px; margin-top: 2px; }
  h2 { font-size: 24px; margin: 28px 0 2px; letter-spacing: -.3px; }
  .per { color: #5d625e; }
  .total { text-align: right; }
  .total b { display: block; font-size: 34px; letter-spacing: -.5px; font-variant-numeric: tabular-nums; }
  .total span { color: #5d625e; font-size: 12px; }
  .sum { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 28px 0; }
  .sum div { border: 1px solid #e3e5e1; border-radius: 10px; padding: 12px 14px; }
  .sum b { display: block; font-size: 15px; } .sum span { color: #5d625e; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
  th { text-align: left; font-size: 11.5px; letter-spacing: .4px; color: #5d625e; font-weight: 600; padding: 8px 6px; border-bottom: 1px solid #d9dcd7; }
  td { padding: 9px 6px; border-bottom: 1px solid #eceeea; vertical-align: top; }
  td.h, th.h { text-align: right; width: 110px; white-space: nowrap; }
  td.d { width: 1%; white-space: nowrap; padding-right: 18px; color: #5d625e; }
  tr.task td { padding-top: 18px; font-weight: 700; border-bottom: 1px solid #d9dcd7; }
  tr.task td.h { color: #1d7a45; }
  tfoot td { font-weight: 700; border-bottom: 0; border-top: 2px solid #1b1d1b; padding-top: 12px; }
  td.rnd { text-align: right; color: #5d625e; }
  .fine { color: #6b706c; font-size: 12px; margin-top: 22px; }
  .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #2fbf68; margin-right: 6px; vertical-align: 1px; }
  @media (max-width: 640px) { .paper { padding: 28px 20px; } .sum { grid-template-columns: 1fr; } }
  @media print { body { background: #fff; padding: 0; } .paper { box-shadow: none; max-width: none; padding: 0; } }
`

/** The client report's fine print: how its figures were rounded, then what was counted. */
function finePrint(lang: Lang, rule: Rule): string {
  const how =
    rule.stepMin === 0 ? t(lang, 'fineNone') : t(lang, rule.per === 'task-day' ? 'fineTaskDay' : 'fineProjectDay', { step: rule.stepMin })

  return `${how} ${t(lang, 'fineBreaks')}`
}

/** Whole minutes as shown: every figure of the report is added up from these, so the columns add up. */
const mins = (ms: number) => Math.round(ms / MIN)

/**
 * The light client report: tasks, then days; task-days under a minute are left out.
 * Per task-day the rows are rounded and add up to the total. Per project-day (or
 * with no rounding) the rows are exact, and a rounding line above the total makes
 * rows + rounding = total. The total is billable(), in decimal hours.
 */
export function clientReport(c: Computed, project: string, period: Period, now: number, cfg: Pick<Config, 'lang' | 'brand' | 'rounding'>): string {
  const { lang, rounding: rule } = cfg
  const durM = (m: number) => fmt.duration(lang, m * MIN)
  const rows = c.taskDays.filter(r => r.project === project && isShown(r.workMs))
  const tasks: { name: string; days: TaskDay[]; m: number }[] = []
  for (const r of rows) {
    let g = tasks[tasks.length - 1]
    if (g === undefined || g.name !== r.task) {
      g = { name: r.task, days: [], m: 0 }
      tasks.push(g)
    }
    g.days.push(r)
    g.m += mins(taskDayMs(r, rule))
  }
  const billMs = billable(c, project, rule)
  const total = fmt.hours(lang, billMs)
  const roundingM = mins(billMs) - tasks.reduce((a, g) => a + g.m, 0)
  const roundingRow =
    rule.per === 'project-day' && rule.stepMin > 0 && roundingM > 0
      ? `<tr><td colspan="3" class="rnd">${esc(t(lang, 'roundingLine', { step: rule.stepMin, duration: durM(roundingM) }))}</td></tr>`
      : ''
  const activeDays = new Set(rows.map(r => r.day)).size
  const live = c.live.find(l => l.project === project)
  const lastTask = [...rows].sort((a, b) => (a.day < b.day ? 1 : -1))[0]?.task
  const now3 =
    live !== undefined ? { name: live.task, text: t(lang, 'nowInWork') } : lastTask !== undefined ? { name: lastTask, text: t(lang, 'lastTask') } : undefined

  const body =
    tasks
      .map(
        g =>
          `<tr class="task"><td colspan="2">${esc(g.name)}</td><td class="h">${durM(g.m)}</td></tr>` +
          g.days
            .map(d => `<tr><td class="d">${esc(fmt.dayLabel(lang, d.day))}</td><td>${esc(describe(d))}</td><td class="h">${durM(mins(taskDayMs(d, rule)))}</td></tr>`)
            .join(''),
      )
      .join('') + roundingRow

  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t(lang, 'clientTitle', { project, label: period.label }))}</title><style>${PAPER_CSS}</style></head>
<body><div class="paper">
<div class="top"><div class="brand">${esc(cfg.brand)}<small>${esc(t(lang, 'workReport'))}</small></div>
<div class="total"><b>${esc(total)}</b><span>${esc(t(lang, 'totalForPeriod'))}</span></div></div>
<h2>${esc(project)}</h2>
<div class="per">${esc(fmt.periodLabel(lang, period.range.from, lastDayMs(period, now)))}</div>
<div class="sum">
<div><b>${esc(t(lang, 'tasks', { n: tasks.length }))}</b><span>${esc(t(lang, 'inWork'))}</span></div>
<div><b>${esc(t(lang, 'workDays', { n: activeDays }))}</b><span>${esc(t(lang, 'withActivity'))}</span></div>
<div>${now3 === undefined ? `<b>—</b><span>${esc(t(lang, 'noActivity'))}</span>` : `<b>${live !== undefined ? '<span class="dot"></span>' : ''}${esc(now3.name)}</b><span>${esc(now3.text)}</span>`}</div>
</div>
<table><thead><tr><th>${esc(t(lang, 'thDate'))}</th><th>${esc(t(lang, 'thDone'))}</th><th class="h">${esc(t(lang, 'thTime'))}</th></tr></thead>
<tbody>${body}</tbody>
<tfoot><tr><td colspan="2">${esc(t(lang, 'total'))}</td><td class="h">${esc(total)}</td></tr></tfoot></table>
<p class="fine">${esc(finePrint(lang, rule))}</p>
</div></body></html>
`
}

const DARK_CSS = `
  * { box-sizing: border-box; }
  html { color-scheme: dark; }
  :root { --bg:#070807; --card:#121412; --line:#ffffff14; --t1:#f2f5f2; --t2:#a9b0aa; --t3:#7d847e; --g:#3ee07a; }
  body { margin: 0; background: var(--bg); color: var(--t1); font: 14px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif; }
  main { max-width: 980px; margin: 0 auto; padding: 32px 16px 80px; }
  h1 { font-size: 22px; margin: 0 0 4px; } h2 { font-size: 15px; margin: 32px 0 8px; color: var(--g); }
  .lead { color: var(--t2); margin: 0 0 20px; }
  .tiles { display: flex; gap: 12px; flex-wrap: wrap; margin: 16px 0 8px; }
  .tile { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 12px 16px; min-width: 170px; }
  .tile b { display: block; font-size: 24px; letter-spacing: -.3px; font-variant-numeric: tabular-nums; }
  .tile span { color: var(--t3); font-size: 12px; }
  table { width: 100%; border-collapse: collapse; background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; font-variant-numeric: tabular-nums; }
  th, td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { color: var(--t3); font-size: 12px; font-weight: 600; }
  td.n, th.n { text-align: right; white-space: nowrap; }
  td.dim { color: var(--t3); }
  td.nw { white-space: nowrap; }
`

/** The dark overview for yourself: projects (with billable hours), days and tasks in exact minutes; under a minute hidden. */
export function overviewReport(c: Computed, period: Period, now: number, cfg: Pick<Config, 'lang' | 'rounding'>): string {
  const { lang, rounding: rule } = cfg
  const d15 = (ms: number) => fmt.duration(lang, ms)
  const tx = (k: StrKey) => esc(t(lang, k))
  const shownProjects = c.projects.filter(p => isShown(p.workMs)).length
  const projectRows = c.projects
    .filter(p => isShown(p.workMs))
    .map(
      p =>
        `<tr><td>${esc(p.project)}</td><td class="n">${d15(p.workMs)}</td><td class="n">${d15(p.claudeMs)}</td><td class="n dim">${d15(p.pauseMs)}</td><td class="n">${esc(fmt.hours(lang, billable(c, p.project, rule)))}</td></tr>`,
    )
    .join('')
  const dayRows = c.days.map(d => `<tr><td class="nw">${esc(fmt.dayLabel(lang, d.day))}</td><td class="n">${d15(d.workMs)}</td><td class="n">${d15(d.claudeMs)}</td></tr>`).join('')
  const taskRows = c.taskDays
    .filter(r => isShown(r.workMs))
    .map(
      r =>
        `<tr><td>${esc(r.project)}</td><td>${esc(r.task)}</td><td class="dim nw">${esc(fmt.dayLabel(lang, r.day))}</td><td class="n">${d15(r.workMs)}</td><td class="n">${d15(r.claudeMs)}</td></tr>`,
    )
    .join('')

  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t(lang, 'overviewTitle', { label: period.label }))}</title><style>${DARK_CSS}</style></head>
<body><main>
<h1>${tx('overviewHead')}</h1>
<p class="lead">${esc(period.title)} · ${esc(fmt.periodLabel(lang, period.range.from, lastDayMs(period, now)))}</p>
${c.isParallel ? `<p class="lead">${tx('parallelOverview')}</p>` : ''}
<div class="tiles">
<div class="tile"><b>${d15(c.total.workMs)}</b><span>${tx('tileWork')}</span></div>
<div class="tile"><b>${d15(c.total.claudeMs)}</b><span>${tx('tileClaude')}</span></div>
<div class="tile"><b>${d15(c.total.pauseMs)}</b><span>${tx('tilePauses')}</span></div>
<div class="tile"><b>${shownProjects}</b><span>${esc(t(lang, 'projects', { n: shownProjects }))}</span></div>
</div>
<h2>${tx('headProjects')}</h2>
<table><thead><tr><th>${tx('thProject')}</th><th class="n">${tx('thWork')}</th><th class="n">${tx('thClaude')}</th><th class="n">${tx('thPauses')}</th><th class="n">${tx('thBillable')}</th></tr></thead><tbody>${projectRows}</tbody></table>
<h2>${tx('headDays')}</h2>
<table><thead><tr><th>${tx('thDay')}</th><th class="n">${tx('thWork')}</th><th class="n">${tx('thClaude')}</th></tr></thead><tbody>${dayRows}</tbody></table>
<h2>${tx('headTasks')}</h2>
<table><thead><tr><th>${tx('thProject')}</th><th>${tx('thTask')}</th><th>${tx('thDay')}</th><th class="n">${tx('thWork')}</th><th class="n">${tx('thClaude')}</th></tr></thead><tbody>${taskRows}</tbody></table>
</main></body></html>
`
}
