// Russian: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
import type { Messages } from './types'

export const ru: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0мин',
  durH: '{h}\u00a0ч',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0ч',

  // ---- dates
  monthsNom: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  monthsGen: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  weekdaysShort: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  dayMonth: '{d} {month}',
  rangeOneDay: '{d} {month} {y}',
  rangeOneMonth: '{d1}–{d2} {month} {y}',
  rangeCross: '{d1} {m1} {y1} – {d2} {m2} {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'неделя с {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['месяц'],
  periodWeek: ['неделя'],

  // ---- file names (no extension)
  fileOverview: 'обзор-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'неделя-{date}',

  // ---- placeholders inside computed data
  noTask: '(без задачи)',
  noProject: 'без проекта',
  sessionFallback: 'сессия',

  // ---- status line
  status: '⏱ {today} сегодня',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Учёт времени (timesheet)\nКогда из разговора ясно, для какого клиента или проекта эта работа, а название папки с ним не совпадает, вызови {tool} с названием проекта. Если пользователь сам задал проект командой /hours project, инструмент ничего не изменит, и повторять вызов не нужно.\nКогда начинается новая задача, вызови {tool} с полем task: короткое профессиональное название задачи для отчёта клиенту (3–7 слов, как пункт в таймшите).',
  toolDescription:
    'Задаёт проект (клиента) текущей сессии для учёта времени, когда из разговора ясно, что это не папка сессии, и название текущей задачи для отчёта.',
  toolProjectParam: 'Название проекта или клиента',
  toolTaskParam: 'Короткое профессиональное название текущей задачи (3–7 слов)',
  toolNeedsName: 'timesheet_project: нужно название проекта или задачи.',
  toolTaskSet: 'Задача: {task}.',
  toolUserSet: 'Проект задал пользователь (/hours project): «{project}». Не изменено.',
  toolSet: 'Проект сессии: {project}.',
  commandDescription: 'Учёт времени: сегодня, неделя, отчёты, CSV',
  commandHint: '[месяц|неделя|YYYY-MM|report|export|project]',
  titlePrompt:
    'Перефразируй запрос пользователя в короткое профессиональное название рабочей задачи для отчёта клиенту.\nПравила: 3–7 слов, на русском, как пункт в таймшите, начинается с отглагольного существительного (Исправление…, Разработка…, Настройка…, Анализ…); без обращений, сленга, ругани, вопросов и восклицаний; без кавычек и точки в конце. Отвечай только названием.\n\nЗапрос: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Время',
  projectShow: 'Проект сессии: «{project}»',
  sourceUser: 'задан вручную',
  sourceClaude: 'определил Claude',
  sourceFolder: 'по папке',
  projectSet: 'Сессия теперь считается на «{project}»',
  projectSetSub: 'включая уже записанное время этой сессии',
  openFailed: 'открыть автоматически не удалось',
  openedInBrowser: 'открыто в браузере',
  overviewOpened: 'Обзор за {period} открыт в браузере',
  overviewSaved: 'Обзор за {period} сохранён',
  noTimeFor: 'За {period} нет времени на «{project}»',
  noTimeYet: 'за этот период времени ещё нет',
  available: 'есть: {names}',
  clientDone: 'Отчёт для клиента «{project}» · {period} · {billed}',
  csvDone: 'CSV за {period} · {records} · {time}',
  records: { one: '{n} запись', few: '{n} записи', many: '{n} записей', other: '{n} записи' },
  notUnderstood: 'Не понимаю «{words}»',
  usage: '/hours [месяц|неделя|YYYY-MM] · /hours project [название] · /hours report [проект] [период] · /hours export [период]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} рабочий день', few: '{n} рабочих дня', many: '{n} рабочих дней', other: '{n} рабочего дня' },
  todayBig: '{time} сегодня',
  todaySub: 'Claude {claude} · неделя {week}',
  todaySubText: 'Claude {claude} · неделя {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Проекты шли параллельно, поэтому в сумме по проектам {sum}, а реального времени {real}.',
  parallelText: 'Проекты шли параллельно: вместе {sum}, реально {real}.',
  emptyToday: 'Сегодня пока ничего не учтено.',
  emptyPeriod: 'За этот период времени ещё нет.',
  weekByProjectsText: 'За неделю по проектам:',
  billedText: 'К оплате, ч: {hours}',
  breakdownText: 'Полная раскладка по дням и задачам: `/hours report`',
  labelTodayProjects: 'Сегодня по проектам',
  labelWeekProjects: 'Неделя по проектам',
  labelProjects: 'Проекты',
  billedLabel: 'к оплате: {hours}\u00a0ч',
  breakdown: 'Полная раскладка по дням и задачам:',
  altDone: 'Готово',
  altError: 'Ошибка',

  // ---- the widget card
  firstTitle: 'Пока ничего не учтено',
  firstLine1: 'Время начнёт идти с вашего первого',
  firstLine2: 'сообщения',
  firstAlt: 'Пока ничего не учтено. Время начнёт идти с вашего первого сообщения.',
  todayPause: 'сегодня · пауза',
  todayPauseSince: 'сегодня · пауза с {time}',
  todayActive: 'сегодня · рабочее время',
  cardClaude: 'Claude работал {time}',
  cardNow: 'сейчас',
  cardPause: 'пауза',
  cardAltPause: 'Сегодня {today}, пауза. Неделя: {week}.',
  cardAltActive: 'Сегодня {today}, сессия идёт. Неделя: {week}.',
  thisWeek: 'ЭТА НЕДЕЛЯ',

  // ---- the pane: terminal and desktop
  termFirst: 'Пока ничего не учтено. Время начнёт идти с первого сообщения.',
  pause: 'пауза',
  pauseSince: 'пауза с {time}',
  sessionRunning: 'сессия идёт',
  paneFirstSub: 'Время начнёт идти с вашего первого сообщения',
  altRunning: 'Сессия идёт',
  altPause: 'Пауза',
  currentSession: 'ТЕКУЩАЯ СЕССИЯ',
  lastSession: 'ПОСЛЕДНЯЯ СЕССИЯ',
  weekProjects: 'ПРОЕКТЫ НЕДЕЛИ',
  recentTasks: 'ПОСЛЕДНИЕ ЗАДАЧИ',
  reports: 'Отчёты:',
  weekChartAlt: 'Неделя по дням: {days}. Всего {total}.',

  // ---- client report
  clientTitle: '{project}: отчёт {label}',
  workReport: 'Отчёт о выполненной работе',
  totalForPeriod: 'к оплате за период',
  tasks: { one: '{n} задача', few: '{n} задачи', many: '{n} задач', other: '{n} задачи' },
  inWork: 'в работе за период',
  withActivity: 'с активностью',
  noActivity: 'нет активности',
  nowInWork: 'сейчас в работе',
  lastTask: 'последняя задача',
  thDate: 'Дата',
  thDone: 'Что сделано',
  thTime: 'Время',
  total: 'Итого',
  roundingLine: 'Округление до {step} мин за день: +{duration}',
  fineTaskDay: 'Время каждой задачи за день округлено вверх до {step} минут.',
  fineProjectDay: 'Время каждого проекта за день округлено вверх до {step} минут.',
  fineNone: 'Время не округлялось.',
  fineBreaks: 'Учтена работа в сессиях, включая короткие перерывы на проверку до 15 минут.',

  // ---- overview report
  overviewTitle: 'Учёт времени: обзор {label}',
  overviewHead: 'Учёт времени: обзор',
  parallelOverview: 'параллельная работа: сумма проектов больше общего времени',
  tileWork: 'рабочее время',
  tileClaude: 'Claude работал',
  tilePauses: 'засчитанные паузы',
  projects: { one: 'проект', few: 'проекта', many: 'проектов', other: 'проекта' },
  headProjects: 'Проекты',
  headDays: 'Дни',
  headTasks: 'Задачи',
  thProject: 'Проект',
  thWork: 'Рабочее время',
  thClaude: 'Claude',
  thPauses: 'Паузы',
  thDay: 'День',
  thTask: 'Задача',
  thBillable: 'К оплате',

  // ---- one-time notices
  noticeDataDir: 'Timesheet: папка данных «{path}» не принята (нужен полный путь или ~/…), данные пишутся в {fallback}.',
  noticeOldData: 'Timesheet: прежние данные остаются в {old}, новые пишутся в {current}.',
  noticeWriteFailed: 'Timesheet: не удалось записать в папку данных {path}. Время не сохраняется; проверьте, что папка существует и доступна для записи.',

  // ---- CSV
  csvHeader: ['дата', 'проект', 'задача', 'этап', 'тип', 'начало', 'конец', 'минуты', 'сессия'],
}
