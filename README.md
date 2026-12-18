# Recall Forge

Recall Forge is an offline-first flashcard studio built with Vue 3 and plain JavaScript. Its scheduler is an SM-2-style interval scheduler; it is not FSRS and makes no retention-improvement claim.

## Current implementation

- Integer spaced-repetition engine with Again, Hard, Good, and Easy grades.
- Deterministic due/new session queue and Again re-queue helper.
- Typed Recall normalization and comparison.
- Responsive local-first web study interface.
- No sign-in, analytics, telemetry, or remote app-data calls.

## Scope

The repository is being built in phases. Features not yet present in the interface or source are not represented as available. The scheduler is not FSRS. Images, audio, cloze deletions, AI card generation, Anki package import/export, and PDF output are outside the stated product scope.
