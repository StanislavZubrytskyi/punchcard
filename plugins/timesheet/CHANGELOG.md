# Changelog

## 1.1.1

- Scripted sessions with no window (claude -p, plugin checks, SDK runs) are no longer counted.

## 1.1.0

- Renamed to **Punchcard** (plugin `punchcard`, install: `/plugin install punchcard --marketplace StanislavZubrytskyi/punchcard`). The tool is still `timesheet_project` (now `mcp__punchcard__timesheet_project`) and the command is still `/hours`; the data folder `~/Documents/Timesheet` is unchanged, so existing data keeps working.

## 1.0.2

- The plugin is renamed `zubrytskyi-timesheet` (install: `/plugin install zubrytskyi-timesheet --marketplace StanislavZubrytskyi/claude-timesheet`). The tool is still `timesheet_project` and the command is still `/hours`; the data folder is unchanged, so existing session data keeps working.
- Removed the unrecognized `network` field from plugin.json.
- README: new section "What it runs, reads and writes" (hooks, programs run, environment variables read, files written, what leaves the machine).
- Opening a report uses a fixed program per platform (`open`, `xdg-open`, `cmd /c start`).
- No invisible characters in the source (the CSV byte-order mark is written as `\uFEFF`); plain `Intl` use instead of a `globalThis` lookup.
- Screenshots and icon re-exported without metadata chunks.

## 1.0.1

- Report dates no longer wrap onto two lines (client report and overview).
- Task-title rewriting is skipped for scripted runs in temporary folders.
- File names of reports and CSV no longer contain characters that a shell or cmd.exe reads as separators (`& ^ % ! \` $ ; ( )` and quotes).
- A one-time notice, in all 10 languages, when the data folder cannot be written.
- The plugin declares that it uses no network hosts; the language setting describes how Auto is detected.
- README: the rounding example states its condition, a section on what the mod adds to Claude, a fuller privacy note, and how to change settings.
- Screenshots regenerated from the real code and consistent figures.

## 1.0.0

First public release.

- Time pane: today, Claude time, last session, week chart, projects and recent tasks.
- Status line with today's time and the current project.
- `/hours` with `month`, `week`, `YYYY-MM`, `report [project] [period]`, `export [period]` and `project [name]`.
- Client report and all-projects overview as HTML; CSV export.
- 10 interface languages: English, Ukrainian, Russian, German, French, Spanish, Brazilian Portuguese, Polish, Japanese, Simplified Chinese.
- Configurable rounding: step 0 / 5 / 15 / 30 minutes, per project per day or per task per day.
- Settings: language, name or company, data folder, rounding step, round per, rewrite task titles.
- Optional task-title rewriting with Claude Haiku, can be turned off.
