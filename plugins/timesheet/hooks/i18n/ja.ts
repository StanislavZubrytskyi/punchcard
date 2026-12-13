// Japanese: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
// durHM keeps a plain space between hours and minutes (the week chart splits there).
import type { Messages } from './types'

export const ja: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0分',
  durH: '{h}\u00a0時間',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0時間',

  // ---- dates
  monthsNom: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  monthsGen: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  weekdaysShort: ['月', '火', '水', '木', '金', '土', '日'],
  dayMonth: '{month}{d}日',
  rangeOneDay: '{y}年{month}{d}日',
  rangeOneMonth: '{y}年{month}{d1}日〜{d2}日',
  rangeCross: '{y1}年{m1}{d1}日 〜 {y2}年{m2}{d2}日',
  monthTitle: '{y}年{month}',
  weekTitle: '{date}の週',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['月', '今月'],
  periodWeek: ['週', '今週'],

  // ---- file names (no extension)
  fileOverview: '概要-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: '週-{date}',

  // ---- placeholders inside computed data
  noTask: '(タスクなし)',
  noProject: 'プロジェクトなし',
  sessionFallback: 'セッション',

  // ---- status line
  status: '⏱ 今日 {today}',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# 時間記録(timesheet)\n会話からこの作業がどのクライアントやプロジェクトのものか明らかで、フォルダ名がそれと一致しない場合は、プロジェクト名を指定して {tool} を呼び出してください。ユーザーが /hours project で自分でプロジェクトを設定した場合、このツールは何も変更しないため、再度呼び出す必要はありません。\n新しいタスクが始まったら、task フィールドを指定して {tool} を呼び出してください。クライアント向けレポートに載せる、短くプロフェッショナルなタスク名です(3〜7語程度、タイムシートの1行のように)。',
  toolDescription: '会話から現在のセッションがセッションのフォルダとは別のプロジェクト(クライアント)だと明らかな場合に、時間記録用のプロジェクトを設定します。また、レポート用に現在のタスク名を設定します。',
  toolProjectParam: 'プロジェクトまたはクライアントの名前',
  toolTaskParam: '現在のタスクの短くプロフェッショナルな名前(3〜7語程度)',
  toolNeedsName: 'timesheet_project: プロジェクト名またはタスク名が必要です。',
  toolTaskSet: 'タスク: {task}。',
  toolUserSet: 'プロジェクトはユーザーが設定済みです(/hours project): 「{project}」。変更していません。',
  toolSet: 'セッションのプロジェクト: {project}。',
  commandDescription: '時間記録: 今日、週、レポート、CSV',
  commandHint: '[月|週|YYYY-MM|report|export|project]',
  titlePrompt:
    'ユーザーのリクエストを、クライアント向けレポートに載せる作業タスクの短くプロフェッショナルな名称に言い換えてください。\nルール: 日本語で、タイムシートの1行のように簡潔に(名詞止め。例: 〜の修正、〜の開発、〜の設定、〜の分析)。呼びかけ、スラング、罵倒、質問、感嘆は使わず、かぎ括弧や句点も付けないこと。名称のみを返してください。\n\nリクエスト: ',

  // ---- /hours confirmations and errors
  paneTitle: '時間',
  projectShow: 'セッションのプロジェクト: 「{project}」',
  sourceUser: '手動で設定',
  sourceClaude: 'Claudeが判定',
  sourceFolder: 'フォルダから判定',
  projectSet: 'このセッションは「{project}」として集計されます',
  projectSetSub: 'このセッションで記録済みの時間を含みます',
  openFailed: '自動で開けませんでした',
  openedInBrowser: 'ブラウザで開きました',
  overviewOpened: '{period}の概要をブラウザで開きました',
  overviewSaved: '{period}の概要を保存しました',
  noTimeFor: '{period}に「{project}」の時間はありません',
  noTimeYet: 'この期間の時間はまだありません',
  available: '登録済み: {names}',
  clientDone: 'クライアント「{project}」のレポート · {period} · {billed}',
  csvDone: '{period}のCSV · {records} · {time}',
  records: { other: '{n}件' },
  notUnderstood: '「{words}」を理解できません',
  usage: '/hours [月|週|YYYY-MM] · /hours project [名前] · /hours report [プロジェクト] [期間] · /hours export [期間]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { other: '稼働{n}日' },
  todayBig: '今日 {time}',
  todaySub: 'Claude {claude} · 今週 {week}',
  todaySubText: 'Claude {claude} · 今週 {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'プロジェクトが並行して進んだため、プロジェクト合計は{sum}ですが、実際の時間は{real}です。',
  parallelText: 'プロジェクトは並行して進みました。合計 {sum}、実時間 {real}。',
  emptyToday: '今日はまだ何も記録されていません。',
  emptyPeriod: 'この期間の時間はまだありません。',
  weekByProjectsText: '今週のプロジェクト別:',
  billedText: '請求対象(時間): {hours}',
  breakdownText: '日別・タスク別の詳細: `/hours report`',
  labelTodayProjects: '今日のプロジェクト別',
  labelWeekProjects: '今週のプロジェクト別',
  labelProjects: 'プロジェクト',
  billedLabel: '請求対象: {hours}\u00a0時間',
  breakdown: '日別・タスク別の詳細:',
  altDone: '完了',
  altError: 'エラー',

  // ---- the widget card
  firstTitle: 'まだ何も記録されていません',
  firstLine1: '最初のメッセージを送ると',
  firstLine2: '時間の記録が始まります',
  firstAlt: 'まだ何も記録されていません。最初のメッセージを送ると時間の記録が始まります。',
  todayPause: '今日 · 休止中',
  todayPauseSince: '今日 · {time}から休止中',
  todayActive: '今日 · 作業時間',
  cardClaude: 'Claudeの作業 {time}',
  cardNow: '今',
  cardPause: '休止',
  cardAltPause: '今日 {today}、休止中。今週: {week}。',
  cardAltActive: '今日 {today}、セッション進行中。今週: {week}。',
  thisWeek: '今週',

  // ---- the pane: terminal and desktop
  termFirst: 'まだ何も記録されていません。最初のメッセージで時間の記録が始まります。',
  pause: '休止',
  pauseSince: '{time}から休止',
  sessionRunning: 'セッション進行中',
  paneFirstSub: '最初のメッセージを送ると時間の記録が始まります',
  altRunning: 'セッション進行中',
  altPause: '休止',
  currentSession: '現在のセッション',
  lastSession: '前回のセッション',
  weekProjects: '今週のプロジェクト',
  recentTasks: '最近のタスク',
  reports: 'レポート:',
  weekChartAlt: '日別の週間時間: {days}。合計 {total}。',

  // ---- client report
  clientTitle: '{project}: レポート {label}',
  workReport: '作業レポート',
  totalForPeriod: '期間の請求対象',
  tasks: { other: '{n}タスク' },
  inWork: '期間中に作業',
  withActivity: '稼働あり',
  noActivity: '稼働なし',
  nowInWork: '現在作業中',
  lastTask: '最後のタスク',
  thDate: '日付',
  thDone: '作業内容',
  thTime: '時間',
  total: '合計',
  roundingLine: '1日あたり{step}分単位の丸め: +{duration}',
  fineTaskDay: '1日あたりのタスクごとの時間は{step}分単位で切り上げています。',
  fineProjectDay: '1日あたりのプロジェクトごとの時間は{step}分単位で切り上げています。',
  fineNone: '時間は丸めていません。',
  fineBreaks: 'Claude Codeのセッションでの作業を含み、15分未満の短い確認の中断も含みます。',

  // ---- overview report
  overviewTitle: '時間記録: {label}の概要',
  overviewHead: '時間記録: 概要',
  parallelOverview: '並行作業: プロジェクトの合計が全体の時間を上回っています',
  tileWork: '作業時間',
  tileClaude: 'Claudeの作業',
  tilePauses: '加算された休止',
  projects: { other: 'プロジェクト' },
  headProjects: 'プロジェクト',
  headDays: '日別',
  headTasks: 'タスク',
  thProject: 'プロジェクト',
  thWork: '作業時間',
  thClaude: 'Claude',
  thPauses: '休止',
  thDay: '日',
  thTask: 'タスク',
  thBillable: '請求対象',

  // ---- one-time notices
  noticeDataDir: 'Punchcard: データフォルダ「{path}」は使用されません(フルパスまたは ~/… が必要です)。データは {fallback} に保存されます。',
  noticeOldData: 'Punchcard: これまでのデータは {old} に残り、新しいデータは {current} に保存されます。',
  noticeWriteFailed: 'Punchcard: データフォルダ {path} に書き込めませんでした。時間は保存されていません。フォルダが存在し、書き込み可能か確認してください。',

  // ---- CSV
  csvHeader: ['日付', 'プロジェクト', 'タスク', '段階', '種別', '開始', '終了', '分', 'セッション'],
}
