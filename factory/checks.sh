#!/usr/bin/env bash
# BookIt's checks, the same as CI and AGENTS.md. Trial without Docker: the database tests are run afterwards on the results.
set -euo pipefail

bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run test:unit
