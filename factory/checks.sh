#!/usr/bin/env bash
# BookIt's checks, the same as CI and AGENTS.md. Trial without Docker: the database tests are run afterwards on the results.
set -euo pipefail

bun install --frozen-lockfile
bun run typecheck
bun run lint
# Trial on Windows: two unit tests assume POSIX paths and file modes; they are skipped here and run afterwards.
bun run test:unit -t '^(?!.*(writes <BOOKIT_LOG_DIR>|creates private caller credentials without printing)).*$'
