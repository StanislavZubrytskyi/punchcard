// Ukrainian: the first dictionary of Punchcard. This dictionary is
// the shape every other language follows (`Messages` in ./types).
//
// Values: a string with `{name}` placeholders; a plural, one string per
// Intl.PluralRules category (`other` is required); or a list.
// Between a number and its unit stands a non-breaking space (U+00A0).

export const uk = {
  // ---- durations and numbers
  durM: '{m}\u00a0хв',
  durH: '{h}\u00a0год',
  /** {hours} is durH filled in, {minutes} durM: keep a plain space between them (the week chart splits there). */
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0год',

  // ---- dates
  monthsNom: ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'],
  monthsGen: ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'],
  weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'],
  dayMonth: '{d} {month}',
  rangeOneDay: '{d} {month} {y}',
  rangeOneMonth: '{d1}–{d2} {month} {y}',
  rangeCross: '{d1} {m1} {y1} – {d2} {m2} {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'тиждень з {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['місяць'],
  periodWeek: ['тиждень'],

  // ---- file names (no extension)
  fileOverview: 'огляд-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'тиждень-{date}',

  // ---- placeholders inside computed data
  noTask: '(без задачі)',
  noProject: 'без проєкту',
  sessionFallback: 'сесія',

  // ---- status line
  status: '⏱ {today} сьогодні',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Облік часу (timesheet)\nКоли з розмови ясно, для якого клієнта чи проєкту ця робота, а назва папки не збігається з ним, виклич {tool} з назвою проєкту. Якщо користувач сам задав проєкт командою /hours project, інструмент нічого не змінить, і повторювати виклик не треба.\nКоли починається нова задача, виклич {tool} з полем task: коротка професійна назва задачі для звіту клієнту (3–7 слів, як пункт у таймшиті).',
  toolDescription:
    'Задає проєкт (клієнта) поточної сесії для обліку часу, коли з розмови ясно, що це не папка сесії, і назву поточної задачі для звіту.',
  toolProjectParam: 'Назва проєкту або клієнта',
  toolTaskParam: 'Коротка професійна назва поточної задачі (3–7 слів)',
  toolNeedsName: 'timesheet_project: потрібна назва проєкту або задачі.',
  toolTaskSet: 'Задача: {task}.',
  toolUserSet: 'Проєкт задав користувач (/hours project): «{project}». Не змінено.',
  toolSet: 'Проєкт сесії: {project}.',
  commandDescription: 'Облік часу: сьогодні, тиждень, звіти, CSV',
  commandHint: '[місяць|тиждень|YYYY-MM|report|export|project]',
  titlePrompt:
    'Перефразуй запит користувача в коротку професійну назву робочої задачі для звіту клієнту.\nПравила: 3–7 слів, українською, як пункт у таймшиті, що починається віддієслівним іменником (Виправлення…, Розробка…, Налаштування…, Аналіз…); без звертань, сленгу, лайки, питань і вигуків; без лапок і крапки в кінці. Відповідай лише назвою.\n\nЗапит: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Час',
  projectShow: 'Проєкт сесії: «{project}»',
  sourceUser: 'задано вручну',
  sourceClaude: 'визначив Claude',
  sourceFolder: 'за папкою',
  projectSet: 'Сесія тепер рахується на «{project}»',
  projectSetSub: 'включно з уже записаним часом цієї сесії',
  openFailed: 'відкрити автоматично не вдалося',
  openedInBrowser: 'відкрито в браузері',
  overviewOpened: 'Огляд за {period} відкрито в браузері',
  overviewSaved: 'Огляд за {period} збережено',
  noTimeFor: 'За {period} немає часу на «{project}»',
  noTimeYet: 'за цей період часу ще немає',
  available: 'є: {names}',
  clientDone: 'Звіт для клієнта «{project}» · {period} · {billed}',
  csvDone: 'CSV за {period} · {records} · {time}',
  records: { one: '{n} запис', few: '{n} записи', many: '{n} записів', other: '{n} записів' },
  notUnderstood: 'Не розумію «{words}»',
  usage: '/hours [місяць|тиждень|YYYY-MM] · /hours project [назва] · /hours report [проєкт] [період] · /hours export [період]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} робочий день', few: '{n} робочі дні', many: '{n} робочих днів', other: '{n} робочих днів' },
  todayBig: '{time} сьогодні',
  todaySub: 'з них Claude {claude} · тиждень {week}',
  todaySubText: 'Claude {claude} · тиждень {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Проєкти йшли паралельно, тому разом по проєктах {sum}, а реального часу {real}.',
  parallelText: 'Проєкти йшли паралельно: разом {sum}, реально {real}.',
  emptyToday: 'Сьогодні ще нічого не враховано.',
  emptyPeriod: 'За цей період часу ще немає.',
  weekByProjectsText: 'За тиждень по проєктах:',
  billedText: 'До рахунку, год: {hours}',
  breakdownText: 'Повний розклад по днях і задачах: `/hours report`',
  labelTodayProjects: 'Сьогодні по проєктах',
  labelWeekProjects: 'Тиждень по проєктах',
  labelProjects: 'Проєкти',
  billedLabel: 'до рахунку, год: {hours}',
  breakdown: 'Повний розклад по днях і задачах:',
  altDone: 'Готово',
  altError: 'Помилка',

  // ---- the widget card
  firstTitle: 'Ще нічого не враховано',
  firstLine1: 'Час почне йти з вашого першого',
  firstLine2: 'повідомлення',
  firstAlt: 'Ще нічого не враховано. Час почне йти з вашого першого повідомлення.',
  todayPause: 'сьогодні · пауза',
  todayPauseSince: 'сьогодні · пауза з {time}',
  todayActive: 'сьогодні · робочий час',
  cardClaude: 'з них Claude працював {time}',
  cardNow: 'зараз',
  cardPause: 'пауза',
  cardAltPause: 'Сьогодні {today}, пауза. Тиждень: {week}.',
  cardAltActive: 'Сьогодні {today}, сесія триває. Тиждень: {week}.',
  thisWeek: 'ЦЕЙ ТИЖДЕНЬ',

  // ---- the pane: terminal and desktop
  termFirst: 'Ще нічого не враховано. Час почне йти з першого повідомлення.',
  pause: 'пауза',
  pauseSince: 'пауза з {time}',
  sessionRunning: 'сесія триває',
  paneFirstSub: 'Час почне йти з вашого першого повідомлення',
  altRunning: 'Сесія триває',
  altPause: 'Пауза',
  currentSession: 'ПОТОЧНА СЕСІЯ',
  lastSession: 'ОСТАННЯ СЕСІЯ',
  weekProjects: 'ПРОЄКТИ ТИЖНЯ',
  recentTasks: 'ОСТАННІ ЗАВДАННЯ',
  reports: 'Звіти:',
  weekChartAlt: 'Тиждень по днях: {days}. Разом {total}.',

  // ---- client report
  clientTitle: '{project}: звіт {label}',
  workReport: 'Звіт про виконану роботу',
  totalForPeriod: 'разом за період',
  tasks: { one: '{n} задача', few: '{n} задачі', many: '{n} задач', other: '{n} задач' },
  inWork: 'у роботі за період',
  withActivity: 'з активністю',
  noActivity: 'немає активності',
  nowInWork: 'зараз у роботі',
  lastTask: 'остання задача',
  thDate: 'Дата',
  thDone: 'Що зроблено',
  thTime: 'Час',
  total: 'Разом',
  roundingLine: 'Округлення до {step} хв за день: +{duration}',
  fineTaskDay: 'Час кожної задачі за день округлено вгору до {step} хвилин.',
  fineProjectDay: 'Час кожного проєкту за день округлено вгору до {step} хвилин.',
  fineNone: 'Час не округлено.',
  fineBreaks: 'Ураховано роботу в сесіях, включно з короткими перервами на перевірку до 15 хвилин.',

  // ---- overview report
  overviewTitle: 'Облік часу: огляд {label}',
  overviewHead: 'Облік часу: огляд',
  parallelOverview: 'паралельна робота: сума проєктів більша за загальний час',
  tileWork: 'робочий час',
  tileClaude: 'Claude працював',
  tilePauses: 'зараховані паузи',
  projects: { one: 'проєкт', few: 'проєкти', many: 'проєктів', other: 'проєктів' },
  headProjects: 'Проєкти',
  headDays: 'Дні',
  headTasks: 'Задачі',
  thProject: 'Проєкт',
  thWork: 'Робочий час',
  thClaude: 'Claude',
  thPauses: 'Паузи',
  thDay: 'День',
  thTask: 'Задача',
  thBillable: 'До рахунку',

  // ---- one-time notices
  noticeDataDir: 'Punchcard: папку даних «{path}» не взято (потрібен повний шлях або ~/…), дані пишуться в {fallback}.',
  noticeOldData: 'Punchcard: попередні дані лишаються в {old}, нові пишуться в {current}.',
  noticeWriteFailed: 'Punchcard: не вдалося записати в папку даних {path}. Час не зберігається; перевірте, що папка існує й доступна для запису.',

  // ---- CSV
  csvHeader: ['дата', 'проєкт', 'задача', 'етап', 'тип', 'початок', 'кінець', 'хвилини', 'сесія'],
}
