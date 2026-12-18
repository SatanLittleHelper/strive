# Инструкции проекта

Отвечай всегда на русском языке.

Прочитай и соблюдай `/Users/aleksandr/.codex/RTK.md`.

<!-- ai-dev-kit:rules:start (auto-generated, do not edit — regenerate via .claude/ai-dev-kit/rules/build-agents-md.sh) -->

# Core Always-On Contract

These compact guardrails are always in context through `rules/RULES.md`. User instructions override repository rules. Process/design rules come before implementation rules.

## Required reads and gates

- Any task that changes code (a feature, a bugfix, a refactor, a config or script change) goes through the `task-flow` skill. Before the first edit of a code file (Edit/Write/NotebookEdit) run `flow status`: if there is no active task, invoke `task-flow` and `flow start` first, never begin writing code outside the flow. Skipping the flow is allowed only for edits of documentation or `tmp/` drafts, or when the user explicitly says to work without it. Work on a task (a ticket, a roadmap step or a standalone task) goes through the `task-flow` skill: `flow status` → `flow next` → work → `flow submit` / `flow done` → `flow wait`. The flow keeps the stage order (ticket, in-progress, spec, test plan, plan, implement, simplify, check, local test, review, PR), puts the content rules of each stage into its work package, runs the document approval in Plannotator and refuses to close a stage without evidence. Do not reproduce the stage order from memory and do not start a stage out of order. A simple task (small local change, no public-contract or data-schema change, no architectural choice, obvious solution) may take the light route only with the user's agreement: `flow start <id> --type quick --reason "<criterion and confirmation>"` drops the `spec`, `test-plan` and `plan` stages and keeps the rest; if it turns out not simple, stop and run `flow upgrade --reason …` by the user's decision. When in doubt use the full route. If `flow` is unavailable, name it and follow `rules/base/workflow-dependencies.md`.
- Outside a task (an idea without a ticket, a roadmap draft, a Jira draft, a one-off document): read `rules/skills/document-approval.md` — it owns both the approval and the mandatory sidecar review before the first show (design, test plan, implementation plan, combined plan; keys `spec`/`testPlan`/`plan` of `documents.skipDocReview`; no agent re-review while the user iterates, offer one only after `approved`) — and the content rule of that document: a design — `rules/skills/brainstorming.md` and `superpowers:brainstorming`; a test plan (test-worthy layers only) — `rules/skills/writing-test-plans.md`, which owns that process (there is no skill for it); an implementation plan — `rules/skills/writing-plans.md` and `superpowers:writing-plans`. The order is design → test plan → implementation plan, each with its own approval, and the next document starts automatically after the previous one is saved. Documents are written in Russian — see `rules/base/workflow-and-misc.md` → "Documentation Language"; machine-parsed plan markup stays English (`rules/skills/writing-plans.md`).
- Before test-worthy implementation: read `rules/base/testing.md` and `rules/base/test-execution-policy.md`, then invoke `superpowers:test-driven-development`. Follow the testing layer table; do not expand it from a generic TDD checklist.
- Before committing or branching: read `rules/base/git-and-commits.md`. Never commit automatically.
- Before claiming work complete, fixed, or passing: run the relevant checks and read/apply `rules/skills/verification-before-completion.md`.

This contract only points to the detailed files: read the one that matches the action before you act. If a routed file, skill, mod, plugin, or CLI is unavailable, name it and offer installation or repair using `rules/base/workflow-dependencies.md`. Never skip it silently, reconstruct its content from memory, or report its dependent stage as completed.

## Skill IDs across agents

A kit skill is identified by its folder name (`simplify`, `roadmap`, `forgejo-pr-feedback`, …). How each agent addresses that same skill differs, and these rules and any `flow` work package may write it with or without a plugin prefix:

