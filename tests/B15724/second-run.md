# B15724 — first-clock guard, second run

The [first run](first-run.md) recorded four failures and one passing control. The second run's saved Vitest result marked the same five-case file as passing.

- Commit tested: `342df2a56a7807b3f502564fce57ac5987cfc421`, tree `ce5d4cf29c269bdb1ffcf1d4ca78c711e3e84ab6`.
- Fixture: `tests/B15724/late-voice.test.ts`, unchanged Git blob `2fdf166a9a7512fb8f105e2388832c2c0cabd641`.
- Command: `timeout -s KILL 40s node_modules/.bin/vitest run --project unit tests/B15724/late-voice.test.ts`.
- Saved Vitest 4.1.12 file result, 2026-12-21 06:05:42 UTC: `["unit:tests/B15724/late-voice.test.ts",{"duration":1679.3431159999996,"failed":false}]`. Duration is in milliseconds.

The display wrapper attempted to format an undefined output field and lost the immediate command transcript. The numeric process exit status and individual terminal rows are not independently verified. No retry was made.

Only the player changed in production. Sit still marks the player running immediately, but it no longer consumes timed rows on a clock that has never started for this visit. Synchronous clock starts remain eligible immediately. The first successful draw applies the existing lateness rules; a later suspension does not reset the guard. The fixture checks the live player with a modeled clock, not physical audio or browser permissions.
