# B6888 (a) Paper & (b) Forecast — What the Hold Buys and 6-Run `polledDelta` Check on `67b717c94`

- **Clock:** Sat Dec 12 01:43 MST 2026
- **Root disk free (`df -m /`):** `3,841 MB` available (above `1,640 MB` start floor; stop at `1,600 MB`)
- **Headset:** `UNKNOWN`

## (a) What the Hold Buys (One Paragraph, By File, No Run)

On this machine under software drawing, the desktop-only `Beforeunload Draw Hold` (`67b717c94`, `src/capture/api.ts`) buys nothing that is measured in any check of record (`MEASURED`): whole `tests/page.b3635-reload.test.ts` reads `rough 4.55–4.81 s` and `film 61.82–63.25 s` on `67b717c94` against `rough 4.67–4.69 s` and `film 60.56–61.98 s` on `0743e0b4` (third reader turns 67–68) and `rough 4.60–4.88 s` in our earlier whole-file reads on `0743e0b4`, standalone `rough` reload on `7880a9453` reads `4.90–5.58 s` (`1 of 5` under 5 s) against `4.92–5.52 s` / `5.13–5.51 s` on `0743e0b4`, and `B4478`, `B4561`, `page.test.ts`, `engine.headset.test.ts`, `firstframe`, `uploads`, `contextlost`, `heldframe`, and `contexthold` are green on both `0743e0b4` and the trial. Outside the checks of record, the only found fault it buys a measured fix for is the post-`beforeunload` draw frame observed in our B6786/B6806/B6822 one-clock trace script (`/tmp/b6786_trace.mjs`) and scratch row file (`tests/page.b6822-beforeunload-hold.test.ts`) (`MEASURED`): in 6 of 6 trace reloads on `0743e0b4e` (and Row 1 of the scratch row file), the loop entered a second 81-call WebGL draw *after* `beforeunload`, pushing trace commits to `8.784–9.306 s` and `pagehide` to `452–5,286 ms`, whereas the hold reduced post-`beforeunload` draws to `0 of 6` trace reloads (`5.024–5.608 s`, `pagehide 166–271 ms`) and `0` in Row 1; why that extra post-`beforeunload` draw appeared in 6 of 6 hooked trace reloads but does not shorten unhooked `tests/page.b3635-reload.test.ts` commits on this machine is `STATED` as `addInitScript` timing/hook interaction (`NOT MEASURED` cleanly separated), and whether a post-`beforeunload` draw affects any hardware GPU card, headed desktop browser, or headset is `NOT MEASURED` (`Headset: UNKNOWN`).

## (b) Forecast for Up to 6 More Solo Runs of `tests/page.b6822-beforeunload-hold.test.ts` on `67b717c94`

- **Command (up to 6 runs — Runs 4 through 9 of 9, one process at a time):**
  `timeout 75 npx vitest run tests/page.b6822-beforeunload-hold.test.ts`
- **Per-run forecast:** **GREEN (`2 of 2`)**, **`~55–60 s`**, bound (`1.25x`): **`75 s`** (`timeout 75`).
- **Expected Row 1:** `drawsBetweenBeforeunloadAndPagehide = 0`.
- **Expected Row 2:** `resumedMs <= 1200` (`~1,010–1,060 ms`), `deltaTicks = 0` (after line 205 read change).
- **Stop rule:** stop immediately at the first run where `polledDelta !== 0` (observing the stated 20 ms poll-race cause), or stop on any red; if all 6 runs read `polledDelta = 0`, the cause remains `STATED` after 9 total runs.