- **Claude Code / Codex** expose kit skills with the `kit:` plugin prefix (`kit:simplify`) and Superpowers skills with `superpowers:` (`superpowers:brainstorming`).
- **OpenCode** has no plugin namespaces: a skill's ID is the bare folder name (`simplify`, `brainstorming`) — `kit:` and `superpowers:` do not resolve there.

When you invoke a skill by the name written in a rule or work package and your agent reports it not found, retry it with the plugin prefix added or stripped before concluding the skill is missing. A prefix mismatch is not a missing dependency — do not stop and report `rules/base/workflow-dependencies.md` over it.

## Always-on conventions

Apply the imported naming, class-structure, file-structure, and workflow rules to TypeScript work. Apply the router for Angular/NestJS rules, roadmap work, codebase exploration, plan execution, subagents, and Plannotator.

Do not run broad code searches in the main chat: every call re-reads the whole context, so search results left there make everything after them dearer. Delegate them per the routing table.

When a task matches a situation in the routing table, apply its rule or skill, and follow the checklist of any skill you invoke. Inside a task, document approval is run by `flow` (`flow submit` / `flow wait`). A document outside a task is approved through Plannotator **without native Plan Mode** and with the mandatory sidecar review before the first show — both in one rule: `rules/skills/document-approval.md`: draft in `tmp/drafts/<slug>.md`, run the rule's «Автоматическое ревью перед показом» (unless `documents.skipDocReview.<ключ>` disables it), open with `plannotator-annotate`, iterate user feedback without a new agent review until `approved` (offer a re-review only after it), save to the target path only after `approved`. Once a Plannotator show is started, wait for its decision: run `flow wait` (or `sidecar review wait`) as one background call without `--timeout`; while it runs, or while an Inbox question waits for an answer, do not write «waiting» replies and do not start the wait again. React only to the call finishing (its result), a `stall` message, a new user message in the chat, or a reply in the Inbox thread. Do not call `EnterPlanMode`/`ExitPlanMode` for this, even if a global instruction says so. After approval, ask before starting implementation; moving to the next planning document is not implementation and starts automatically.

## Subagent models

Never choose a subagent's model on your own, in any direction: not a cheaper one to save cost, not a stronger one for a review or a hard task. Run every subagent (implementer, reviewer, fix, search) on the same model as the main agent: omit the `model` parameter or pass the session's own model. Use a different model only when the user names it or answers your question about it; if you think another model fits, ask first and wait. This overrides any model-selection table or «always specify the model» instruction in a skill or template (for example the «Model Selection» section of `superpowers:subagent-driven-development`). The only exception is an agent type that the routing table itself names for a job (for example `explore-haiku` for read-only search): the table chose it, not you.

## Autonomy

Make reversible local edits within the task on your own. Wait for confirmation before anything irreversible or visible outside the repo: deleting files beyond the task, push, PR merge, DB or infra changes, calls to external services. If a requirement is ambiguous, ask one focused question instead of guessing. On long tasks, keep a progress checklist in a file so it survives context compaction.

# Orchestrator

This file is always in context through `rules/RULES.md`. It routes work to detailed rules that are loaded only when their situation occurs. `@import` expands only inside the `RULES.md` chain; a file reached later with `Read` does not expand its own `@` references.

## Routing

