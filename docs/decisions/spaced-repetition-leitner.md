# Spaced repetition: Leitner boxes

- Status: Accepted
- Date: 2026-12-12
- Related requirements: REQ-005, REQ-006, REQ-004
- Approval evidence: Owner request: "use the usual logic for practicing
  vocabulary with language cards"; "the question should be only if the person
  knows the translation" (project thread, 2026-12-12).
- Supersedes / superseded by: None

## Context

The answer is a yes/no self-assessment per language. Algorithms that need a
graded answer (SM-2 uses 0–5, FSRS uses four grades) lose most of their
advantage with only two answers.

## Options

1. **Leitner system with five boxes (chosen).** The classic flashcard-box
   method: known cards move up, unknown cards return to box 1. Fits a binary
   answer exactly and is easy to explain in the app.
2. **SM-2 with two grades.** Ease factors would only ever go up or down by a
   fixed step, adding state without a real benefit.
3. **FSRS.** Best scheduling quality, but needs grades and a parameter model;
   overkill for a first version.

## Decision and rationale

Five boxes per word and language with review intervals of 1, 2, 4, 8 and 16
days, 32 days for a word known again in box 5. A new word known at first sight
goes to box 2. Unknown words go to box 1 and come back three cards later in
the same session until known; these repeats do not move boxes again. Each
session holds all due words first (shuffled), then new words up to the daily
limit. A multi-language card asks every due or new language of that word at
once, and each language is scheduled independently.

## Consequences

- Progress for one language never changes another language's schedule.
- Missing a day only delays reviews; nothing is lost.
- The interval table is in `src/lib/leitner.ts` and can be tuned later.
