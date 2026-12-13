// Polish: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
import type { Messages } from './types'

export const pl: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0min',
  durH: '{h}\u00a0h',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0h',

  // ---- dates
  monthsNom: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'],
  monthsGen: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
  weekdaysShort: ['pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.', 'niedz.'],
  dayMonth: '{d} {month}',
  rangeOneDay: '{d} {month} {y}',
  rangeOneMonth: '{d1}–{d2} {month} {y}',
  rangeCross: '{d1} {m1} {y1} – {d2} {m2} {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'tydzień od {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['miesiąc', 'miesiac'],
  periodWeek: ['tydzień', 'tydzien'],

  // ---- file names (no extension)
  fileOverview: 'przeglad-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'tydzien-{date}',

  // ---- placeholders inside computed data
  noTask: '(bez zadania)',
  noProject: 'bez projektu',
  sessionFallback: 'sesja',

  // ---- status line
  status: '⏱ {today} dzisiaj',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Ewidencja czasu (timesheet)\nGdy z rozmowy jasno wynika, dla jakiego klienta lub projektu jest ta praca, a nazwa folderu się z nim nie zgadza, wywołaj {tool} z nazwą projektu. Jeśli użytkownik sam ustawił projekt poleceniem /hours project, narzędzie niczego nie zmieni i nie trzeba go wywoływać ponownie.\nGdy zaczyna się nowe zadanie, wywołaj {tool} z polem task: krótka, profesjonalna nazwa zadania do raportu dla klienta (3–7 słów, jak pozycja w ewidencji czasu pracy).',
  toolDescription:
    'Ustawia projekt (klienta) bieżącej sesji na potrzeby ewidencji czasu, gdy z rozmowy wynika, że nie jest to folder sesji, oraz nazwę bieżącego zadania do raportu.',
  toolProjectParam: 'Nazwa projektu lub klienta',
  toolTaskParam: 'Krótka, profesjonalna nazwa bieżącego zadania (3–7 słów)',
  toolNeedsName: 'timesheet_project: potrzebna jest nazwa projektu lub zadania.',
  toolTaskSet: 'Zadanie: {task}.',
  toolUserSet: 'Projekt ustawił użytkownik (/hours project): „{project}”. Bez zmian.',
  toolSet: 'Projekt sesji: {project}.',
  commandDescription: 'Ewidencja czasu: dzisiaj, tydzień, raporty, CSV',
  commandHint: '[miesiąc|tydzień|YYYY-MM|report|export|project]',
  titlePrompt:
    'Przeformułuj prośbę użytkownika na krótką, profesjonalną nazwę zadania roboczego do raportu dla klienta.\nZasady: 3–7 słów, po polsku, jak pozycja w ewidencji czasu pracy, zaczynająca się od rzeczownika odczasownikowego (Naprawa…, Rozwój…, Konfiguracja…, Analiza…); bez zwrotów grzecznościowych, slangu, przekleństw, pytań i wykrzyknień; bez cudzysłowów i kropki na końcu. Odpowiedz samą nazwą.\n\nProśba: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Czas',
  projectShow: 'Projekt sesji: „{project}”',
  sourceUser: 'ustawiony ręcznie',
  sourceClaude: 'ustalony przez Claude',
  sourceFolder: 'według folderu',
  projectSet: 'Sesja jest teraz liczona na „{project}”',
  projectSetSub: 'wraz z czasem już zapisanym w tej sesji',
  openFailed: 'nie udało się otworzyć automatycznie',
  openedInBrowser: 'otwarto w przeglądarce',
  overviewOpened: 'Przegląd za {period} otwarto w przeglądarce',
  overviewSaved: 'Przegląd za {period} zapisano',
  noTimeFor: 'Brak czasu na „{project}” w okresie {period}',
  noTimeYet: 'w tym okresie nie ma jeszcze czasu',
  available: 'Dostępne: {names}',
  clientDone: 'Raport dla klienta „{project}” · {period} · {billed}',
  csvDone: 'CSV za {period} · {records} · {time}',
  records: { one: '{n} wpis', few: '{n} wpisy', many: '{n} wpisów', other: '{n} wpisu' },
  notUnderstood: 'Nie rozumiem „{words}”',
  usage: '/hours [miesiąc|tydzień|YYYY-MM] · /hours project [nazwa] · /hours report [projekt] [okres] · /hours export [okres]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} dzień roboczy', few: '{n} dni robocze', many: '{n} dni roboczych', other: '{n} dnia roboczego' },
  todayBig: '{time} dzisiaj',
  todaySub: 'Claude {claude} · tydzień {week}',
  todaySubText: 'Claude {claude} · tydzień {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Projekty szły równolegle, więc łącznie dają {sum}, a czas rzeczywisty to {real}.',
  parallelText: 'Projekty szły równolegle: razem {sum}, w rzeczywistości {real}.',
  emptyToday: 'Dzisiaj nic jeszcze nie zliczono.',
  emptyPeriod: 'W tym okresie nie ma jeszcze czasu.',
  weekByProjectsText: 'Tydzień według projektów:',
  billedText: 'Do rozliczenia, h: {hours}',
  breakdownText: 'Pełny podział na dni i zadania: `/hours report`',
  labelTodayProjects: 'Dzisiaj według projektów',
  labelWeekProjects: 'Tydzień według projektów',
  labelProjects: 'Projekty',
  billedLabel: 'do rozliczenia: {hours}\u00a0h',
  breakdown: 'Pełny podział na dni i zadania:',
  altDone: 'Gotowe',
  altError: 'Błąd',

  // ---- the widget card
  firstTitle: 'Nic jeszcze nie zliczono',
  firstLine1: 'Czas zacznie płynąć od Twojej pierwszej',
  firstLine2: 'wiadomości',
  firstAlt: 'Nic jeszcze nie zliczono. Czas zacznie płynąć od Twojej pierwszej wiadomości.',
  todayPause: 'dzisiaj · przerwa',
  todayPauseSince: 'dzisiaj · przerwa od {time}',
  todayActive: 'dzisiaj · czas pracy',
  cardClaude: 'Claude pracował {time}',
  cardNow: 'teraz',
  cardPause: 'przerwa',
  cardAltPause: 'Dzisiaj {today}, przerwa. Tydzień: {week}.',
  cardAltActive: 'Dzisiaj {today}, sesja trwa. Tydzień: {week}.',
  thisWeek: 'TEN TYDZIEŃ',

  // ---- the pane: terminal and desktop
  termFirst: 'Nic jeszcze nie zliczono. Czas zacznie płynąć od pierwszej wiadomości.',
  pause: 'przerwa',
  pauseSince: 'przerwa od {time}',
  sessionRunning: 'sesja trwa',
  paneFirstSub: 'Czas zacznie płynąć od Twojej pierwszej wiadomości',
  altRunning: 'Sesja trwa',
  altPause: 'Przerwa',
  currentSession: 'BIEŻĄCA SESJA',
  lastSession: 'OSTATNIA SESJA',
  weekProjects: 'PROJEKTY TYGODNIA',
  recentTasks: 'OSTATNIE ZADANIA',
  reports: 'Raporty:',
  weekChartAlt: 'Tydzień według dni: {days}. Razem {total}.',

  // ---- client report
  clientTitle: '{project}: raport {label}',
  workReport: 'Raport z wykonanej pracy',
  totalForPeriod: 'do rozliczenia za okres',
  tasks: { one: '{n} zadanie', few: '{n} zadania', many: '{n} zadań', other: '{n} zadania' },
  inWork: 'w pracy w okresie',
  withActivity: 'z aktywnością',
  noActivity: 'brak aktywności',
  nowInWork: 'obecnie w toku',
  lastTask: 'ostatnie zadanie',
  thDate: 'Data',
  thDone: 'Co zrobiono',
  thTime: 'Czas',
  total: 'Razem',
  roundingLine: 'Zaokrąglenie do {step} min dziennie: +{duration}',
  fineTaskDay: 'Czas każdego zadania w ciągu dnia zaokrąglono w górę do {step} minut.',
  fineProjectDay: 'Czas każdego projektu w ciągu dnia zaokrąglono w górę do {step} minut.',
  fineNone: 'Czas nie został zaokrąglony.',
  fineBreaks: 'Uwzględniono pracę w sesjach Claude Code, w tym krótkie przerwy na sprawdzenie do 15 minut.',

  // ---- overview report
  overviewTitle: 'Ewidencja czasu: przegląd {label}',
  overviewHead: 'Ewidencja czasu: przegląd',
  parallelOverview: 'praca równoległa: suma projektów jest większa niż czas łączny',
  tileWork: 'czas pracy',
  tileClaude: 'Claude pracował',
  tilePauses: 'zaliczone przerwy',
  projects: { one: 'projekt', few: 'projekty', many: 'projektów', other: 'projektu' },
  headProjects: 'Projekty',
  headDays: 'Dni',
  headTasks: 'Zadania',
  thProject: 'Projekt',
  thWork: 'Czas pracy',
  thClaude: 'Claude',
  thPauses: 'Przerwy',
  thDay: 'Dzień',
  thTask: 'Zadanie',
  thBillable: 'Do rozliczenia',

  // ---- one-time notices
  noticeDataDir: 'Timesheet: folderu danych „{path}” nie przyjęto (potrzebna pełna ścieżka lub ~/…), dane zapisują się w {fallback}.',
  noticeOldData: 'Timesheet: wcześniejsze dane zostają w {old}, nowe zapisują się w {current}.',
  noticeWriteFailed: 'Timesheet: nie udało się zapisać w folderze danych {path}. Czas nie jest zapisywany; sprawdź, czy folder istnieje i jest zapisywalny.',

  // ---- CSV
  csvHeader: ['data', 'projekt', 'zadanie', 'etap', 'typ', 'początek', 'koniec', 'minuty', 'sesja'],
}
