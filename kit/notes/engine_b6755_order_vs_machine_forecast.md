# B6755 (4): Forecast and bound for 3 whole-file reads of `tests/page.b3635-reload.test.ts` on `0743e0b4`

Headset: UNKNOWN
Target commit: `0743e0b4` (standing top; `scratch/engine-lobby-warm` untouched at `e705dfa18`, `scratch/engine-livefence-cooldown` closed NOT MET at `22d8ec2a0`).
Run discipline: 3 whole-file reads of `tests/page.b3635-reload.test.ts` on `0743e0b4`, one process at a time, `df -m /` checked before each (stop 1,600 MB; no start under 1,640 MB).
Per-read bound: **`900 s` (15 min)** (`timeout 900 npx vitest run tests/page.b3635-reload.test.ts`); any read passing `900 s` is cut and reported as cut.

## Forecast

- `B4837` (dist stamp), `B4478 (2)` (`beforeunload`/`pagehide`), and `B4561 (2)` (0 shader programs first built after press): **GREEN** in all 3 reads.
- `film` reload (`<= 5 s`): **RED by value** (`~60–68 s`) in all 3 reads.
- `rough` reload (`<= 5 s`) — separates **order** (warm browser process / SwiftShader shader cache / V8 JIT / OS page cache from the 4 preceding tests in the same `browser`) vs **machine** (this sandbox's CPU/SwiftShader speed vs the third reader's machine):
  - If **order** explains the gap (`10/10 red` alone at `5.13–5.51 s` vs third reader's `56/62 green` whole-file): `rough` drops by `~0.5–1.0 s` to `~4.2–4.9 s` (**2–3 green of 3**).
  - If **machine** explains the gap: `rough` stays at `~5.0–5.5 s` (**0–1 green of 3**).
  - Expected split before running: slight warm-browser gain (`~0.2–0.6 s`), giving **`~4.6–5.3 s`** (**1–2 green of 3**, or `0/3` if machine speed dominates).