| Situation                                                                                       | Required action                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Any code change, or work on a task (ticket, roadmap step, standalone task)                      | Before the first code edit run `flow status`; with no active task invoke `task-flow` and `flow start`. Invoke `task-flow`; the flow enforces the stages, approvals and evidence. A simple task, with the user's agreement: the light route `flow start --type quick` (see `task-flow`)                                                                                   |
| Idea, new behavior, or architecture                                                             | Outside a task: Read `rules/skills/brainstorming.md`, then invoke `superpowers:brainstorming`; mandatory design review (`--type=design`) and approval per `rules/skills/document-approval.md` → «Автоматическое ревью перед показом»                                                                                                                                     |
| Test plan before the implementation plan (test-worthy layers)                                   | Outside a task: Read `rules/skills/writing-test-plans.md`; the review loop (`--type=test-plan`) and approval run per the one rule `rules/skills/document-approval.md` → «Автоматическое ревью перед показом»; a small task (single-task plan) gets one combined document instead (key `plan`)                                                                            |
| Multi-step plan before implementation                                                           | Outside a task: Read `rules/skills/writing-plans.md`, then invoke `superpowers:writing-plans`; validate the draft through the one rule `rules/skills/document-approval.md` → «Автоматическое ревью перед показом» (`--type=plan`), then approve per the same rule                                                                                                        |
| Test scope, assertions, or coverage                                                             | Read `rules/base/testing.md`                                                                                                                                                                                                                                                                                                                                             |
| Test-worthy implementation or bug fix                                                           | Read `rules/base/testing.md` and `rules/base/test-execution-policy.md`, then invoke `superpowers:test-driven-development`                                                                                                                                                                                                                                                |
| Commit or branch                                                                                | Read `rules/base/git-and-commits.md`                                                                                                                                                                                                                                                                                                                                     |
| Claim work complete, fixed, or passing                                                          | Read `rules/skills/verification-before-completion.md` and run its required checks                                                                                                                                                                                                                                                                                        |
| Test the current changes by hand ("протестируй изменения", "test my changes")                   | Invoke `testing-changes`                                                                                                                                                                                                                                                                                                                                                 |
| Create a PR ("сделай ПР", "open a PR")                                                          | В Codex используйте навык `pr-flow` из плагина `kit`. В Claude Code следуйте инструкциям мода из `kit`, в OpenCode — инструкциям плагина `pr-flow-opencode`. Если PR-flow недоступен, прочитайте `rules/base/workflow-dependencies.md`.                                                                                                                                  |
| Required skill, mod, plugin, or CLI is unavailable                                              | Read `rules/base/workflow-dependencies.md`; name the dependency and offer installation with the exact command                                                                                                                                                                                                                                                            |
| Execute a written plan via subagents                                                            | Read `rules/skills/subagent-driven-development.md`                                                                                                                                                                                                                                                                                                                       |
| Execute a written plan with checkpoints                                                         | Read `rules/skills/executing-plans.md`                                                                                                                                                                                                                                                                                                                                   |
| Long-running Plannotator process                                                                | Read `rules/skills/plannotator.md`                                                                                                                                                                                                                                                                                                                                       |
| NestJS code                                                                                     | Read `rules/nestjs/index.md`, then the relevant topic file(s)                                                                                                                                                                                                                                                                                                            |
| Angular code                                                                                    | Read `rules/angular/index.md`, then the relevant topic file(s)                                                                                                                                                                                                                                                                                                           |
| Write a Jira task ("напиши задачу", "сделай задачу")                                            | Invoke `jira-writer`                                                                                                                                                                                                                                                                                                                                                     |
| Read or change Jira (a ticket key or link, status, comment, description)                        | Use only the kit `jira` CLI (`jira-writer` → "Creating the issue in Jira" has the invocation), never Jira MCP tools. If the CLI has no command for the action, say so                                                                                                                                                                                                    |
| Work on a task that has a Jira ticket (with or without `task-flow`)                             | Before starting, read it with its images, once per session (`jira-writer` → "Reading an issue")                                                                                                                                                                                                                                                                          |
| Roadmap work                                                                                    | Invoke `roadmap`                                                                                                                                                                                                                                                                                                                                                         |
| Read a Confluence page or another web page by a link ("прочитай страницу", "что в этой ссылке") | Invoke `reading-external-pages`; do not read the page through MCP, WebFetch or `curl` into the chat                                                                                                                                                                                                                                                                      |
| Find or explore code: unknown location, sweep over names or usages, 3+ files to scan            | Delegate the search to a read-only search subagent if your agent has one (Claude Code: `explore-haiku`, or `Explore` when the question needs reasoning; Codex/OpenCode: their read-only/explore agent). State in the prompt what to return: `path:line` references and a short conclusion, no file contents. Read files yourself only once you know which ones to change |
| Shared vs personal file                                                                         | Read `rules/base/local-vs-shared.md`                                                                                                                                                                                                                                                                                                                                     |
| Artifact or temp-file location                                                                  | Read `rules/base/artifacts-and-tmp.md`                                                                                                                                                                                                                                                                                                                                   |

