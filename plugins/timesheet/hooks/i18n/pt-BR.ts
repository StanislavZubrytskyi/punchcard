// Brazilian Portuguese: translated from en.ts (cross-checked with uk.ts). Terms: GLOSSARY.md.
import type { Messages } from './types'

export const ptBR: Messages = {
  // ---- durations and numbers
  durM: '{m}\u00a0min',
  durH: '{h}\u00a0h',
  durHM: '{hours} {minutes}',
  hoursFmt: '{n}\u00a0h',

  // ---- dates
  monthsNom: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  monthsGen: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  weekdaysShort: ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'],
  dayMonth: '{d} de {month}',
  rangeOneDay: '{d} de {month} de {y}',
  rangeOneMonth: '{d1} a {d2} de {month} de {y}',
  rangeCross: '{d1} de {m1} de {y1} – {d2} de {m2} de {y2}',
  monthTitle: '{month} de {y}',
  weekTitle: 'semana de {date}',
  paneDay: '{wd} {d}',

  // ---- /hours period words this language adds (English ones always work)
  periodMonth: ['mês', 'mes'],
  periodWeek: ['semana'],

  // ---- file names (no extension)
  fileOverview: 'resumo-{label}',
  fileClient: '{project}-{label}',
  fileCsv: '{label}',
  weekLabel: 'semana-{date}',

  // ---- placeholders inside computed data
  noTask: '(sem tarefa)',
  noProject: 'sem projeto',
  sessionFallback: 'sessão',

  // ---- status line
  status: '⏱ {today} hoje',
  statusProject: ' · {project} {time}',

  // ---- for the model: system prompt section, tool, command, Haiku prompt
  instructions:
    '# Registro de tempo (timesheet)\nQuando a conversa deixar claro para qual cliente ou projeto é este trabalho e o nome da pasta não coincidir, chame {tool} com o nome do projeto. Se o usuário definiu o projeto com /hours project, a ferramenta não altera nada e não é preciso chamá-la de novo.\nQuando uma nova tarefa começar, chame {tool} com o campo task: um título de tarefa curto e profissional para o relatório ao cliente (3–7 palavras, como uma linha de uma folha de horas).',
  toolDescription:
    'Define o projeto (cliente) da sessão atual para o registro de tempo quando a conversa deixar claro que não é a pasta da sessão, e o nome da tarefa atual para o relatório.',
  toolProjectParam: 'Nome do projeto ou do cliente',
  toolTaskParam: 'Título curto e profissional da tarefa atual (3–7 palavras)',
  toolNeedsName: 'timesheet_project: é preciso o nome de um projeto ou de uma tarefa.',
  toolTaskSet: 'Tarefa: {task}.',
  toolUserSet: 'O projeto foi definido pelo usuário (/hours project): “{project}”. Sem alterações.',
  toolSet: 'Projeto da sessão: {project}.',
  commandDescription: 'Registro de tempo: hoje, semana, relatórios, CSV',
  commandHint: '[mês|semana|YYYY-MM|report|export|project]',
  titlePrompt:
    'Reescreva o pedido do usuário como um título curto e profissional de uma tarefa de trabalho para um relatório ao cliente.\nRegras: 3–7 palavras, em português do Brasil, como uma linha de uma folha de horas, começando com um substantivo de ação (Correção de…, Desenvolvimento de…, Configuração de…, Análise de…); sem saudações, gírias, palavrões, perguntas ou exclamações; sem aspas e sem ponto final. Responda apenas com o título.\n\nPedido: ',

  // ---- /hours confirmations and errors
  paneTitle: 'Tempo',
  projectShow: 'Projeto da sessão: “{project}”',
  sourceUser: 'definido manualmente',
  sourceClaude: 'definido pelo Claude',
  sourceFolder: 'pela pasta',
  projectSet: 'A sessão agora conta para “{project}”',
  projectSetSub: 'incluindo o tempo já registrado nesta sessão',
  openFailed: 'não foi possível abrir automaticamente',
  openedInBrowser: 'aberto no navegador',
  overviewOpened: 'Resumo de {period} aberto no navegador',
  overviewSaved: 'Resumo de {period} salvo',
  noTimeFor: 'Sem tempo em “{project}” em {period}',
  noTimeYet: 'ainda não há tempo neste período',
  available: 'Disponíveis: {names}',
  clientDone: 'Relatório do cliente “{project}” · {period} · {billed}',
  csvDone: 'CSV de {period} · {records} · {time}',
  records: { one: '{n} registro', many: '{n} de registros', other: '{n} registros' },
  notUnderstood: 'Não entendi “{words}”',
  usage: '/hours [mês|semana|YYYY-MM] · /hours project [nome] · /hours report [projeto] [período] · /hours export [período]',

  // ---- /hours answers: markdown and the desktop card
  workDays: { one: '{n} dia útil', many: '{n} de dias úteis', other: '{n} dias úteis' },
  todayBig: '{time} hoje',
  todaySub: 'Claude {claude} · semana {week}',
  todaySubText: 'Claude {claude} · semana {week}',
  periodSub: '{period} · {days} · Claude {claude}',
  parallelCard: 'Os projetos andaram em paralelo, então somam {sum}, enquanto o tempo real foi {real}.',
  parallelText: 'Os projetos andaram em paralelo: {sum} no total, {real} reais.',
  emptyToday: 'Nada foi contado hoje ainda.',
  emptyPeriod: 'Ainda não há tempo neste período.',
  weekByProjectsText: 'Esta semana por projeto:',
  billedText: 'Faturável, h: {hours}',
  breakdownText: 'Detalhamento completo por dia e tarefa: `/hours report`',
  labelTodayProjects: 'Hoje por projeto',
  labelWeekProjects: 'Semana por projeto',
  labelProjects: 'Projetos',
  billedLabel: 'faturável: {hours}\u00a0h',
  breakdown: 'Detalhamento completo por dia e tarefa:',
  altDone: 'Pronto',
  altError: 'Erro',

  // ---- the widget card
  firstTitle: 'Nada foi contado ainda',
  firstLine1: 'O tempo começa a contar a partir da sua primeira',
  firstLine2: 'mensagem',
  firstAlt: 'Nada foi contado ainda. O tempo começa a contar a partir da sua primeira mensagem.',
  todayPause: 'hoje · pausa',
  todayPauseSince: 'hoje · em pausa desde as {time}',
  todayActive: 'hoje · tempo de trabalho',
  cardClaude: 'Claude trabalhou {time}',
  cardNow: 'agora',
  cardPause: 'pausa',
  cardAltPause: 'Hoje {today}, em pausa. Semana: {week}.',
  cardAltActive: 'Hoje {today}, sessão em andamento. Semana: {week}.',
  thisWeek: 'ESTA SEMANA',

  // ---- the pane: terminal and desktop
  termFirst: 'Nada foi contado ainda. O tempo começa a contar a partir da primeira mensagem.',
  pause: 'pausa',
  pauseSince: 'pausa desde as {time}',
  sessionRunning: 'sessão em andamento',
  paneFirstSub: 'O tempo começa a contar a partir da sua primeira mensagem',
  altRunning: 'Sessão em andamento',
  altPause: 'Pausa',
  currentSession: 'SESSÃO ATUAL',
  lastSession: 'ÚLTIMA SESSÃO',
  weekProjects: 'PROJETOS DA SEMANA',
  recentTasks: 'TAREFAS RECENTES',
  reports: 'Relatórios:',
  weekChartAlt: 'Semana por dia: {days}. Total {total}.',

  // ---- client report
  clientTitle: '{project}: relatório {label}',
  workReport: 'Relatório de trabalho realizado',
  totalForPeriod: 'faturável no período',
  tasks: { one: '{n} tarefa', many: '{n} de tarefas', other: '{n} tarefas' },
  inWork: 'trabalhadas no período',
  withActivity: 'com atividade',
  noActivity: 'sem atividade',
  nowInWork: 'em andamento agora',
  lastTask: 'última tarefa',
  thDate: 'Data',
  thDone: 'Trabalho realizado',
  thTime: 'Tempo',
  total: 'Total',
  roundingLine: 'Arredondamento para {step} min por dia: +{duration}',
  fineTaskDay: 'O tempo de cada tarefa por dia é arredondado para cima em múltiplos de {step} minutos.',
  fineProjectDay: 'O tempo de cada projeto por dia é arredondado para cima em múltiplos de {step} minutos.',
  fineNone: 'O tempo não é arredondado.',
  fineBreaks: 'Inclui o trabalho em sessões do Claude Code, com pequenas pausas de revisão de menos de 15 minutos.',

  // ---- overview report
  overviewTitle: 'Registro de tempo: resumo {label}',
  overviewHead: 'Registro de tempo: resumo',
  parallelOverview: 'trabalho em paralelo: a soma dos projetos é maior que o tempo total',
  tileWork: 'tempo de trabalho',
  tileClaude: 'Claude trabalhou',
  tilePauses: 'pausas contadas',
  projects: { one: 'projeto', other: 'projetos' },
  headProjects: 'Projetos',
  headDays: 'Dias',
  headTasks: 'Tarefas',
  thProject: 'Projeto',
  thWork: 'Tempo de trabalho',
  thClaude: 'Claude',
  thPauses: 'Pausas',
  thDay: 'Dia',
  thTask: 'Tarefa',
  thBillable: 'Faturável',

  // ---- one-time notices
  noticeDataDir: 'Timesheet: a pasta de dados “{path}” não foi usada (é preciso um caminho completo ou ~/…); os dados são gravados em {fallback}.',
  noticeOldData: 'Timesheet: os dados anteriores ficam em {old}; os novos são gravados em {current}.',
  noticeWriteFailed: 'Timesheet: não foi possível gravar na pasta de dados {path}. O tempo não está sendo salvo; verifique se a pasta existe e se é gravável.',

  // ---- CSV
  csvHeader: ['data', 'projeto', 'tarefa', 'etapa', 'tipo', 'início', 'fim', 'minutos', 'sessão'],
}
