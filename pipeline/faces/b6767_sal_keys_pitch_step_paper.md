# B6767 Paper: What Paces Sal's Face Pitch at `+88` / `+84` on the Staked-Keys Reach, and the Least Change to Hold It to `2.0 deg` per Whole Step

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Method: **by file alone — no run, no build, no mend** (stays found, not mended).
- Input papers read from `origin/agent/sal2-collar-wing-bars`: `bd037699` (`kit/notes/sal2/PAPER.b6042.reach-carry-home.md` §64, `kit/notes/sal2/prints/b6758/steps.b6758.txt`) and `42ac2985` (`prints/b6758`).

## 1. Observed Steps (from `bd037699`, `steps.b6758.txt`, MEASURED by Sal's scene builder)

With lean at `0.00 to 0.00` (trunk under neck `+0.00`, past the keys part's end):
- Nights `29, 21, 12, 7, 3` at `+88`: face pitch drops from `18.73 -> 15.15 deg` (**`-3.58 deg`** on 4 nights) and `18.71 -> 15.07 deg` (**`-3.64 deg`** on night 29) in one 4-tick whole step.
- Night `16` at `+84`: face pitch drops from `-1.11 -> -3.23 deg` (**`-2.12 deg`**) in one 4-tick whole step.

## 2. What Paces the Face's Pitch at That Moment (File and Lines, STATED from source)

1. **Whole-step cadence**: `config/showcase.json` (`clock.tickHz = 60`), drawn puppet step `4 ticks = 1/15 s` (`0.0667 s`).
2. **Where `face.head.pitch` comes from when lean is `0` and no nod/lift accent or laugh cap acts**:
   - `src/faces/face.ts:168, 224, 300-309`: `pitch = look.head.pitch + headPitch` -> `face.head.pitch`.
   - `src/faces/live.ts:658-667`: on a standard look transition (`lookFromEyes` and `lookFromShoulders` present on the slice), `lookAtTick` calls `lookFromNow(world, man, tick, c)` (`src/faces/live.ts:526-532`), which linearly interpolates the 3D aim point `aims.head = lerp3(lookFromPoint, lookPoint, k.head)` (`live.ts:531`) and converts it to head angles via `head = headOf(turnTo(seat, aims.head), aims.head)` (`live.ts:665`).
3. **Exact pacing curve and duration**:
   - `src/faces/live.ts:126-129`: `ease(k) = t * t * (3 - 2 * t)` (cubic smoothstep), whose peak slope at `t = 0.5` is **`1.5`**.
   - `src/faces/live.ts:504-513` (`lookShares`):
     - `k.head = ease((since - L.headDelaySeconds * hz) / Math.max(1, hSec * hz))` (`live.ts:510`).
     - From `config/showcase.json:871-872`: `L.headDelaySeconds = 0.1 s` (6 ticks), `L.headSeconds = 0.5 s` (30 ticks).
   - `src/faces/live.ts:475, 491-501` (`headSecondsForLook`):
     - `HEAD_TURN_EASE_REF_DEG = 49.5` (`live.ts:475`).
     - `hSec = L.headSeconds * Math.max(1, turnRad / (HEAD_TURN_EASE_REF_DEG * RAD))` (`live.ts:500`).
     - Any look whose total 3D angular turn from `nominalSeatEyes` is `<= 49.5 deg` gets the unstretched **`hSec = 0.5 s` (30 ticks = 7.5 whole steps)**.
   - `src/faces/live.ts:421-424, 617-621, 644-653` (`headShareOf`, `headOf`):
     - Downward (`g.pitch >= 0`): `headShareOf(g.pitch, 18 deg, maxHeadDown, 0.6)` (`config/showcase.json:875, 880, 885`, `live.ts:651`). Above `g.pitch = 45 deg` (or wherever `mag - 18 deg > 0.6 * mag`), the slope `d(head.pitch)/d(g.pitch)` steepens from `0.6` to **`1.0`**.
     - Upward (`g.pitch < 0`): `headShareOf(g.pitch, 14 deg, 20 deg, UPWARD_HEAD_SHARE = 0.5)` (`live.ts:355, 651`).
4. **Why it hits `-3.58` / `-3.64 deg` (and `-2.12 deg`) in one 4-tick step**:
   - With `hSec = 0.5 s` (30 ticks), a single 4-tick step around `t = 0.5` advances `k.head` by `ease(17/30) - ease(13/30) = 0.1988` (**~20% of the entire transition in one step**).
   - Coming off the staked keys (`head.pitch ≈ 18.7 deg`) back up toward a table/player aim (`head.pitch ≈ 0 deg`), `0.1988 * 18.73 deg ≈ 3.72 deg` (with 3D `lerp3` chord geometry giving the measured **`-3.58` to `-3.64 deg`** at `+88`).
   - Similarly, on night 16 at `+84`, a ~`10.7 deg` vertical head-pitch swing at `0.1988` per step produces the measured **`-2.12 deg`**.
   - B2177's `HEAD_TURN_EASE_REF_DEG = 49.5 deg` was sized to keep total 3D turn under `0.24 rad` (`13.75 deg`) per 4-tick step — roughly 7x looser than a `2.0 deg` per-step pitch ceiling.

## 3. Least Change on the Faces Side to Hold `face.head.pitch` to `<= 2.0 deg` per Whole Step (Proposal on Paper; Not Mended)

Because `src/faces/CONTRACT.md` requires stateless evaluation (a tick asked for alone matches the same tick in a run), a stateful per-step slew clamp is ruled out; the pacing must live in `headSecondsForLook` / `lookShares`.

- **Least change (4 lines in `src/faces/live.ts:475, 491-501`, `headSecondsForLook`)**:
  - Using the already-computed vectors `(ax, ay, az)` and `(bx, by, bz)` from `nominalSeatEyes(man, c)` (`live.ts:493-497`), compute the vertical pitch change `dPitchRad = Math.abs(Math.atan2(-by, Math.hypot(bx, bz)) - Math.atan2(-ay, Math.hypot(ax, az)))` and add a vertical reference `HEAD_PITCH_EASE_REF_DEG` to line 500:
    - Peak 4-tick smoothstep fraction is `Δk_max ≈ 0.1 / hSec`. Holding `Δk_max * |Δhead.pitch| <= 2.0 deg` requires `hSec >= |Δhead.pitch| / 20.0` (roughly `HEAD_PITCH_EASE_REF_DEG ≈ 10 deg` in head-pitch space, or `~14–16 deg` in raw `dPitchRad` space after accounting for `headShare = 0.6` and ~`1.15x` 3D `lerp3` foreshortening — exact value would need a multi-night unit read before any mend).
    - `return L.headSeconds * Math.max(1, turnRad / (HEAD_TURN_EASE_REF_DEG * RAD), dPitchRad / (HEAD_PITCH_EASE_REF_DEG * RAD));`
  - **Alternative (~8 lines in `src/faces/live.ts:504-532, 662-667`)**: split `k.headPitch` out from `k.head` in `lookShares` so horizontal yaw keeps `0.5 s` while vertical pitch alone uses the longer `hSecPitch`.

## 4. What It Would Cost Elsewhere (STATED / RECKONED from code)

1. **Slower vertical head turns across the whole game (all 3 men)**:
   - Any look between cards/table/pot/keys and You/face (`|Δhead.pitch| ≈ 15–22 deg`) lengthens `hSec` from **`0.50 s` (30 ticks) to `~0.95–1.25 s` (57–75 ticks)** — roughly **2x slower** vertical head turns everywhere (cards peeks, dealing, pot looks, looking up to speak).
2. **Slower horizontal yaw on diagonal looks (under the 4-line option)**:
   - Because `lookShares` uses one shared `hSec` for `aims.head`, any look combining yaw + pitch (e.g., cards -> another player) also slows its horizontal head yaw to `~1.0–1.25 s`. (The 8-line split-pitch alternative avoids this, at the cost of eyes/yaw arriving before pitch on diagonal looks.)
3. **Speech-lead timing mismatch**:
   - `src/scenes/sal/puppet/system.ts:900` computes `ownLineLead = Math.max(10, ticksOf(headDelaySeconds + headSeconds))` (`36 ticks = 0.6 s`). When a man looks up from his cards or the table to speak a line, his head would now still be pitching up `~0.4–0.65 s` after the line starts.
4. **Scoped-to-Sal option**:
   - Gating the vertical floor to `man === "Sal"` (or only downward-from-high-pitch releases) removes cost for Vince and Donnie, but Sal still pays the `~1.0 s` vertical turn time on all of his cards/table <-> You looks and spoken-line leads.