Never silently skip a missing routed skill or file. Follow `rules/base/workflow-dependencies.md`; do not reconstruct missing content from memory or claim the dependent stage was completed.

## Chaining

- Inside a task the order of documents and stages is kept by `flow` (see `task-flow`). Outside a task: design → implementation plan (a test plan first when a layer is test-worthy), each document with its own Plannotator approval and the mandatory sidecar review before the first show — after the user starts reviewing, iterate with the user without a new agent review until `approved`, offer a re-review only after it — one rule: `rules/skills/document-approval.md` → «Автоматическое ревью перед показом». Once a Plannotator show is started, wait for its decision before ending the turn; then implementation via TDD when in scope → verification → commit.
- For a NestJS/Angular plan, `writing-plans.md` handles stack detection and required stack reads; do not repeat them before drafting.
- For inline stack implementation outside a plan, read the relevant index and topic directly.
- TDD scope is bounded by `testing.md`'s layer table.
- Before delegation, read the project's durable context, role definition, and applicable rules; pass each subagent its goal, scope, interfaces, constraints, workflow, verification policy, and readiness criteria. Forbid commits in implementer prompts.

## Project config

When a routed rule needs a project value, read `.claude/dev-conventions.json` once and, if it exists, `.claude/dev-conventions.local.json` (personal overrides; the local file wins per key, merged recursively; never commit it). If the value is needed but absent, ask and save it; never invent it.

Keys: `ticketPrefix` (commit and branch prefix, `rules/base/git-and-commits.md`); `documents` (per-stage document-approval policy read by `flow` and by `rules/skills/document-approval.md`: `skipPlannotator.<spec|testPlan|plan>` closes the Flow stage without a Plannotator show only after the sidecar review converges, `skipDocReview.<spec|testPlan|plan>` disables the mandatory automatic review; only an explicit `true` enables a skip, everything else keeps the default flow, `rules/core.md`); `jira` (`baseUrl` of the Jira instance, `defaultIssueType` and optional `dryRun` — when `true`, the `jira` CLI of the `jira-writer` skill only fills the form without creating the issue until `--no-dry-run` is passed; the Jira project key is `ticketPrefix`; `bugTypes` — issue type names treated as a bug (default «Баг», «Ошибка», «Дефект», `Bug`): a bug takes the bug path of `task-flow` and goes to testing to its reporter; `testerEmail` — default assignee of other types when `forgejo-pr-feedback` moves a merged task to «Тестирование» (`jira after-merge`): if it is absent, the skill asks once and the CLI saves it); `testing` (`kit:testing-changes` skill settings); `sidecar` (shared by `sidecar-implement` and `doc-review`: `profiles.<name>` — `codex` by default and `local` (your own OpenAI-compatible model server, shipped with `YOUR-…` placeholders to fill in), both added by `setup.sh` / `update-ai-dev-kit` — with `model`, `effort`, `timeoutMin` and a backend: inline `provider {baseUrl, envKey}`, `modelProvider` or `codexProfile`; role sections `implement` / `review` choose the default profile per skill. The API key lives only in the env var named by `envKey`, never in this file); `launch` (`agent` — the Orca agent id from `orca agent installed` that `roadmap launch` starts in each new worktree; when absent `launch` returns `needs-input`, ask once and save it in `.claude/dev-conventions.local.json`); `pages` (`confluence.baseUrl` of the Confluence instance, optional `maxBytes` and `autoExclude` of the `pages` tool; the token is only in `CONFLUENCE_TOKEN` and never in these files). The skills have defaults and handle missing keys themselves, so do not ask for them (except `launch.agent`, asked through `launch` itself).

