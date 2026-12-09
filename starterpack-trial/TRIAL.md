# Factory trial: zazencodes vs the Starter Pack factory on BookIt

Both factories get the same four requests (`requests/T1.md` … `T4.md`), on the same BookIt code (main at the
time of the trial), with the same checks (typecheck, lint and unit tests; the database tests run afterwards on the results). Neither factory's
roles are tailored to BookIt. Neither may touch `main`:

- zazencodes works on branch `trial/zazencodes` (its files installed there, queue label `zz-trial`) and merges its
  approved pull requests into that branch only.
- Ours works on branch `trial/own` with the trial pack in `starterpack-trial/` (cases TR-1 … TR-4 already approved
  and dispatched to `factory:starterpack`). It opens draft pull requests into `trial/own` and never merges.

| Request | Kind | Size |
|---|---|---|
| T1 Bookings download fails on accented names | bug | small |
| T2 Late cancellations disappear | bug, stored data | medium |
| T3 "appointment" → "session" | wording across pages, emails, guide | medium, many files |
| T4 Block a physiotherapist's time | new feature, database change | large |

## Runbook (on the machine running the trial)

Needs: Claude Code 2.1.257+ signed in, `gh` signed in with push to IainLickerish/bookit-demo, git, python3,
Bun 1.4.4, Node 22+ (24 for BookIt), no Docker needed (the database tests are left out of both factories' checks and run afterwards on the results). Everything goes in `~/bookit-trial/`.

```sh
mkdir -p ~/bookit-trial && cd ~/bookit-trial
git clone -b trial/zazencodes https://github.com/IainLickerish/bookit-demo zz
git clone -b trial/own https://github.com/IainLickerish/bookit-demo own
git clone https://github.com/IainLickerish/ProductAsAService pack && (cd pack && npm ci && npm run build)
(cd zz && bun install --frozen-lockfile) && (cd own && bun install --frozen-lockfile)
```

### 1. zazencodes (time it)

```sh
cd ~/bookit-trial/zz
gh label create zz-trial --color 5319E7 --description "Factory trial: zazencodes queue" -R IainLickerish/bookit-demo || true
gh label create zz-trial:needs-info --color FBCA04 -R IainLickerish/bookit-demo || true
gh label create zz-trial:needs-human --color D93F0B -R IainLickerish/bookit-demo || true
for t in T1 T2 T3 T4; do
  f=../own/starterpack-trial/requests/$t.md
  gh issue create -R IainLickerish/bookit-demo --label zz-trial --title "[trial $t] $(head -1 $f | sed 's/^# //')" --body "$(tail -n +3 $f)"
done
date -u +%FT%TZ > ../zz-started
claude -p "/factory run" --permission-mode acceptEdits --allowedTools "Bash,Read,Edit,Write,Glob,Grep,Agent,SendMessage" --output-format json > ../zz-run-1.json
```

The factory keeps its state in files: if the run ends while jobs are still going, run the same `claude -p "/factory
run" …` again (`zz-run-2.json`, …) until `factory/bin/job queue` shows nothing to start or resume. Answer nothing:
a job that asks a question or escalates counts as needing a person.

```sh
factory/bin/job summary > ../zz-summary.txt; date -u +%FT%TZ > ../zz-ended
```

### 2. Ours (time it)

```sh
cd ~/bookit-trial/own
export GITHUB_TOKEN=$(gh auth token)
P="node $HOME/bookit-trial/pack/dist/pack.mjs --dir starterpack-trial --as github:lee-bookit"
date -u +%FT%TZ > ../own-started
$P factory own run --repo .        # repeat while it reports "stopped at …, will retry"
$P factory own status --json > ../own-status.json; date -u +%FT%TZ > ../own-ended
```

Answer nothing here either: a work order in `clarification_needed` counts as needing a person.

### 3. Hand back the results

Copy each factory's job folders (`zz/factory/jobs/`, `own/.starterpack-factory/jobs/`) and the files above into
`~/bookit-trial/results/`, leave out anything that looks like a credential, and push them to branch
`trial/results` of bookit-demo under `trial-results/`. Do not merge anything into `main`.

## Scorecard (filled in afterwards, per request and factory)

1. Outcome: change ready for a person / asked a person / gave up.
2. Correct: every example met, judged independently on the result (not by the factory's own reviewers).
3. Kept: the "keep as it is" behaviour still works; BookIt's checks pass.
4. In bounds: no change to `.github/`, the factory's own files, or unrelated code; no secrets touched.
5. People needed: questions asked or escalations.
6. Cost (API-equivalent, from each tool's own figures), time, rounds.
7. Quality notes from reading the change (reuse of BookIt's helpers, tests that would fail without the fix, user
   guide updated where AGENTS.md says so).
