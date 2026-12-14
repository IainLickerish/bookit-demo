# Permissions checklist (operator, at installation and at handover)

Tick each line for the customer's repository and work tool. The pack's runner never needs more than this.

## Repository

- [ ] AI-assisted work happens on **scoped branches** (one per case), never on the default branch.
- [ ] **Merge is human-controlled**: branch protection requires a human review on the default branch.
- [ ] **Release is human-controlled**: only the release owner can run the release workflow or deploy.
- [ ] The `pack check` status is installed in **advisory** mode. A repository admin decides whether to make it
      required, and on which branches and paths.
- [ ] The Starter Pack workflow token has only `contents: write` (case files), `issues: write` (replies, labels)
      and `statuses: write` (advisory check).

## Secrets

- [ ] **No secrets in prompts or logs.** AI assistants are told so in `AGENTS.md`; CI logs are checked once.
- [ ] Work-tool credentials (`GITHUB_TOKEN`, `JIRA_EMAIL`, `JIRA_API_TOKEN`) are in the host's secret store,
      never in `pack.config.yaml`, case files or exports.
- [ ] No model API key is configured unless the customer enabled a capped paid route for a stage
      (`ai_routes.<stage>.api_cap`), and its billing owner is named.

## People and agents

- [ ] Every person in `pack.config.yaml` has only the roles they need. Leavers are marked `revoked: true`.
- [ ] Every AI agent is listed under `agents` with its skill. Agents can only propose.
- [ ] The consultant's access is time-limited and removed at handover.
