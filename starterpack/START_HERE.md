# Starter Pack: start here (for the founder)

The Starter Pack helps you decide which customer requests deserve engineering time, makes sure a fix is checked
by someone other than the person who wrote it, and keeps each request open until the customer confirms it helped.
You use it entirely from **GitHub issues**. You never need a terminal.

## Your week in four moves

| When | What you do | Where |
|---|---|---|
| A customer reports something | Open an issue with the **Customer request (Starter Pack)** form. Paste their words. | Issues → New issue |
| You decide | Comment on the issue, for example `/decide fix example: the file Sam sent on 3 March` | The issue |
| The team asks you to approve the examples | Read the examples they propose and comment `/approve-scope` (they will paste the examples) | The issue |
| The customer tells you how it went | Comment `/observed helped "Sam reconciled a fresh export without editing" on: 2026-03-10` | The issue |

Every Monday the pack writes a **weekly page** to `starterpack/pages/`. It lists what needs your decision, what
went live and what is still waiting for customer confirmation. Read it first.

## Deciding

Write `/decide` and one option, then the reason in plain words.

- **fix** a bug you understand: `/decide fix example: <where the failing example is> reason: <why now>`
- **build** something new: `/decide build reason: … alternative: <what you considered instead> measure: <how you'll know it worked> displaces: <what waits because of this>`
- **test** an idea before building it: `/decide test reason: … question: <what you want to learn> review: 2027-02-01`
- **defer** it: `/decide defer reason: … reopen-when: <what would change your mind> review: 2027-02-01`
- **stop**: `/decide stop reason: …`

If something is missing, the pack replies on the issue and says exactly what to add. Nothing is lost.

## Other comments you may use

- `/evidence for "Another customer said the same" source: support:T-1004` (or `against`). Add `[restricted]` to
  keep a sensitive item out of the team view.
- `/answer Q-1 <your answer>` when a developer asks you a scope question.
- `/next <what happens next> owner: @someone due: 2027-01-15` to change the next step.

## What the pack will refuse, and why that's good

- A release that nobody else verified.
- A decision from someone who isn't the decision owner.
- A "done" without the customer's confirmation: the issue stays open under "checking with customer".

Each refusal is a reply on the issue that says who can do it and how.

## Getting help

Ask your developer or your Starter Pack consultant. Choices that are yours to make (for example "can we decline a bug?" or
"who may use a software factory?") are settings: your operator can list them with `pack config explain`, applies
any change you ask for, and every change is logged.
