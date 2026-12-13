// German: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
import type { Messages } from './types'

export const de: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0Min',
  durH: '{h}\u00a0Std',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0Std',

  // ---- dates
  monthsNom: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  monthsGen: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
  weekdaysShort: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  dayMonth: '{d}. {month}',
  rangeOneDay: '{d}. {month} {y}',
  rangeOneMonth: '{d1}.–{d2}. {month} {y}',
  rangeCross: '{d1}. {m1} {y1} – {d2}. {m2} {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'Woche ab {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['monat'],
  periodWeek: ['woche'],

  // ---- file names (no extension)
  fileOverview: 'uebersicht-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'woche-{date}',

  // ---- placeholders inside computed data
  noTask: '(keine Aufgabe)',
  noProject: 'kein Projekt',
  sessionFallback: 'Sitzung',

  // ---- status line
  status: '⏱ {today} heute',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Zeiterfassung (timesheet)\nWenn aus dem Gespräch klar wird, für welchen Kunden oder welches Projekt diese Arbeit ist, und der Ordnername nicht dazu passt, rufe {tool} mit dem Projektnamen auf. Hat der Nutzer das Projekt selbst mit /hours project gesetzt, ändert das Tool nichts, und du musst es nicht erneut aufrufen.\nWenn eine neue Aufgabe beginnt, rufe {tool} mit dem Feld task auf: ein kurzer, professioneller Aufgabentitel für den Kundenbericht (3–7 Wörter, wie eine Position im Stundenzettel).',
  toolDescription:
    'Legt das Projekt (den Kunden) der aktuellen Sitzung für die Zeiterfassung fest, wenn aus dem Gespräch klar ist, dass es nicht der Sitzungsordner ist, sowie den Namen der aktuellen Aufgabe für den Bericht.',
  toolProjectParam: 'Name des Projekts oder Kunden',
  toolTaskParam: 'Kurzer, professioneller Titel der aktuellen Aufgabe (3–7 Wörter)',
  toolNeedsName: 'timesheet_project: Ein Projektname oder eine Aufgabe ist erforderlich.',
  toolTaskSet: 'Aufgabe: {task}.',
  toolUserSet: 'Das Projekt wurde vom Nutzer gesetzt (/hours project): „{project}“. Nicht geändert.',
  toolSet: 'Projekt der Sitzung: {project}.',
  commandDescription: 'Zeiterfassung: heute, Woche, Berichte, CSV',
  commandHint: '[monat|woche|YYYY-MM|report|export|project]',
  titlePrompt:
    'Formuliere die Anfrage des Nutzers als kurzen, professionellen Titel einer Arbeitsaufgabe für einen Kundenbericht um.\nRegeln: 3–7 Wörter, auf Deutsch, wie eine Position im Stundenzettel, beginnend mit einem Verbalsubstantiv (Behebung…, Entwicklung…, Einrichtung…, Analyse…); keine Anrede, kein Slang, keine Schimpfwörter, keine Fragen oder Ausrufe; keine Anführungszeichen und kein Punkt am Ende. Antworte nur mit dem Titel.\n\nAnfrage: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Zeit',
  projectShow: 'Projekt der Sitzung: „{project}“',
  sourceUser: 'manuell festgelegt',
  sourceClaude: 'von Claude bestimmt',
  sourceFolder: 'nach Ordner',
  projectSet: 'Diese Sitzung zählt jetzt für „{project}“',
  projectSetSub: 'einschließlich der bereits erfassten Zeit dieser Sitzung',
  openFailed: 'konnte nicht automatisch geöffnet werden',
  openedInBrowser: 'im Browser geöffnet',
  overviewOpened: 'Übersicht für {period} im Browser geöffnet',
  overviewSaved: 'Übersicht für {period} gespeichert',
  noTimeFor: 'Keine Zeit für „{project}“ in {period}',
  noTimeYet: 'in diesem Zeitraum noch keine Zeit',
  available: 'Vorhanden: {names}',
  clientDone: 'Bericht für Kunde „{project}“ · {period} · {billed}',
  csvDone: 'CSV für {period} · {records} · {time}',
  records: { one: '{n} Eintrag', other: '{n} Einträge' },
  notUnderstood: 'Nicht verstanden: „{words}“',
  usage: '/hours [monat|woche|YYYY-MM] · /hours project [Name] · /hours report [Projekt] [Zeitraum] · /hours export [Zeitraum]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} Arbeitstag', other: '{n} Arbeitstage' },
  todayBig: '{time} heute',
  todaySub: 'Claude {claude} · Woche {week}',
  todaySubText: 'Claude {claude} · Woche {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Die Projekte liefen parallel, daher ergeben sie zusammen {sum}, die reale Zeit war {real}.',
  parallelText: 'Die Projekte liefen parallel: zusammen {sum}, real {real}.',
  emptyToday: 'Heute ist noch nichts erfasst.',
  emptyPeriod: 'In diesem Zeitraum ist noch keine Zeit erfasst.',
  weekByProjectsText: 'Diese Woche nach Projekten:',
  billedText: 'Abrechenbar, Std: {hours}',
  breakdownText: 'Vollständige Aufschlüsselung nach Tagen und Aufgaben: `/hours report`',
  labelTodayProjects: 'Heute nach Projekten',
  labelWeekProjects: 'Woche nach Projekten',
  labelProjects: 'Projekte',
  billedLabel: 'abrechenbar: {hours}\u00a0Std',
  breakdown: 'Vollständige Aufschlüsselung nach Tagen und Aufgaben:',
  altDone: 'Fertig',
  altError: 'Fehler',

  // ---- the widget card
  firstTitle: 'Noch nichts erfasst',
  firstLine1: 'Die Zeit beginnt mit Ihrer ersten',
  firstLine2: 'Nachricht zu laufen',
  firstAlt: 'Noch nichts erfasst. Die Zeit beginnt mit Ihrer ersten Nachricht zu laufen.',
  todayPause: 'heute · Pause',
  todayPauseSince: 'heute · Pause seit {time}',
  todayActive: 'heute · Arbeitszeit',
  cardClaude: 'Claude hat {time} gearbeitet',
  cardNow: 'jetzt',
  cardPause: 'Pause',
  cardAltPause: 'Heute {today}, Pause. Woche: {week}.',
  cardAltActive: 'Heute {today}, Sitzung läuft. Woche: {week}.',
  thisWeek: 'DIESE WOCHE',

  // ---- the pane: terminal and desktop
  termFirst: 'Noch nichts erfasst. Die Zeit beginnt mit der ersten Nachricht zu laufen.',
  pause: 'Pause',
  pauseSince: 'Pause seit {time}',
  sessionRunning: 'Sitzung läuft',
  paneFirstSub: 'Die Zeit beginnt mit Ihrer ersten Nachricht zu laufen',
  altRunning: 'Sitzung läuft',
  altPause: 'Pause',
  currentSession: 'AKTUELLE SITZUNG',
  lastSession: 'LETZTE SITZUNG',
  weekProjects: 'PROJEKTE DER WOCHE',
  recentTasks: 'LETZTE AUFGABEN',
  reports: 'Berichte:',
  weekChartAlt: 'Woche nach Tagen: {days}. Insgesamt {total}.',

  // ---- client report
  clientTitle: '{project}: Bericht {label}',
  workReport: 'Tätigkeitsbericht',
  totalForPeriod: 'abrechenbar für den Zeitraum',
  tasks: { one: '{n} Aufgabe', other: '{n} Aufgaben' },
  inWork: 'im Zeitraum bearbeitet',
  withActivity: 'mit Aktivität',
  noActivity: 'keine Aktivität',
  nowInWork: 'derzeit in Arbeit',
  lastTask: 'letzte Aufgabe',
  thDate: 'Datum',
  thDone: 'Erledigte Arbeit',
  thTime: 'Zeit',
  total: 'Gesamt',
  roundingLine: 'Rundung auf {step} Min pro Tag: +{duration}',
  fineTaskDay: 'Die Zeit jeder Aufgabe pro Tag wird auf {step} Minuten aufgerundet.',
  fineProjectDay: 'Die Zeit jedes Projekts pro Tag wird auf {step} Minuten aufgerundet.',
  fineNone: 'Die Zeit wird nicht gerundet.',
  fineBreaks: 'Enthalten ist die Arbeit in Claude-Code-Sitzungen, einschließlich kurzer Prüfpausen von bis zu 15 Minuten.',

  // ---- overview report
  overviewTitle: 'Zeiterfassung: Übersicht {label}',
  overviewHead: 'Zeiterfassung: Übersicht',
  parallelOverview: 'parallele Arbeit: die Summe der Projekte ist größer als die Gesamtzeit',
  tileWork: 'Arbeitszeit',
  tileClaude: 'Claude hat gearbeitet',
  tilePauses: 'angerechnete Pausen',
  projects: { one: 'Projekt', other: 'Projekte' },
  headProjects: 'Projekte',
  headDays: 'Tage',
  headTasks: 'Aufgaben',
  thProject: 'Projekt',
  thWork: 'Arbeitszeit',
  thClaude: 'Claude',
  thPauses: 'Pausen',
  thDay: 'Tag',
  thTask: 'Aufgabe',
  thBillable: 'Abrechenbar',

  // ---- one-time notices
  noticeDataDir: 'Punchcard: Der Datenordner „{path}“ wurde nicht übernommen (ein vollständiger Pfad oder ~/… ist nötig); die Daten werden in {fallback} gespeichert.',
  noticeOldData: 'Punchcard: Frühere Daten bleiben in {old}, neue Daten werden in {current} gespeichert.',
  noticeWriteFailed: 'Punchcard: In den Datenordner {path} konnte nicht geschrieben werden. Die Zeit wird nicht gespeichert; prüfen Sie, ob der Ordner existiert und beschreibbar ist.',

  // ---- CSV
  csvHeader: ['Datum', 'Projekt', 'Aufgabe', 'Phase', 'Typ', 'Beginn', 'Ende', 'Minuten', 'Sitzung'],
}
