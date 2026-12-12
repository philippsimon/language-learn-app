# GitHub Pages delivery

- Status: Accepted (workflow); enabling Pages is up to the owner
- Date: 2026-12-12
- Related requirements: REQ-009, REQ-010
- Approval evidence: Owner request to adapt the goldberg-game workflow (project thread, 2026-12-12).
- Supersedes / superseded by: None

## Context

goldberg-game uses one workflow (`.github/workflows/pages.yml`) with the
official `configure-pages`, `upload-pages-artifact` and `deploy-pages`
actions. It runs typecheck, tests and the requirements check before building,
so a broken commit is never deployed, and builds with a relative base.

## Decision and rationale

Same workflow and actions, adapted:

- Checks are `npm run typecheck` (vue-tsc), `npm test` (Vitest) and
  `npm run requirements:check`; there is no map step.
- The relative base (`./`) is set in `vite.config.ts`.
- Pull requests to `main` also run the checks and build, without deploying.

## Consequences

- Publishing starts when "GitHub Actions" is selected under Settings → Pages →
  Source and a commit lands on `main`. The page is public to anyone with the address.
- The page collects no data and has no accounts.
