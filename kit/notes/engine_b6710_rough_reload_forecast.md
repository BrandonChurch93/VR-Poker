# B6710 (2) & (4): Corrected rough reload-row forecast on `e705dfa18` (pushed before run)

Headset: UNKNOWN
Target commit to run: `e705dfa18` (`scratch/engine-lobby-warm` stays untouched at `e705dfa18`; on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed).
Test to run (one run, rough row alone, stop at 420 s, no rerun):
`tests/page.b3635-reload.test.ts` — `-t "rough: the reload of a seated page is committed within 5 s"` (`BAR_S = 5`).

## 1. Corrected from-side (STATED row readings only)

- Whole-game reader's prints on `0743e0b4`: `3.99 to 5.38 s` (58 whole readings: 52 green, 6 red).
- Test file head's prints (`tests/page.b3635-reload.test.ts`): `3.57 to 5.95 s` (17 reads).
- Not leaned on: the joiner's `4.36 to 6.73 s` (16 loads) are a paper sum from non-reload loads with hooks, not readings of the reload row.

## 2. Forecast of the rough print on `e705dfa18`

- Expected rough reload print: **`~1.5 to 3.9 s`** (under the `5 s` bar, down roughly `1.5 to 2.5 s` from the stated `3.99–5.38 s` / `3.57–5.95 s` row readings).
- Why: `e705dfa18` holds "Sit down" until the lobby warm fence signals (`signalledBeforeOffer = true`, `~21.1–21.9 s`), so the first picture's `~6.8–8.2 s` software swap finishes before the offer and `0743e0b4`'s `5.19–5.52 s` `T2` stall is removed (`T2` lasts `68.4–72.4 ms`). After "Sit down", `SEATED_FOR_MS` (`2,000 ms`) eats `2.0 s` of the single `~3.4–3.7 s` post-seat swap before `T3`, leaving `~1.4–1.8 s` (or up to `~3.5–3.9 s` if a second swap is in flight) when reload is asked.

## 3. What will be said if it reads over 5 s

- If the single rough run reads **over `5 s`**, I will report the exact measured seconds as a **miss of this `1.5 to 3.9 s` forecast**, call the rough reload row **NOT MET** (not blame flakiness, and perform **no rerun**), and state whether the timing points to the alternate Path 5(c) caveat (the line-358 drawer-name ask blocking until the post-seat swap ends at `~3.6–3.8 s`, landing reload inside `e705dfa18`'s two-swap `T3->T4` window of `~3.5–7.1 s`) or another stall.
