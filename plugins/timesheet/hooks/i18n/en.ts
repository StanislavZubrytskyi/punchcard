// English: the source dictionary,
// the rest translated from it. Between a number and its unit stands U+00A0.
import type { Messages } from './types'

export const en: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0min',
  durH: '{h}\u00a0h',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0h',

  // ---- dates
  monthsNom: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  monthsGen: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  dayMonth: '{month} {d}',
  rangeOneDay: '{month} {d}, {y}',
  rangeOneMonth: '{month} {d1}–{d2}, {y}',
  rangeCross: '{m1} {d1}, {y1} – {m2} {d2}, {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'week of {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['month'],
  periodWeek: ['week'],

  // ---- file names (no extension)
  fileOverview: 'overview-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'week-{date}',

  // ---- placeholders inside computed data
  noTask: '(no task)',
  noProject: 'no project',
  sessionFallback: 'session',

  // ---- status line
  status: '⏱ {today} today',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Time tracking (timesheet)\nWhen the conversation makes clear which client or project this work is for, and the folder name does not match it, call {tool} with the project name. If the user set the project themselves with /hours project, the tool changes nothing and you do not need to call it again.\nWhen a new task starts, call {tool} with the task field: a short professional task title for the client report (3–7 words, like a line item in a timesheet).',
  toolDescription:
    "Sets the session's project (client) for time tracking when the conversation makes clear it is not the session folder, and the name of the current task for the report.",
  toolProjectParam: 'Project or client name',
  toolTaskParam: 'Short professional title of the current task (3–7 words)',
  toolNeedsName: 'timesheet_project: a project name or a task is required.',
  toolTaskSet: 'Task: {task}.',
  toolUserSet: 'The project was set by the user (/hours project): “{project}”. Not changed.',
  toolSet: 'Session project: {project}.',
  commandDescription: 'Time tracking: today, week, reports, CSV',
  commandHint: '[month|week|YYYY-MM|report|export|project]',
  titlePrompt:
    "Rewrite the user's request as a short professional title of a work task for a client report.\nRules: 3–7 words, in English, like a line item in a timesheet, starting with a verb-based noun (Fixing…, Building…, Setting up…, Analysing…); no greetings, slang, swearing, questions or exclamations; no quotes and no full stop at the end. Reply with the title only.\n\nRequest: ",

  // ---- /hours confirmations and errors
  paneTitle: 'Time',
  projectShow: 'Session project: “{project}”',
  sourceUser: 'set manually',
  sourceClaude: 'chosen by Claude',
  sourceFolder: 'from the folder',
  projectSet: 'This session now counts toward “{project}”',
  projectSetSub: 'including the time already recorded in this session',
  openFailed: 'could not open automatically',
  openedInBrowser: 'opened in your browser',
  overviewOpened: '{period} overview opened in your browser',
  overviewSaved: '{period} overview saved',
  noTimeFor: 'No time on “{project}” in {period}',
  noTimeYet: 'no time in this period yet',
  available: 'Available: {names}',
  clientDone: 'Report for client “{project}” · {period} · {billed}',
  csvDone: 'CSV for {period} · {records} · {time}',
  records: { one: '{n} record', other: '{n} records' },
  notUnderstood: 'Not understood: “{words}”',
  usage: '/hours [month|week|YYYY-MM] · /hours project [name] · /hours report [project] [period] · /hours export [period]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} working day', other: '{n} working days' },
  todayBig: '{time} today',
  todaySub: 'Claude {claude} · week {week}',
  todaySubText: 'Claude {claude} · week {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Projects ran in parallel, so they add up to {sum} while the real time was {real}.',
  parallelText: 'Projects ran in parallel: {sum} in total, {real} real time.',
  emptyToday: 'Nothing counted today yet.',
  emptyPeriod: 'No time in this period yet.',
  weekByProjectsText: 'This week by project:',
  billedText: 'Billable, h: {hours}',
  breakdownText: 'Full breakdown by day and task: `/hours report`',
  labelTodayProjects: 'Today by project',
  labelWeekProjects: 'This week by project',
  labelProjects: 'Projects',
  billedLabel: 'billable: {hours}\u00a0h',
  breakdown: 'Full breakdown by day and task:',
  altDone: 'Done',
  altError: 'Error',

  // ---- the widget card
  firstTitle: 'Nothing counted yet',
  firstLine1: 'Time starts counting from your first',
  firstLine2: 'message',
  firstAlt: 'Nothing counted yet. Time starts counting from your first message.',
  todayPause: 'today · paused',
  todayPauseSince: 'today · paused since {time}',
  todayActive: 'today · working time',
  cardClaude: 'Claude worked {time}',
  cardNow: 'now',
  cardPause: 'paused',
  cardAltPause: 'Today {today}, paused. Week: {week}.',
  cardAltActive: 'Today {today}, session in progress. Week: {week}.',
  thisWeek: 'THIS WEEK',

  // ---- the pane: terminal and desktop
  termFirst: 'Nothing counted yet. Time starts counting from the first message.',
  pause: 'paused',
  pauseSince: 'paused since {time}',
  sessionRunning: 'session in progress',
  paneFirstSub: 'Time starts counting from your first message',
  altRunning: 'Session in progress',
  altPause: 'Paused',
  currentSession: 'CURRENT SESSION',
  lastSession: 'LAST SESSION',
  weekProjects: 'PROJECTS THIS WEEK',
  recentTasks: 'RECENT TASKS',
  reports: 'Reports:',
  weekChartAlt: 'Week by day: {days}. Total {total}.',

  // ---- client report
  clientTitle: '{project}: report {label}',
  workReport: 'Work report',
  totalForPeriod: 'billable for the period',
  tasks: { one: '{n} task', other: '{n} tasks' },
  inWork: 'worked on in the period',
  withActivity: 'with activity',
  noActivity: 'no activity',
  nowInWork: 'in progress now',
  lastTask: 'last task',
  thDate: 'Date',
  thDone: 'Work done',
  thTime: 'Time',
  total: 'Total',
  roundingLine: 'Rounding to {step} min per day: +{duration}',
  fineTaskDay: 'Time per task per day is rounded up to {step} minutes.',
  fineProjectDay: 'Time per project per day is rounded up to {step} minutes.',
  fineNone: 'Time is not rounded.',
  fineBreaks: 'Includes work in Claude Code sessions with short review breaks under 15 minutes.',

  // ---- overview report
  overviewTitle: 'Timesheet: {label} overview',
  overviewHead: 'Timesheet: overview',
  parallelOverview: 'parallel work: the sum of projects is greater than the total time',
  tileWork: 'working time',
  tileClaude: 'Claude worked',
  tilePauses: 'counted pauses',
  projects: { one: 'project', other: 'projects' },
  headProjects: 'Projects',
  headDays: 'Days',
  headTasks: 'Tasks',
  thProject: 'Project',
  thWork: 'Working time',
  thClaude: 'Claude',
  thPauses: 'Pauses',
  thDay: 'Day',
  thTask: 'Task',
  thBillable: 'Billable',

  // ---- one-time notices
  noticeDataDir: 'Timesheet: the data folder “{path}” was not used (a full path or ~/… is required); data is written to {fallback}.',
  noticeOldData: 'Timesheet: earlier data stays in {old}; new data is written to {current}.',
  noticeWriteFailed: 'Timesheet: could not write to the data folder {path}. Time is not being saved; check that the folder exists and is writable.',

  // ---- CSV
  csvHeader: ['date', 'project', 'task', 'stage', 'type', 'start', 'end', 'minutes', 'session'],
}