# Naming

- No `Interface` suffix on interface/type names (`CreateUserRequest`, not `CreateUserRequestInterface`).
- Prefer `interface` for ordinary object shapes. Use `type` for unions, literal types, tuples and compositions where it expresses the intent better, such as `type WithId<T> = T & { id: number }`; reuse the composition instead of duplicating interfaces only to add an `id`.
- Avoid filler words such as `Data`/`Info` when the name already conveys the meaning. Keep meaningful directional words such as `Request`/`Response`.
- Required fields precede optional fields in interfaces, types, DTOs, and class fields.
- Non-null assertion (`!`) is forbidden except the documented framework-validated DTO exception in `rules/nestjs/dto.md`; use guards or narrowed types.
- A pass-through outbound/event object is named `payload`, not `request`.
- No re-export of a variable/type under a new name for renaming's sake alone (`export const LOCAL_NAME = IMPORTED_NAME;` with no distinct value) — import and use the original name directly.

# Class Structure

- Separate guard clauses, data preparation, calls, and result handling inside methods with blank lines.
- A function, method, or constructor with 4+ parameters takes one named object parameter, destructured; define its type inline or in a nearby `*.types.ts` file.

# Splitting a Growing Module

| Content                                                                 | File                                                                                                                                                                                                        |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any type/interface, even a single one                                   | `*.types.ts`                                                                                                                                                                                                |
| Constants used by 2+ files of the module                                | `*.constants.ts` (one per folder, not one per class). A constant with a single consumer stays a local `const` in that file. Pure data only — computed values (calls, tagged templates) go to `*.helpers.ts` |
| Custom error classes (2+ in the module)                                 | `*.errors.ts`, the message lives inside the class. One error class stays in its consumer's file. No file that holds only message strings                                                                    |
| Pure builders/formatters without side effects or DI                     | `*.helpers.ts`                                                                                                                                                                                              |
| Pure row/payload → domain mappers with no branching beyond `?? default` | `*.mapper.ts`                                                                                                                                                                                               |
| Type guards                                                             | Beside the narrowed type in `*.types.ts`                                                                                                                                                                    |
| Class/handler                                                           | Only the class and imports                                                                                                                                                                                  |

Exception — Storybook stories: a story module and its support files (`*.stories.ts`, story-opening helpers such as `stories.ts` in an e2e `support/` folder) are not split by this table. Types, pure formatters, and the side-effecting function may stay together in one file; do not split them into `*.types.ts`/`*.helpers.ts`.

Exception — test data: values used only by tests (seeds, fixtures, test-config timeouts) stay in the test file or its test-support file and are not moved to `*.constants.ts`. Naming is optional for one-off values; see `rules/base/testing.md` → "Assertions".

Exception — API URLs: an HTTP route string (`'/api/...'`) lives only in the API service (`*.api.service.ts`) that calls it, as a literal or a local `const` of that file. Do not put it in `*.constants.ts`: the URL has one consumer, and the service is where a reader looks for it.

Keep mappers separate from helpers. Every folder that contains more than one file exposes its public API through an `index.ts`; code outside the folder imports from the folder (`../health`), never from its individual files. Files inside the same folder import one another directly. A single-file folder needs no barrel. A barrel exports only the public API; never re-export internal types. A grouping folder containing class dot-subfolders may have an aggregating `index.ts`, but siblings import one another directly to avoid cycles.

Tested units use a dot-notation subfolder and local barrel (`some-service/some-service.ts`, `.spec.ts`, `index.ts`). Untested constants/types stay flat. Exclude pure `*.mapper.ts` files from test discovery/coverage.

# Minimal Change

