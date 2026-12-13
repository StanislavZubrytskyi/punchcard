// Spanish: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
import type { Messages } from './types'

export const es: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0min',
  durH: '{h}\u00a0h',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0h',

  // ---- dates
  monthsNom: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  monthsGen: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  weekdaysShort: ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'],
  dayMonth: '{d} de {month}',
  rangeOneDay: '{d} de {month} de {y}',
  rangeOneMonth: '{d1}–{d2} de {month} de {y}',
  rangeCross: '{d1} de {m1} de {y1} – {d2} de {m2} de {y2}',
  monthTitle: '{month} de {y}',
  weekTitle: 'semana del {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['mes'],
  periodWeek: ['semana'],

  // ---- file names (no extension)
  fileOverview: 'resumen-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'semana-{date}',

  // ---- placeholders inside computed data
  noTask: '(sin tarea)',
  noProject: 'sin proyecto',
  sessionFallback: 'sesión',

  // ---- status line
  status: '⏱ {today} hoy',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Registro de tiempo (timesheet)\nCuando por la conversación quede claro para qué cliente o proyecto es este trabajo y el nombre de la carpeta no coincida, llama a {tool} con el nombre del proyecto. Si el usuario fijó el proyecto con /hours project, la herramienta no cambia nada y no hace falta volver a llamarla.\nCuando empiece una tarea nueva, llama a {tool} con el campo task: un título de tarea breve y profesional para el informe al cliente (3–7 palabras, como una línea de una hoja de horas).',
  toolDescription:
    'Fija el proyecto (cliente) de la sesión actual para el registro de tiempo cuando por la conversación quede claro que no es la carpeta de la sesión, y el nombre de la tarea actual para el informe.',
  toolProjectParam: 'Nombre del proyecto o del cliente',
  toolTaskParam: 'Título breve y profesional de la tarea actual (3–7 palabras)',
  toolNeedsName: 'timesheet_project: se necesita el nombre de un proyecto o de una tarea.',
  toolTaskSet: 'Tarea: {task}.',
  toolUserSet: 'El proyecto lo fijó el usuario (/hours project): «{project}». Sin cambios.',
  toolSet: 'Proyecto de la sesión: {project}.',
  commandDescription: 'Registro de tiempo: hoy, semana, informes, CSV',
  commandHint: '[mes|semana|YYYY-MM|report|export|project]',
  titlePrompt:
    'Reformula la petición del usuario como un título breve y profesional de una tarea de trabajo para un informe al cliente.\nReglas: 3–7 palabras, en español, como una línea de una hoja de horas, que empiece con un sustantivo de acción (Corrección de…, Desarrollo de…, Configuración de…, Análisis de…); sin saludos, jerga, insultos, preguntas ni exclamaciones; sin comillas ni punto final. Responde solo con el título.\n\nPetición: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Tiempo',
  projectShow: 'Proyecto de la sesión: «{project}»',
  sourceUser: 'fijado manualmente',
  sourceClaude: 'determinado por Claude',
  sourceFolder: 'según la carpeta',
  projectSet: 'La sesión ahora cuenta para «{project}»',
  projectSetSub: 'incluido el tiempo ya registrado en esta sesión',
  openFailed: 'no se pudo abrir automáticamente',
  openedInBrowser: 'abierto en el navegador',
  overviewOpened: 'Resumen de {period} abierto en el navegador',
  overviewSaved: 'Resumen de {period} guardado',
  noTimeFor: 'Sin tiempo en «{project}» en {period}',
  noTimeYet: 'aún no hay tiempo en este período',
  available: 'Disponibles: {names}',
  clientDone: 'Informe del cliente «{project}» · {period} · {billed}',
  csvDone: 'CSV de {period} · {records} · {time}',
  records: { one: '{n} registro', other: '{n} registros' },
  notUnderstood: 'No se entiende «{words}»',
  usage: '/hours [mes|semana|YYYY-MM] · /hours project [nombre] · /hours report [proyecto] [período] · /hours export [período]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} día laborable', other: '{n} días laborables' },
  todayBig: '{time} hoy',
  todaySub: 'Claude {claude} · semana {week}',
  todaySubText: 'Claude {claude} · semana {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Los proyectos avanzaron en paralelo, así que suman {sum} mientras que el tiempo real fue {real}.',
  parallelText: 'Los proyectos avanzaron en paralelo: {sum} en total, {real} reales.',
  emptyToday: 'Hoy aún no se ha contado nada.',
  emptyPeriod: 'Aún no hay tiempo en este período.',
  weekByProjectsText: 'Esta semana por proyecto:',
  billedText: 'Facturable, h: {hours}',
  breakdownText: 'Desglose completo por día y tarea: `/hours report`',
  labelTodayProjects: 'Hoy por proyecto',
  labelWeekProjects: 'Semana por proyecto',
  labelProjects: 'Proyectos',
  billedLabel: 'facturable: {hours}\u00a0h',
  breakdown: 'Desglose completo por día y tarea:',
  altDone: 'Hecho',
  altError: 'Error',

  // ---- the widget card
  firstTitle: 'Aún no se ha contado nada',
  firstLine1: 'El tiempo empezará a contar con tu primer',
  firstLine2: 'mensaje',
  firstAlt: 'Aún no se ha contado nada. El tiempo empezará a contar con tu primer mensaje.',
  todayPause: 'hoy · pausa',
  todayPauseSince: 'hoy · en pausa desde las {time}',
  todayActive: 'hoy · tiempo de trabajo',
  cardClaude: 'Claude trabajó {time}',
  cardNow: 'ahora',
  cardPause: 'pausa',
  cardAltPause: 'Hoy {today}, en pausa. Semana: {week}.',
  cardAltActive: 'Hoy {today}, sesión en curso. Semana: {week}.',
  thisWeek: 'ESTA SEMANA',

  // ---- the pane: terminal and desktop
  termFirst: 'Aún no se ha contado nada. El tiempo empezará a contar con el primer mensaje.',
  pause: 'pausa',
  pauseSince: 'pausa desde las {time}',
  sessionRunning: 'sesión en curso',
  paneFirstSub: 'El tiempo empezará a contar con tu primer mensaje',
  altRunning: 'Sesión en curso',
  altPause: 'Pausa',
  currentSession: 'SESIÓN ACTUAL',
  lastSession: 'ÚLTIMA SESIÓN',
  weekProjects: 'PROYECTOS DE LA SEMANA',
  recentTasks: 'TAREAS RECIENTES',
  reports: 'Informes:',
  weekChartAlt: 'Semana por días: {days}. Total {total}.',

  // ---- client report
  clientTitle: '{project}: informe {label}',
  workReport: 'Informe de trabajo realizado',
  totalForPeriod: 'facturable en el período',
  tasks: { one: '{n} tarea', other: '{n} tareas' },
  inWork: 'trabajadas en el período',
  withActivity: 'con actividad',
  noActivity: 'sin actividad',
  nowInWork: 'en curso ahora',
  lastTask: 'última tarea',
  thDate: 'Fecha',
  thDone: 'Trabajo realizado',
  thTime: 'Tiempo',
  total: 'Total',
  roundingLine: 'Redondeo a {step} min por día: +{duration}',
  fineTaskDay: 'El tiempo de cada tarea por día se redondea al alza a {step} minutos.',
  fineProjectDay: 'El tiempo de cada proyecto por día se redondea al alza a {step} minutos.',
  fineNone: 'El tiempo no se redondea.',
  fineBreaks: 'Incluye el trabajo en sesiones de Claude Code, con breves pausas de revisión de menos de 15 minutos.',

  // ---- overview report
  overviewTitle: 'Registro de tiempo: resumen {label}',
  overviewHead: 'Registro de tiempo: resumen',
  parallelOverview: 'trabajo en paralelo: la suma de los proyectos supera el tiempo total',
  tileWork: 'tiempo de trabajo',
  tileClaude: 'Claude trabajó',
  tilePauses: 'pausas contadas',
  projects: { one: 'proyecto', other: 'proyectos' },
  headProjects: 'Proyectos',
  headDays: 'Días',
  headTasks: 'Tareas',
  thProject: 'Proyecto',
  thWork: 'Tiempo de trabajo',
  thClaude: 'Claude',
  thPauses: 'Pausas',
  thDay: 'Día',
  thTask: 'Tarea',
  thBillable: 'Facturable',

  // ---- one-time notices
  noticeDataDir: 'Punchcard: no se usó la carpeta de datos «{path}» (hace falta una ruta completa o ~/…); los datos se guardan en {fallback}.',
  noticeOldData: 'Punchcard: los datos anteriores se quedan en {old}; los nuevos se guardan en {current}.',
  noticeWriteFailed: 'Punchcard: no se pudo escribir en la carpeta de datos {path}. El tiempo no se está guardando; comprueba que la carpeta existe y que se puede escribir en ella.',

  // ---- CSV
  csvHeader: ['fecha', 'proyecto', 'tarea', 'etapa', 'tipo', 'inicio', 'fin', 'minutos', 'sesión'],
}
