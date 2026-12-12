# Storage: localStorage plus JSON file

- Status: Accepted
- Date: 2026-12-12
- Related requirements: REQ-001, REQ-002
- Approval evidence: Owner request: static page, progress in browser memory,
  download and upload of the status (project thread, 2026-12-12).
- Supersedes / superseded by: None

## Context

No server, no accounts. Progress for ~700 words × up to 5 languages is well
under 1 MB of JSON.

## Options

1. **localStorage (chosen).** Synchronous, simple, ample for this size.
2. **IndexedDB.** Async API and more code; only needed for much larger data.

## Decision and rationale

One versioned JSON document (`version: 1`) under the key
`language-learn-app:state`, written on every change. Export wraps it as
`{ "app": "language-learn-app", "exportedAt", "state" }`; import checks the
marker and version, validates every field and drops malformed entries, then
replaces the state after a confirmation dialog.

## Consequences

- Clearing site data deletes progress; the app tells users to download a backup.
- A future format change must bump `version` and add a migration.
