// French: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
// Quotes are « » with a non-breaking space inside.
import type { Messages } from './types'

export const fr: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0min',
  durH: '{h}\u00a0h',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0h',

  // ---- dates
  monthsNom: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  monthsGen: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  weekdaysShort: ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'],
  dayMonth: '{d} {month}',
  rangeOneDay: '{d} {month} {y}',
  rangeOneMonth: '{d1}–{d2} {month} {y}',
  rangeCross: '{d1} {m1} {y1} – {d2} {m2} {y2}',
  monthTitle: '{month} {y}',
  weekTitle: 'semaine du {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['mois'],
  periodWeek: ['semaine'],

  // ---- file names (no extension)
  fileOverview: 'apercu-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'semaine-{date}',

  // ---- placeholders inside computed data
  noTask: '(sans tâche)',
  noProject: 'sans projet',
  sessionFallback: 'session',

  // ---- status line
  status: '⏱ {today} aujourd’hui',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Suivi du temps (timesheet)\nQuand la conversation montre clairement pour quel client ou projet ce travail est fait, et que le nom du dossier ne correspond pas, appelle {tool} avec le nom du projet. Si l’utilisateur a lui-même défini le projet avec /hours project, l’outil ne change rien et il est inutile de le rappeler.\nQuand une nouvelle tâche commence, appelle {tool} avec le champ task : un titre de tâche court et professionnel pour le rapport client (3 à 7 mots, comme une ligne d’une feuille de temps).',
  toolDescription:
    'Définit le projet (le client) de la session en cours pour le suivi du temps quand la conversation montre qu’il ne s’agit pas du dossier de la session, ainsi que le nom de la tâche en cours pour le rapport.',
  toolProjectParam: 'Nom du projet ou du client',
  toolTaskParam: 'Titre court et professionnel de la tâche en cours (3 à 7 mots)',
  toolNeedsName: 'timesheet_project : un nom de projet ou de tâche est requis.',
  toolTaskSet: 'Tâche : {task}.',
  toolUserSet: 'Le projet a été défini par l’utilisateur (/hours project) : «\u00a0{project}\u00a0». Inchangé.',
  toolSet: 'Projet de la session : {project}.',
  commandDescription: 'Suivi du temps : aujourd’hui, semaine, rapports, CSV',
  commandHint: '[mois|semaine|YYYY-MM|report|export|project]',
  titlePrompt:
    'Reformule la demande de l’utilisateur en un titre court et professionnel de tâche de travail pour un rapport client.\nRègles : 3 à 7 mots, en français, comme une ligne d’une feuille de temps, commençant par un nom d’action (Correction…, Développement…, Configuration…, Analyse…) ; sans formule d’adresse, argot, injures, questions ni exclamations ; sans guillemets ni point final. Réponds uniquement par le titre.\n\nDemande : ',

  // ---- /hours confirmations and errors
  paneTitle: 'Temps',
  projectShow: 'Projet de la session : «\u00a0{project}\u00a0»',
  sourceUser: 'défini manuellement',
  sourceClaude: 'déterminé par Claude',
  sourceFolder: 'd’après le dossier',
  projectSet: 'Cette session est désormais comptée pour «\u00a0{project}\u00a0»',
  projectSetSub: 'y compris le temps déjà enregistré dans cette session',
  openFailed: 'ouverture automatique impossible',
  openedInBrowser: 'ouvert dans le navigateur',
  overviewOpened: 'Aperçu de {period} ouvert dans le navigateur',
  overviewSaved: 'Aperçu de {period} enregistré',
  noTimeFor: 'Aucun temps sur «\u00a0{project}\u00a0» en {period}',
  noTimeYet: 'pas encore de temps sur cette période',
  available: 'Disponibles : {names}',
  clientDone: 'Rapport pour le client «\u00a0{project}\u00a0» · {period} · {billed}',
  csvDone: 'CSV de {period} · {records} · {time}',
  records: { one: '{n} entrée', other: '{n} entrées' },
  notUnderstood: 'Non compris : «\u00a0{words}\u00a0»',
  usage: '/hours [mois|semaine|YYYY-MM] · /hours project [nom] · /hours report [projet] [période] · /hours export [période]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} jour travaillé', other: '{n} jours travaillés' },
  todayBig: '{time} aujourd’hui',
  todaySub: 'Claude {claude} · semaine {week}',
  todaySubText: 'Claude {claude} · semaine {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Les projets ont avancé en parallèle : ils totalisent {sum}, pour un temps réel de {real}.',
  parallelText: 'Les projets ont avancé en parallèle : {sum} au total, {real} en réel.',
  emptyToday: 'Rien n’est encore compté aujourd’hui.',
  emptyPeriod: 'Pas encore de temps sur cette période.',
  weekByProjectsText: 'Cette semaine par projet :',
  billedText: 'Facturable, h : {hours}',
  breakdownText: 'Détail complet par jour et par tâche : `/hours report`',
  labelTodayProjects: 'Aujourd’hui par projet',
  labelWeekProjects: 'Semaine par projet',
  labelProjects: 'Projets',
  billedLabel: 'facturable : {hours}\u00a0h',
  breakdown: 'Détail complet par jour et par tâche :',
  altDone: 'Terminé',
  altError: 'Erreur',

  // ---- the widget card
  firstTitle: 'Rien n’est encore compté',
  firstLine1: 'Le temps commencera à courir dès votre premier',
  firstLine2: 'message',
  firstAlt: 'Rien n’est encore compté. Le temps commencera à courir dès votre premier message.',
  todayPause: 'aujourd’hui · pause',
  todayPauseSince: 'aujourd’hui · pause depuis {time}',
  todayActive: 'aujourd’hui · temps de travail',
  cardClaude: 'Claude a travaillé {time}',
  cardNow: 'maintenant',
  cardPause: 'pause',
  cardAltPause: 'Aujourd’hui {today}, pause. Semaine : {week}.',
  cardAltActive: 'Aujourd’hui {today}, session en cours. Semaine : {week}.',
  thisWeek: 'CETTE SEMAINE',

  // ---- the pane: terminal and desktop
  termFirst: 'Rien n’est encore compté. Le temps commencera à courir dès le premier message.',
  pause: 'pause',
  pauseSince: 'pause depuis {time}',
  sessionRunning: 'session en cours',
  paneFirstSub: 'Le temps commencera à courir dès votre premier message',
  altRunning: 'Session en cours',
  altPause: 'Pause',
  currentSession: 'SESSION EN COURS',
  lastSession: 'DERNIÈRE SESSION',
  weekProjects: 'PROJETS DE LA SEMAINE',
  recentTasks: 'TÂCHES RÉCENTES',
  reports: 'Rapports :',
  weekChartAlt: 'Semaine par jour : {days}. Total {total}.',

  // ---- client report
  clientTitle: '{project} : rapport {label}',
  workReport: 'Rapport d’activité',
  totalForPeriod: 'facturable sur la période',
  tasks: { one: '{n} tâche', other: '{n} tâches' },
  inWork: 'traitées sur la période',
  withActivity: 'avec activité',
  noActivity: 'aucune activité',
  nowInWork: 'en cours actuellement',
  lastTask: 'dernière tâche',
  thDate: 'Date',
  thDone: 'Travail effectué',
  thTime: 'Temps',
  total: 'Total',
  roundingLine: 'Arrondi à {step} min par jour : +{duration}',
  fineTaskDay: 'Le temps de chaque tâche par jour est arrondi au multiple supérieur de {step} minutes.',
  fineProjectDay: 'Le temps de chaque projet par jour est arrondi au multiple supérieur de {step} minutes.',
  fineNone: 'Le temps n’est pas arrondi.',
  fineBreaks: 'Comprend le travail en sessions Claude Code, y compris de courtes pauses de vérification de moins de 15 minutes.',

  // ---- overview report
  overviewTitle: 'Suivi du temps : aperçu {label}',
  overviewHead: 'Suivi du temps : aperçu',
  parallelOverview: 'travail en parallèle : la somme des projets dépasse le temps total',
  tileWork: 'temps de travail',
  tileClaude: 'Claude a travaillé',
  tilePauses: 'pauses comptées',
  projects: { one: 'projet', other: 'projets' },
  headProjects: 'Projets',
  headDays: 'Jours',
  headTasks: 'Tâches',
  thProject: 'Projet',
  thWork: 'Temps de travail',
  thClaude: 'Claude',
  thPauses: 'Pauses',
  thDay: 'Jour',
  thTask: 'Tâche',
  thBillable: 'Facturable',

  // ---- one-time notices
  noticeDataDir: 'Timesheet : le dossier de données «\u00a0{path}\u00a0» n’a pas été retenu (un chemin complet ou ~/… est requis), les données sont écrites dans {fallback}.',
  noticeOldData: 'Timesheet : les anciennes données restent dans {old}, les nouvelles sont écrites dans {current}.',
  noticeWriteFailed: 'Timesheet : impossible d’écrire dans le dossier de données {path}. Le temps n’est pas enregistré ; vérifiez que le dossier existe et qu’il est accessible en écriture.',

  // ---- CSV
  csvHeader: ['date', 'projet', 'tâche', 'étape', 'type', 'début', 'fin', 'minutes', 'session'],
}
