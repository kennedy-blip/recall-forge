# Recall Forge

Recall Forge is an offline-first flashcard studio built with Vue 3 and plain JavaScript. Its scheduler is an SM-2-style interval scheduler; it is not FSRS and makes no retention-improvement claim.

## Current implementation

- Integer spaced-repetition engine with Again, Hard, Good, and Easy grades.
- Deterministic due/new session queue and Again re-queue helper.
- Typed Recall normalization and comparison.
- Responsive local-first web study interface.
- No sign-in, analytics, telemetry, or remote app-data calls.
- Capacitor Android wrapper configuration and automated APK build workflow.

## Web production deployment

The repository includes `vercel.json` for Vite production builds (`npm run build`, output `dist`). Connect `kennedy-blip/recall-forge` to a Vercel project with the production branch set to `main`; Vercel will deploy each successful main-branch push. No Vercel token is stored in this repository.

## Android APK

The Android workflow builds an installable debug-signed APK on pushes to `main` and can also be run manually from GitHub Actions. Download the `recall-forge-android-apk` artifact from a successful run.

To publish a GitHub Release, open **Actions → Recall Forge Android Release → Run workflow**, enter a version tag such as `v1.0.0`, and run it. The workflow builds the APK and attaches it to the release. This first pipeline uses Android's debug signing configuration for an installable test APK; a Play Store / production-signed APK requires a private upload keystore and GitHub Actions secrets, which are intentionally not committed.

## Scope

The repository is being built in phases. Features not yet present in the interface or source are not represented as available. Images, audio, cloze deletions, AI card generation, Anki package import/export, and PDF output are outside the stated product scope.
