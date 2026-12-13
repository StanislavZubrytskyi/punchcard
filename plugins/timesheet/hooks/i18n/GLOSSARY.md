# Timesheet glossary

Key terms, one rendering per language. Use these and nothing else; if a new
string needs a term, look it up here first. English is the source (approved
mockup); the other languages are translated from it and are model translations:
corrections from native speakers are welcome.

| Term | en | uk | ru | de | fr | es | pt-BR | pl | ja | zh-CN |
|------|----|----|----|----|----|----|-------|----|----|-------|
| billable | billable | до рахунку | к оплате | abrechenbar | facturable | facturable | faturável | do rozliczenia | 請求対象 | 计费 |
| task | task | задача | задача | Aufgabe | tâche | tarea | tarefa | zadanie | タスク | 任务 |
| project | project | проєкт | проект | Projekt | projet | proyecto | projeto | projekt | プロジェクト | 项目 |
| session | session | сесія | сессия | Sitzung | session | sesión | sessão | sesja | セッション | 会话 |
| work time | working time | робочий час | рабочее время | Arbeitszeit | temps de travail | tiempo de trabajo | tempo de trabalho | czas pracy | 作業時間 | 工作时间 |
| pause | pause / paused | пауза | пауза | Pause | pause | pausa | pausa | przerwa | 休止 | 暂停 |
| report | report | звіт | отчёт | Bericht | rapport | informe | relatório | raport | レポート | 报告 |
| overview | overview | огляд | обзор | Übersicht | aperçu | resumen | resumo | przegląd | 概要 | 概览 |
| export | export | експорт | экспорт | Export | export | exportar | exportar | eksport | エクスポート | 导出 |
| rounding | rounding | округлення | округление | Rundung | arrondi | redondeo | arredondamento | zaokrąglenie | 丸め | 取整 |

Notes

- The commands (`/hours`, `report`, `export`, `project`) stay in English in every language.
- A non-breaking space (U+00A0) stands between a number and its unit; `durHM` joins hours and minutes with a plain space in every language, Japanese and Chinese included.
- Decimal separator comes from `fmt` (Intl): comma in uk, ru, de, fr, es, pt-BR, pl; dot in en, ja, zh-CN.
- Units: en min/h; uk хв/год; ru мин/ч; de Min/Std; fr min/h; es min/h; pt-BR min/h; pl min/h; ja 分/時間; zh-CN 分钟/小时.
- Quotes around names: en “ ”, de „ “, fr « » (with NBSP inside), es « », pt-BR “ ”, pl „ ”, ja 「 」, zh-CN “ ”.
- File names: overview-, uebersicht-, apercu-, resumen-, resumo-, przeglad-, обзор-, огляд-, 概要-, 概览- plus the period label; CSV is the period label alone.
