// Simplified Chinese: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
// durHM keeps a plain space between hours and minutes (the week chart splits there).
import type { Messages } from './types'

export const zhCN: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0分钟',
  durH: '{h}\u00a0小时',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0小时',

  // ---- dates
  monthsNom: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  monthsGen: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  weekdaysShort: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  dayMonth: '{month}{d}日',
  rangeOneDay: '{y}年{month}{d}日',
  rangeOneMonth: '{y}年{month}{d1}日至{d2}日',
  rangeCross: '{y1}年{m1}{d1}日 至 {y2}年{m2}{d2}日',
  monthTitle: '{y}年{month}',
  weekTitle: '{date}起的一周',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['月', '本月'],
  periodWeek: ['周', '本周'],

  // ---- file names (no extension)
  fileOverview: '概览-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: '周-{date}',

  // ---- placeholders inside computed data
  noTask: '(无任务)',
  noProject: '无项目',
  sessionFallback: '会话',

  // ---- status line
  status: '⏱ 今天 {today}',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# 工时记录(timesheet)\n当对话已明确这项工作属于哪个客户或项目,而文件夹名称与之不符时,请调用 {tool} 并传入项目名称。如果用户已通过 /hours project 自行设置了项目,该工具不会做任何更改,无需再次调用。\n当新任务开始时,请调用 {tool} 并填写 task 字段:为客户报告起一个简短、专业的任务名称(3–7 个词,像工时表中的一行条目)。',
  toolDescription: '当对话已明确当前会话属于会话文件夹以外的项目(客户)时,为工时记录设置该项目;并为报告设置当前任务的名称。',
  toolProjectParam: '项目或客户名称',
  toolTaskParam: '当前任务的简短专业名称(3–7 个词)',
  toolNeedsName: 'timesheet_project:需要项目名称或任务名称。',
  toolTaskSet: '任务:{task}。',
  toolUserSet: '项目已由用户设置(/hours project):“{project}”。未更改。',
  toolSet: '会话项目:{project}。',
  commandDescription: '工时记录:今天、本周、报告、CSV',
  commandHint: '[月|周|YYYY-MM|report|export|project]',
  titlePrompt:
    '把用户的请求改写为适合放入客户报告的简短、专业的工作任务名称。\n规则:使用简体中文,3–7 个词,像工时表中的一行条目,以动名词短语开头(例如:修复……、开发……、配置……、分析……);不要称呼语、俚语、脏话、疑问句或感叹句;不要引号,结尾不加句号。只回复名称。\n\n请求:',

  // ---- /hours confirmations and errors
  paneTitle: '时间',
  projectShow: '会话项目:“{project}”',
  sourceUser: '手动设置',
  sourceClaude: '由 Claude 判定',
  sourceFolder: '按文件夹',
  projectSet: '本会话现在计入“{project}”',
  projectSetSub: '包括本会话中已记录的时间',
  openFailed: '无法自动打开',
  openedInBrowser: '已在浏览器中打开',
  overviewOpened: '{period}概览已在浏览器中打开',
  overviewSaved: '{period}概览已保存',
  noTimeFor: '{period}没有“{project}”的时间',
  noTimeYet: '此期间还没有时间',
  available: '已有:{names}',
  clientDone: '客户“{project}”的报告 · {period} · {billed}',
  csvDone: '{period}的 CSV · {records} · {time}',
  records: { other: '{n} 条记录' },
  notUnderstood: '无法理解“{words}”',
  usage: '/hours [月|周|YYYY-MM] · /hours project [名称] · /hours report [项目] [周期] · /hours export [周期]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { other: '{n} 个工作日' },
  todayBig: '今天 {time}',
  todaySub: 'Claude {claude} · 本周 {week}',
  todaySubText: 'Claude {claude} · 本周 {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: '各项目是并行进行的,因此项目合计 {sum},实际时间为 {real}。',
  parallelText: '各项目并行进行:合计 {sum},实际 {real}。',
  emptyToday: '今天还没有任何记录。',
  emptyPeriod: '此期间还没有时间。',
  weekByProjectsText: '本周按项目:',
  billedText: '计费(小时):{hours}',
  breakdownText: '按天和任务的完整明细:`/hours report`',
  labelTodayProjects: '今天按项目',
  labelWeekProjects: '本周按项目',
  labelProjects: '项目',
  billedLabel: '计费:{hours}\u00a0小时',
  breakdown: '按天和任务的完整明细:',
  altDone: '完成',
  altError: '错误',

  // ---- the widget card
  firstTitle: '还没有任何记录',
  firstLine1: '从你发出第一条',
  firstLine2: '消息起开始计时',
  firstAlt: '还没有任何记录。从你发出第一条消息起开始计时。',
  todayPause: '今天 · 暂停',
  todayPauseSince: '今天 · 自 {time} 起暂停',
  todayActive: '今天 · 工作时间',
  cardClaude: 'Claude 工作了 {time}',
  cardNow: '现在',
  cardPause: '暂停',
  cardAltPause: '今天 {today},已暂停。本周:{week}。',
  cardAltActive: '今天 {today},会话进行中。本周:{week}。',
  thisWeek: '本周',

  // ---- the pane: terminal and desktop
  termFirst: '还没有任何记录。从第一条消息起开始计时。',
  pause: '暂停',
  pauseSince: '自 {time} 起暂停',
  sessionRunning: '会话进行中',
  paneFirstSub: '从你发出第一条消息起开始计时',
  altRunning: '会话进行中',
  altPause: '暂停',
  currentSession: '当前会话',
  lastSession: '上一次会话',
  weekProjects: '本周项目',
  recentTasks: '最近任务',
  reports: '报告:',
  weekChartAlt: '本周按天:{days}。共计 {total}。',

  // ---- client report
  clientTitle: '{project}:报告 {label}',
  workReport: '工作报告',
  totalForPeriod: '本期计费',
  tasks: { other: '{n} 个任务' },
  inWork: '本期处理',
  withActivity: '有活动',
  noActivity: '无活动',
  nowInWork: '正在进行',
  lastTask: '最近任务',
  thDate: '日期',
  thDone: '完成的工作',
  thTime: '时间',
  total: '合计',
  roundingLine: '每天按 {step} 分钟取整:+{duration}',
  fineTaskDay: '每项任务每天的时间按 {step} 分钟向上取整。',
  fineProjectDay: '每个项目每天的时间按 {step} 分钟向上取整。',
  fineNone: '时间未取整。',
  fineBreaks: '包含在 Claude Code 会话中的工作,以及不超过 15 分钟的简短检查间隔。',

  // ---- overview report
  overviewTitle: '工时记录:{label}概览',
  overviewHead: '工时记录:概览',
  parallelOverview: '并行工作:各项目之和大于总时间',
  tileWork: '工作时间',
  tileClaude: 'Claude 工作',
  tilePauses: '计入的暂停',
  projects: { other: '项目' },
  headProjects: '项目',
  headDays: '按天',
  headTasks: '任务',
  thProject: '项目',
  thWork: '工作时间',
  thClaude: 'Claude',
  thPauses: '暂停',
  thDay: '日期',
  thTask: '任务',
  thBillable: '计费',

  // ---- one-time notices
  noticeDataDir: 'Punchcard:未采用数据文件夹“{path}”(需要完整路径或 ~/…),数据将写入 {fallback}。',
  noticeOldData: 'Punchcard:之前的数据保留在 {old},新数据将写入 {current}。',
  noticeWriteFailed: 'Punchcard:无法写入数据文件夹 {path}。时间未被保存;请检查该文件夹是否存在且可写。',

  // ---- CSV
  csvHeader: ['日期', '项目', '任务', '阶段', '类型', '开始', '结束', '分钟', '会话'],
}
