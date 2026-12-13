# Punchcard

A Claude Code mod that counts your working time per project across all your Claude Code sessions, and turns it into a client report or a CSV.

<img src="docs/pane.png" alt="The Punchcard pane" width="320">

## What it does

- **Pane.** A live side pane: time today, how much of it was Claude working, the last session, a bar chart of the week, projects this week and recent tasks.
- **Status line.** Time today and the current project's time, always visible.
- **`/hours`.** Answers in the chat as a card: today by project, or a month or a week with the billable figure.
- **Client report.** `/hours report <project>` writes a light, printable HTML report (date, work done, time, billable total) and opens it in your browser. Your name or company goes in the header.
- **Overview and CSV.** `/hours report` writes an all-projects overview; `/hours export` writes a CSV of every work record for the period.
- **Task titles.** Each session's first prompt is rewritten once into a short work-item title (optional, see Privacy).

<img src="docs/chat-cards.png" alt="Chat cards" width="560">

## Install

```
/plugin install punchcard --marketplace StanislavZubrytskyi/punchcard
```

From the terminal the CLI adds the marketplace automatically and installs at user scope by default; inside a session Claude Code walks you through the same steps. All settings have defaults, so you can accept them as they are.

Start a new session after installing: the mod loads when a session starts.

To change settings later, open `/plugin`, pick punchcard and choose configure, or run:

```
claude plugin configure punchcard@punchcard
```

## Settings

| Setting | Default | Values |
|---|---|---|
| Language | `auto` | `auto`, `en`, `uk`, `ru`, `de`, `fr`, `es`, `pt-BR`, `pl`, `ja`, `zh-CN`. Auto: from `LANG` or the macOS language, English otherwise. |
| Your name or company | empty | Free text. Shown in the client report header. Empty: the header says just "Work report". |
| Data folder | `~/Documents/Timesheet` | A path. Sessions, reports and CSV are kept here. |
| Rounding step | `15` | `0`, `5`, `15`, `30` minutes. Applied to billable time only. |
| Round per | `project-day` | `project-day` (each project per day) or `task-day` (each task per day). |
| Rewrite task titles | on | On or off. Uses Claude Haiku once per session. |

## Commands

| Command | What it does |
|---|---|
| `/hours` | Opens the pane; answers with today and this week. |
| `/hours month`, `/hours week`, `/hours 2026-11` | Totals for the current month, the current week, or a given month. |
| `/hours report [project] [period]` | Without a project: an overview of all projects. With one: the client report. Period is optional (default: this month). |
| `/hours export [period]` | CSV of the period's work records. |
| `/hours project` | Shows the project name of this session and where it came from. |
| `/hours project <name>` | Sets the project name for this session (otherwise taken from the folder or Claude). |

Command names are English in every language. The period words also work in your interface language (and Ukrainian).

## How time is counted

- **Work time** is the time Claude spent on your turns (including sub-agents) plus the short gaps between them: a pause under 15 minutes counts as work, because it is you reading and preparing the next request. Longer pauses are not counted. **Claude time** is the part of work time that was Claude actually running.
- **Parallel sessions.** Several sessions of one project are merged, so the same minute is never counted twice. Different projects are counted separately; if they ran at the same time the totals note that they add up to more than the real time, and the overall "today" figure is real wall-clock time.
- Time is cut at local midnight, so a late session splits across two days.
- Scratch folders (temporary directories) are ignored.
- Sessions with no window (`claude -p`, plugin checks, SDK runs: nothing ever drew on a terminal, desktop, VS Code or mobile surface) are not counted.

## Rounding

Rounding applies to billable time only, shown as decimal hours (2.75 h). Everything else is shown as "1 h 9 min". Example: three projects on one day, 58 + 56 + 34 minutes.

| Rule | Billable |
|---|---|
| No rounding | 2.47 h |
| Project per day, 15 min (default) | 2.75 h |
| Task per day, 15 min | 3.5 h, if each project has two tasks that day (A: 50 + 8 min, B: 46 + 10, C: 31 + 3), because each task rounds up on its own. With one task per project it is 2.75 h. |
| Project per day, 30 min | 3 h |

Rounding always goes up to the next step, and units under one minute are not billed. The default rounds once per project per day, which keeps a new user from over-billing a client.

