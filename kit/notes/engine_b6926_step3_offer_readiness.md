# B6926 — Step (3): What Offering `a5da067f6` Would Take (On Paper, No Start — Nothing Offered)

- Scratch branch under review: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.
- Nothing is offered by this paper.

---

## 1. Status of Every Check of Record on `a5da067f6`

### GREEN (MEASURED on `a5da067f6`)
1. `npm run typecheck` (`tsc --noEmit`): **GREEN** (`4.51 s`, `exit 0`).
2. `npm run hostcheck` (`tools/hostcheck.mjs`): **GREEN — PASS 14 of 14** (`38.33 s`, `exit 0`; `firstLoad`: `4 files, 4,735,467 B (4.74 MB)` vs `25 MB` at `0.458 s`; `untilReady`: `52 files, 64,827,758 B (64.83 MB)` at `8.523 s`).
3. `tests/page.b2821.test.ts`: **GREEN — 5 of 5 passed** (`111.05 s` on 1.5× retry `112 s`; `timeout 112` caught process teardown at `112.05 s`, `EXIT=124`).
4. `tests/page.test.ts` (whole): **GREEN — 16 of 16 passed** (`112.28 s`, `exit 0`).

### MIXED / RED ON SOFTWARE DRAWING (MEASURED in part on `a5da067f6`)
5. `tests/page.b3635-reload.test.ts`:
   - Standalone `rough: the reload` (two starts on `a5da067f6`): **1 GREEN (`4.92 s`, `Sit offered 8.43 s`, `exit 0`) and 1 RED (`5.431 s`, `Sit offered 8.73 s`, `exit 1`)** — straddling `5.00 s` on SwiftShader, matching `0743e0b4e`.
   - Remaining 4 rows (`B4837`, `film` reload, `B4478 (2)`, `B4561 (2)`) and whole file (`~494 s`): **NOT READ** on `a5da067f6`.

### NOT READ on `a5da067f6`
6. `tests/engine.headset.test.ts` (emulated WebXR, `~390 s`): **NOT READ**.
7. `tests/engine.test.ts` (whole, `~224–269 s`): **NOT READ**.
8. `tests/page.b3531-worker.test.ts` (Service Worker & 5-file boot check): **NOT READ**.
9. `tests/page.b4045-reloadparts.test.ts` (reload parts / cache share): **NOT READ**.
10. `tests/page.contextlost.test.ts`, `tests/page.seatpress.test.ts`, `tests/page.settier.test.ts`, `tests/page.b6822-beforeunload-hold.test.ts` (remaining browser/page suites): **NOT READ**.
11. `npm run measure` (`tools/measure.mjs` — reads `hostcheck.json` into `site.json`), `npm run draws`, `npm run budget`, `glmem.mjs`: **NOT READ** on `a5da067f6`.
12. Whole `npm test` suite (~366 files): **NOT READ**.

---

## 2. What Offering `a5da067f6` Would Take (STATED; Nothing Offered Here)

1. **Code & scope:** Clean `+2 / -0` in `src/main.ts` alone on top of current `main` (`0743e0b4e`); no check of record changed; only affects `mode === "live"` (`capture`, `autopilot`, `face` untouched; determinism and pixels unchanged).
2. **Remaining verification (per lead's ruling):**
   - Clean `exit 0` run of `tests/page.b2821.test.ts` with teardown headroom (e.g. `135 s` bound).
   - `npm run measure` (`site` row) to confirm `site.json` flips to PASS from the fresh `hostcheck.json`.
   - Any additional page/boot/headset checks the lead requires before join (most directly `tests/page.b3531-worker.test.ts`, `tests/page.b4045-reloadparts.test.ts`, `tests/page.seatpress.test.ts`, and `tests/engine.headset.test.ts`).
3. **Explicit lead authorization** to offer/join (nothing is offered or laid here).

---

## 3. What a Headset Would Have to Say (`Headset: UNKNOWN`)

1. On a real Quest 3 / WebXR headset browser, cold load of `a5da067f6` mounts `#sit` and the lobby still immediately, `canHeadset()` resolves properly, and pressing Sit down still requests the WebXR session synchronously inside transient user activation (`src/main.ts:429-438`, unchanged).
2. Deferring `start()` by one `setTimeout(0)` macrotask in live mode does not race or break an early Sit down press (`sitDown()` awaits `started` at `src/main.ts:439`, and `buttonReady` disables `#sit` until ready).
3. Actual headset first-load time, time to Sit down enabled, stereo frame time, and seated reload time remain **UNKNOWN** until measured on a real headset.
