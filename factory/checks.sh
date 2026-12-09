#!/usr/bin/env bash
# BookIt's checks, the same as CI and AGENTS.md. The database tests start their own PostgreSQL with Docker.
set -euo pipefail

bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run test:unit
bun run test:integration
