# BookIt: working conventions

Read this before changing BookIt. It holds the engineering conventions; the rest of BookIt's guidance is in:

- `docs/product.md`: what BookIt is, who it is for, what comes first and what it must never do.
- `docs/guides/look-and-feel.md`, `docs/guides/user-experience.md` and `docs/guides/writing.md`: how BookIt looks,
  behaves and reads. Follow them for anything people see.

Each rule has a short ID (EN-1 and so on) so a review can name it.

## What BookIt is

A booking product for one made-up clinic, Acme Physio (`tenants/acme.json`). It is a demonstration product, used
only to test the Software Factory. Clients (patients) book, move and cancel their own sessions; clinic staff see and
export the clinic's bookings and change its settings.

## Stack

TypeScript (strict), Next.js App Router and React, Tailwind, PostgreSQL 17 with Drizzle, Zod for incoming values,
Nodemailer for mail, Pino for logs and optional Sentry for errors.

- **EN-1** Keep changes within this stack unless there is a clear benefit from replacing part of it.

## Commands

Bun 1.4.4 and Node 24. Use these, and make them pass before you finish:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run test:unit
```

Run `bun run format` before you commit. The database tests (`bun run test:integration`) use the database in
`BOOKIT_TEST_DATABASE_URL` when it is set, and otherwise start their own with Docker. There are no browser tests: the
Software Factory's AI tester and the owner try changes in a running copy.

## Where things go

- Pages and form actions: `src/app/`. Booking, account and staff logic: `src/server/`. Shared helpers: `src/lib/`.
  Database schema: `src/db/`, migrations in `drizzle/`. Clinic settings: `tenants/`. Scripts: `scripts/`. Tests:
  `tests/`.
- Messages people see after an action: `src/app/messages.ts`. Booking refusals and their wording:
  `src/server/bookings/errors.ts`. Add new ones there, in the same style, rather than writing text inline.
- Styles: Tailwind, with BookIt's own classes in `src/app/globals.css` (`button`, `button-secondary`, `notice`,
  `alert`). Reuse them rather than adding one-off styles.
- Every element a test needs gets a `data-testid`.
- **EN-2** Put changes in their existing homes, and update the clinic's user guide (`docs/user-guide/acme/`) when a change
  alters what clients or staff see or do.

## Coding rules

- Follow the existing names: hyphenated file names, `camelCase` functions, `PascalCase` components and types.
- Time: read "now" from the clock (`src/lib/clock.ts`), never `new Date()`, `Date.now()` or the database's own time
  (lint enforces it). Show times with `formatSlot` (`src/lib/time.ts`) in the clinic's time zone.
- Let unexpected failures reach the error handling, using `withoutQueryDetails` for database errors. Log with the
  shared Pino logger, with an event name and the request reference.
- The clinic's words: session and physiotherapist, not appointment or doctor.
- **EN-3** Reuse shared helpers and the patterns already here; delete what your change replaces. No features nobody
  asked for, no needless layers, no duplicated logic.
- **EN-4** Check who may see or change something on the server, not only by hiding links: a client only ever sees and
  changes their own bookings; only the clinic's staff see its bookings, exports and settings.
- **EN-5** Keep passwords, keys and private tokens out of code, images, logs, tests and fixtures. Never use real
  people's data or real email addresses: test addresses end in `.test`, and live databases, inboxes, logs or exports
  are never copied into tests, fixtures or evidence.

## Testing

- Vitest unit tests for calculations and validation; database tests for saved changes and requests that happen at the
  same time. Keep tests small: test what the change does, not the framework or the hosting. Use the fixed clock,
  repeatable fixtures and the local mail catcher.
- **EN-6** Prove each change with tests that fail without it and pass with it. Never delete, skip or weaken a test to get a change
  through; change one only where the agreed request changes what it checks.

## Data changes

Change `src/db/schema.ts`, generate the migration with `bun run db:generate`, read it, and apply it with
`bun run db:migrate`. Compose migrates before starting the app. Test on an empty database and on one that already has
bookings. Prefer changes the previous version of the app still works with.

- **EN-7** Ship each database change as a new, tested migration, and never edit one that has been applied. Say in the
  pull request what it changes in stored data and how it would be undone.

## Packages

Direct packages have exact versions in `package.json`, and `bun.lock` is the only lockfile.

- **EN-8** Add a package only for a gap the existing tools cannot fill, at an exact version with `bun.lock` updated,
  under a permissive licence (MIT, BSD or Apache-2.0) unless the owner accepts another.

## Pull requests

- The owner reviews and merges every pull request. BookIt is not deployed anywhere.
- Do not change `.github/`: it decides how checks run, and changes to it are the owner's.

## Examples

Do: add a booking refusal to the shared error list, and test it. Don't: copy its wording into several pages.

## Starter Pack rules

This repository uses the AI Product Delivery Starter Pack. Every change belongs to a case (for example CSV-42),
and every case has an approved scope. These rules apply to any assistant: Claude Code, Codex, Copilot or others.

## Before you change code

- Work from an assignment. Open its task file (`starterpack/cases/<case>/tasks/<assignment>.md`) or ask the
  engineer for it. Use the `starterpack-implementation-handoff` skill.
- Change only files under the assignment's allowed paths. If the work needs anything else, stop and return a
  partial result or a scope question. Never widen the scope yourself.

## While you work

- Make every approved example pass, and keep the "preserve" behaviour unchanged. Run the test command.
- Never put secrets, tokens, customer data beyond an account name, or restricted text in prompts, code, commits or
  logs.
- If your allowance runs out, stop, push what you have, and report `paused` with the branch. Never switch to a
  paid key or another account to finish.

## When you finish

- Commit on a branch named for the case, with these trailers:

  ```
  Case: CSV-42
  AI-Host: claude-code
  AI-Session: <session id, if shown>
  ```

- Open a pull request with the repository's template. Do not merge, approve or release: people do those.
- A verification must be done by someone other than the author, with the `starterpack-independent-check` skill.

## Software factory

`/factory run` builds every open GitHub issue labeled `zz-trial` through
intake → spec → build → gate → review → approve, one PR per issue, into the
`trial/zazencodes` branch. State is in `factory/jobs/` (gitignored);
`factory/bin/job` is its only writer. Checks: `factory/checks.sh`. Dashboard:
`cd factory && python3 -m http.server`, then open
http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
