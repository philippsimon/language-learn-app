# Word list and translations

- Status: Accepted (source); translation review open
- Date: 2026-12-12
- Related requirements: REQ-007
- Approval evidence: Owner request naming the Goethe-Zertifikat A1: Fit in
  Deutsch 1 word list PDF and the five target languages (project thread, 2026-12-12).
- Supersedes / superseded by: None

## Context

The owner named <https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A1_Fit1_Wortliste.pdf>
(© Goethe-Institut 2024, 2nd edition). It contains about 650 entries in an
alphabetical list (with example sentences) and 18 word groups (numbers,
months, jobs, family, ...).

## Decision and rationale

- `src/data/goethe-a1-fit1.txt` holds one line per word:
  `topic|German|plural|en|es|fr|it|pt|priority`. Several translations are
  separated by `;`, with an optional context note in brackets (REQ-016).
  Priorities 1–3 come from word frequency plus manual adjustment (REQ-015). It contains the headwords of the
  alphabetical list and the word groups (706 entries after merging), German
  nouns with article and plural. Example sentences are not copied.
- Translations into English, Spanish, French, Italian and Portuguese were
  written for this app (not taken from another source). Nouns carry their
  article in each language; ambiguous words get a short hint in brackets.
  Spanish uses vocabulary from Spain, Portuguese European Portuguese (owner request, 2026-12-12; shown with the Portuguese flag and read with a pt-PT voice).
- Each word has one topic for filtering; the topics are the app's own grouping.
- Word ids are derived from the German headword, so progress survives
  translation fixes. Changing a German headword changes its id.

## Consequences

- Translations may contain mistakes; corrections are one-line edits in the
  data file, checked by `src/lib/words.test.ts`.
- Using the Goethe-Institut's name in the app credits the source; the app
  claims no affiliation.

## Open questions

- Native-speaker review of the translations.