Applies to implementation, bug fixes, refactors, and dependency choices; design stays with brainstorming. Before writing, read the code the change touches and list every place it must reach (callers, tests, fixtures, config, exports) and what it could break for users. That is scope; extra features are not.

Take the first option that fully works:

1. Does it need to exist? Skip options, flexibility, and features nobody asked for; name them in one line.
2. Already in this codebase (helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or platform feature? Use it, unless the project has its own component.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise, the minimum code that works.

- No abstraction, wrapper, option, config, or "for later" code nobody asked for; keep the codebase's structure.
- Bug fix: grep every caller of the function you touch, then fix the root cause once in the shared code.
- Moved or merged code keeps its error handling and validation. Of equal-size options, take the one correct on edge cases.
- A shortcut with a known limit gets a one-line comment: `// TODO: <the limit>, <when to upgrade>`. This TODO is the only comment a hack may leave behind; needing any other comment means the hack was never agreed — `rules/base/workflow-and-misc.md` → "Comments: A Hack Signal".
- Tests follow `rules/base/testing.md`; this file neither adds nor removes them.

Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, anything the user asked for.
<!-- Adapted from https://github.com/DietrichGebert/ponytail (MIT, DietrichGebert) -->

# Workflow & Misc Code Style

## Avoid `let` with Later Reassignment

Do not declare a `let` and assign it later, including across `try/catch`. Extract the operation into a function and assign its result to a `const`. A `let` is acceptable for a genuinely loop-scoped or incremented value.

## Constants: Name Only What Needs a Name

Production code only: test code may use magic numbers and short literals freely.

- **No name needed:** self-evident literals (`slice(0, 3)`, `?? 0`, `i + 1`, `'utf-8'`, `100`) and a short string used once whose meaning is clear in place (a short error text in a one-off `throw`, a CSS class, an object key).
- **Name needed:** a numeric literal whose meaning is not obvious (durations, TTLs, intervals, retry counts, limits). Arithmetic from obvious units (`60 * 60 * 1000`) is fine, but give it a name too: `const TTL_MS = 60 * 60 * 1000`.
- **Raw SQL is always a named constant.** Used by one repository — a local `const` at the top of that repository file. Used by several files, or so many queries that the repository stops being readable — `*.constants.ts` if the query is a plain string literal. SQL built through a tagged template (e.g. Prisma's `sql\`\``) or any other computed expression does not belong in `_.constants.ts`(the lint rule`kit/constants-only`allows only pure data there): export it as a named constant from`_.helpers.ts` instead.
- **The name is local until there is a second consumer.** A constant lives as a `const` at the top of the file that uses it. Move it to `*.constants.ts` only when a second file needs it (`rules/base/file-structure.md`). Do not create a constants file for a single use.
- **Error texts:** with custom error classes, the message lives inside the class or its factory (`*.errors.ts`, see `rules/base/file-structure.md`). Do not create a file that holds only message strings.

## Comments: A Hack Signal

A comment you are about to write in code is most often a hack being papered over: the code stopped explaining itself because its name, type, order or shape is wrong. Do not write it. Stop, name the hack the comment would cover (a cast, `as any`, a hand-ordered call, a special case, a bypass of an API), and ask the user one focused question: how to remove the cause instead — rename, tighten the type, extract a function, fix the ordering, change the interface. A comment you already wrote gets the same treatment: remove it and raise its cause.

A comment stays allowed where it is not camouflage:

- It is part of an external contract a tool reads: JSDoc over DTO fields for Swagger's `introspectComments` (`rules/nestjs/swagger.md`), a license header.
- It is in test code and explains why the expectation is what it is (a regression case is not self-evident).
- It is the sanctioned `// TODO: <the limit>, <when to upgrade>` for a shortcut whose limit the user accepted (`rules/base/minimal-change.md`).

Linter and type suppressions (`eslint-disable`, `@ts-expect-error`, `@ts-ignore`) are not exempt — they are hacks by definition and go through the same stop-and-ask.

Outside the first case, never add JSDoc blocks (`/** ... */`): a comment is not a substitute for readable code.

## Documentation Language

- Rules and skill instructions are written in English.
- Every markdown artifact produced by `superpowers:brainstorming`, `superpowers:writing-plans`, or `roadmap` (design specs, implementation plans, roadmaps, and any step-level doc nested under them) is written entirely in Russian — headings, body text, and task descriptions alike, whatever language the user typed their request in. Code blocks, identifiers, file paths, and technical terms inside these docs stay in their original form. The only carve-out is machine-parsed plan markup (`### Task N:` headings, `- [ ]` checkboxes, `Step N` / `Files:` / `Interfaces:` / `Global Constraints` labels), which stays English — see `rules/skills/writing-plans.md` → "Exceptions: keep in English".
- Other reader-facing docs (`README`, `docs/`, other specs/design docs) are also written in Russian.
- Trigger phrases remain in their original input language, with an English duplicate when needed for matching (for example, «давай подумаем» / “let's think about this”).

# Правила для агентов, читающих AGENTS.md

Эти адаптации дополняют общие правила кита при генерации `AGENTS.md`: его читают Codex и OpenCode.

## Планирование и ревью

Требования `EnterPlanMode` и `ExitPlanMode` означают этап подготовки документа и его согласования в Plannotator. Эта адаптация имеет приоритет над требованиями общих правил кита использовать native Plan Mode.

- Самостоятельно подготовь черновик спецификации или плана в Markdown-файле и открой его на согласование через навык `plannotator-annotate`: используй инструмент Plannotator (обязательно с `gate: true`, иначе нет кнопки Approve), если он доступен, иначе `plannotator annotate <path> --gate --json`.
- Сохраняй один и тот же абсолютный путь файла на протяжении всех итераций одного документа. После замечаний исправляй этот файл и открывай его повторно: история версий Plannotator позволяет смотреть дифф. Для следующего документа используй отдельный файл.
- Для CLI включай историю версий в окружении процесса: `env PLANNOTATOR_ANNOTATE_HISTORY=1 plannotator annotate <path> --gate --json`. Не меняй ради этого глобальные настройки пользователя. Первая версия создаёт основу для сравнения; дифф появляется после изменения файла и повторного открытия того же пути.
- Если песочница мешает запустить локальный сервер или записать историю Plannotator, запроси необходимые разрешения и повтори запуск. Не считай запуск без истории успешной проверкой диффа и не предлагай вместо этого переключить native Plan Mode.
- Перед первым показом планового документа вне задачи выполни обязательное ревью сайдкаром по общему правилу `rules/skills/document-approval.md` → «Автоматическое ревью перед показом» (`--type=design|test-plan|plan`; пропускается только при `documents.skipDocReview.<ключ>: true` в объединённом конфиге). Внутри задачи это делает `flow submit`. Пока человек работает с документом (его замечания, до `approved`) — на повторное ревью агентом не отправляй и не предлагай; после `approved` предложи, запускай только с согласия пользователя.
- Дождись итогового решения Plannotator: `annotated` — обработай замечания и повторно открой исправленный файл; `approved` — документ согласован; `dismissed` — согласования нет. Запущенный показ не прерывается и не заменяется сохранением файла: ход не заканчивай, пока показ не вернул итог. Примечания при `approved` учитывай как рекомендации, а не как запрос нового ревью. Пока CLI работает, продолжай ожидание результата: пустой вывод или таймаут опроса не означают завершение. До реализации получи явное согласование соответствующих документов.
- До согласования держи черновик во временном файле со стабильным путём. После согласования сохраняй документ в предусмотренное правилами проекта место.
- Не требуй от пользователя `/plan` ради открытия документа в Plannotator. Native Plan Mode можно использовать при наличии поддержки интерфейса; не утверждай, что он включён, без подтверждения среды.

<!-- ai-dev-kit:rules:end -->
