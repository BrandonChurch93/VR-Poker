# B16580 — joined check incomplete

No passing verification claim. The source was `b0cb28a12e8f7f737e93b7d740d2968ea8fb4178`, tree `98c06adb7b5ad3ca95c2a69f1b4f6a107859aebc`. Git confirmed parents `dcb81c0d77aa27b7426a99e9dc070f79a8344e42` and `7571fc87869054013057d90bdc664c4955c223fb`. No product or test edits. No browser or Vitest launch.

## Start ledger — December 21, 2026 UTC

Each guard reserved 5 GiB in addition to projected growth. Three starts used, no timeouts.

| Start | UTC | Estimate / cap | Projected growth | Free bytes before | Result |
| --- | --- | --- | --- | ---: | --- |
| [Setup](setup16580.log) | 15:18:34 | 5 / 10 min | 3 GiB | 16,605,831,168 | exit 0, clean sparse checkout; incomplete indirect imports |
| [npm run typecheck](tsc16580.log) | 15:18:47 | 3 / 6 min | 1 GiB | 15,684,018,176 | exit 1, missing pipeline modules |
| [Corrective batch](joined16580.log) | 15:19:22 | 5 / 10 min | 2 GiB | 15,684,001,792 | exit 129 before expansion or either check |

The detached worktree reused copied dependencies from the locked install at `541025070cc6a5d6221ebb0f90a54273f810b110`, excluding Vite caches. The setup log's four unlabeled Git hashes are package.json, package-lock.json, tsconfig.json and tests/room.shaders.test.ts respectively, identical to that earlier pin. Detached out/work copy checked 15/15; manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. No original reference checkout. Commit author metadata omitted from setup log.

## What failed

The stock TypeScript command saw all 2,140 tracked tests/**/*.ts files, src, tools, vite.config.ts and the Sal heldBusiness augmentation. It reported 26 TS2307 errors for imports of three omitted pipeline files, nine TS7006 and two TS7053 errors. No heldBusiness diagnostic appeared, but this was not a successful typecheck.

The corrective batch used `git sparse-checkout add --no-cone`. Git 2.53.0 rejected the option; add inherits the mode configured by set. The final checkout remained unmodified. A complete setup must include pipeline/faces/lips_gap.ts, pipeline/look/bench/hands_tools/card_fit.ts and hold_fit.ts and confirm all 2,816 tracked ts/tsx/cts/mts paths before checking. No corrective launch followed.

The requested B16563 and B16553 probes, activity and wet-contact groups, played and playedshop real-file checks and M178 room shaders rough/film are all **unrun** in this verification. No inference about gameplay, sound, shader compilation or release readiness follows.