<img src="docs/client-report.png" alt="Client report" width="560">

## What it adds to Claude

- A short section in the system prompt of every session (a few lines, a small token cost) telling Claude to name the project and the task for time tracking.
- A tool, `timesheet_project`, that Claude calls to set the project (when the folder name does not match the client) and the current task title for the report. If you set the project yourself with `/hours project`, the tool changes nothing.
- If an optional workflow integration is installed (tool `mcp__workflow__workflow_set`), the mod reads task names from it. Nothing depends on it.

## What it runs, reads and writes

**Hooks it uses.** `session.start`, `session.end`, `prompt.submit`, `turn.start`, `turn.complete`, `session.attach` (to count working time); `command.run` for `/hours`; `prompt.compose`, which adds the short "time tracking" section to the system prompt; `tool.call`, which watches its own tool `timesheet_project` and, if installed, the optional workflow integration tool `mcp__workflow__workflow_set` (it reads the task, stage and summary from that call to tag time); and `ui.render` for the pane and the `/hours` cards. It adds one tool, `timesheet_project`, and one command, `/hours`.

**Programs it runs.** Only to open a report or CSV it has just written, in your default app: `open` (macOS), `xdg-open` (Linux, WSL) or `cmd /c start` (Windows). The program names are fixed in the code; the only argument is the path of the file. On macOS, when the language is set to auto and no locale variable is set, it also runs `defaults read -g AppleLanguages` (and `AppleLocale` as a fallback) to learn your interface language. Nothing else is run.

**Environment variables it reads.** `HOME` / `USERPROFILE` (to expand `~` in the data folder and to show paths as `~/...`), `LC_ALL`, `LC_MESSAGES`, `LANG` (the language when set to auto), `TMPDIR`, `TEMP`, `TMP` (to skip scratch sessions in temporary folders). It reads no secrets, tokens or credentials.

**What it reads.** Its own files in the data folder, and the working folder and the first line of the first prompt of each session (the folder name is the default project name; the first line is the raw task title). Nothing else on your machine.

**What it writes.** Only inside the data folder (default `~/Documents/Timesheet`):
- `data/sessions/<session id>.json`: one file per session (time spans, project, task title); written through a temporary `.tmp` file that is then renamed (the `rename` call in `hooks/store.ts` is the host file API `$.fs.rename`);
- `data/titles.json`: the rewritten task titles;
- reports and CSV from `/hours report` and `/hours csv`: `<data folder>/<sanitized name>.html` or `.csv`. The folder is fixed by the setting, the name is built from the period and the project and has path separators and special characters replaced. Reports are static HTML (inline styles, no scripts); CSV is plain text, with cells that start with `=`, `+`, `-` or `@` quoted so a spreadsheet does not read them as formulas.

**What leaves your machine.** Nothing, except the optional title rewriting: the first line of the first prompt of a session (up to 600 characters) is sent to Claude Haiku through `$.model.complete`, with your own Claude account, once per session. Turn it off with "Rewrite task titles". The output of `/hours` goes into the current conversation like any command output, so Claude sees it. The mod makes no network requests of its own.

## Privacy

All data stays on your machine, in the data folder you choose. Nothing is sent anywhere by this mod.

The one exception is the optional task-title rewriting: the first line of the first prompt of a session (at most 600 characters) is sent to Claude Haiku through your own Claude account to produce a short title. This happens once per session, and again when you run `/hours` for up to 20 sessions that are still waiting for a title. It spends a few tokens each time. Sessions in temporary folders are skipped. Turn it off with the "Rewrite task titles" setting and titles are taken from the session as it is.

If the data folder is under `~/Documents` and iCloud "Desktop & Documents" sync is on, macOS will sync the data to iCloud. If you do not want that, set the data folder to another location.

## Languages

English, Ukrainian, Russian, German, French, Spanish, Brazilian Portuguese, Polish, Japanese, Simplified Chinese. Everything the mod shows is translated: pane, cards, status line, reports, CSV headers and file names. Translations other than English and Ukrainian were produced by a model; corrections are welcome as pull requests.

## License

MIT, see [LICENSE](LICENSE).

## Author

Stanislav Zubrytskyi
