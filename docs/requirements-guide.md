# Requirement authoring

Adapted from the goldberg-game repository.

## Select relevant requirements

Read [the generated index](requirements.md) first, then the full files in
[requirements/](requirements). The index does not replace acceptance criteria.

`Confirmed` means explicitly requested or approved by the owner, not
necessarily implemented. `Proposed` requires owner approval. `Deferred` is
intentionally out of scope; `Rejected` was declined. Never promote a proposal
without recorded approval.

## File format

One requirement per `docs/requirements/REQ-NNN.md`, filename equal to the ID:

```yaml
---
id: REQ-014
title: "Short searchable title"
summary: "A concise single-line description."
status: Proposed
source: "Who asked or proposed it, and when."
updated: "2026-12-12"
tags: [study, languages]
---
```

All fields are required and single-line; tags are unique lowercase
kebab-case words. Below the frontmatter write the requirement, observable
acceptance criteria and links to decisions. Choose the next unused ID.

## Generate and verify

```sh
npm run requirements:generate   # rewrite docs/requirements.md
npm run requirements:check      # fail if it is stale (runs in CI)
```

Commit the requirement files and the regenerated index together.
