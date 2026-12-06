# Phase 7 Readiness Audit (`origin/main` @ `f63f61ac`)

Date: December 4, 2026  
Scope: Read-only audit of `src/core/`, `src/game/`, `src/talk/`, `src/capture/`, `src/hands/`, `src/ui/`, `src/sound/`, `parts/PARTS.json`, and `tools/gate.mjs` against `kit/08-BUILD-ORDER.md` (Phase 7: Finish, Freeze and Review Stop 3).  
Constraints respected: No modifications to locked room/light files, `src/scenes/`, `src/ui/`, or held units.

---

## 1. Audit of the Six `code.*` Parts (`parts/PARTS.json`)

Every code unit in `parts/PARTS.json` is functionally built and covered by unit/integration tests on `main`, but **all 6 remain marked `state: "stand-in"` with `files: []`** (**MEASURED** via `npm run parts` on `f63f61ac`):

| Part ID | Implementation on `main` | Functional Readiness for Phase 7 | Register Status (`parts/PARTS.json`) |
| --- | --- | --- | --- |
| `code.rules-of-the-game` | `src/game/game.ts`, `cards.ts`, `events.ts`, `numbers.ts`, `referee.ts`, `night.ts`, `system.ts`, `transcript.ts` | **READY (with 1 note)**: Full 5-card draw rules, ante, two betting rounds, draw, showdown, pot push, car-keys hand (`keys_offered` / `keys_staked`), leave-table, `thing` & `spend` inputs, and referee all live and tested (`tests/game.*.test.ts`). Note: `src/game/gaps.ts` still holds stand-in `paceSeconds` and `madeUpPlayer` timings until final action lengths replace them. | `stand-in`, `files: []` |
| `code.how-sal-plays` | `src/game/men.ts` | **READY**: Full betting, draw, and all-in logic for Sal with seeded randomness and `MOVE_WHYS` / `DRAW_WHYS` explanations. | `stand-in`, `files: []` |
| `code.how-vince-plays` | `src/game/men.ts` | **READY**: Full betting, draw, and all-in logic for Vince. | `stand-in`, `files: []` |
| `code.how-donnie-plays` | `src/game/men.ts` | **READY**: Full betting, draw, and all-in logic for Donnie. | `stand-in`, `files: []` |
| `code.talk-engine` | `src/talk/*` (`engine.ts`, `triggers.ts`, `adapter.ts`, `captions.ts`, `conditions.ts`, `data.ts`, `system.ts`, etc.) | **READY**: Wires all 279 moments, 657 lines (`script/lines.json`), and 125 `script/shop_events.json` event names via `thing_done`. `soundingSpanOf` is present on `main` (`src/sound/book.ts:110`) and picked up dynamically in `src/core/systems.ts:36` (minor cleanup: convert dynamic lookup to a plain import). | `stand-in`, `files: []` |
| `code.engine-and-frame-interface` | `src/core/*`, `src/capture/*`, `src/main.ts` | **PARTIAL (4 Phase 7 gaps below)**: Fixed-tick engine, `window.vrPoker`, `live`/`autopilot`/`capture`/`face` modes, mouse hands, headset session bridge, and context-loss hold all work. Remaining gaps listed in Section 3. | `stand-in`, `files: []` |

---

## 2. Phase 7 Checklist (`kit/08-BUILD-ORDER.md`)

| Phase 7 Requirement | Status on `main` (`f63f61ac`) | Evidence (**MEASURED** unless noted) |
| --- | --- | --- |
| First night from sitting down to going bust or leaving | **BUILT** | `night.first`, `night.later`, `night.later-after-bust`, `keys.offer`, `keys.hand`, `hand.whole` presets work end-to-end; `src/game/night.ts` and `tests/game.night.test.ts` cover all three night endings (leaving, keeping keys, losing keys). |
| Help on the watch | **BUILT** | `src/ui/help.ts` + `src/hands/watch.ts` share `helpOnWrist()` geometry for `watch`, `setSeat`, and `leave` press-and-hold spots. |
| Ranking card | **BUILT (flagged stand-in)** | `src/scenes/table/draw.ts` renders `rankingCardTexture()` from `src/ui/words3d.ts`, but still marks it `stage.standIn("table.words.ranking-card", face)`. |
| Introduction & house rules | **BUILT** | `night.first` runs the house-rules introduction before hand 1; `night.later` skips it via `TalkMemory`. |
| Keys hand | **BUILT** | `keys.offer` and `keys.hand` presets and `stake_keys` move are implemented and tested. |
| Every reaction of the script | **PARTIAL** | Talk engine handles all 279 moments and 125 `shop_events.json` names via `thing_done`, but **no physical shop triggers fire yet** because `src/shop/` is not merged on `main`. |
| Buy menu (`src/shop/`) | **BLOCKED (held off `main`)** | `src/shop/` does not exist on `main` (held on `origin/agent/shop-unit` per M127). `world.shop` stays `{ cardOpen: false, bought: [] }`, `gags: []` in `src/main.ts`, and no gag/shop presets exist in `src/capture/presets.ts`. |
| Sound that exists | **BUILT (non-shop)** | `npm run hostcheck` PASS: `public/audio/manifest.json` + 922 files across `opus` and `mp3` sets, `decode-test` files present, 5/5 music credits in bundle. Shop sound group held per Stop 2 / M127. |
| Visitor pass: desktop browser with mouse hands | **PARTIAL** | `mouseHands` wired in `src/capture/api.ts`; `src/main.ts` still retains temporary `FOR NOW` shortcut keys (`A, B, D, S, Y, 1–5`) alongside mouse hands. |
| Visitor pass: headset emulator | **STALE RECORD** | `tools/emulator/hands-play.mjs` and `?xr=emulator` exist, but `tools/emulator/records/emulator_hands.json` is recorded at older commit `dfd479b` (not re-run on `f63f61ac`). `canHeadset()` / XR session entry on the live page should be re-verified after all units join. Real Quest 3 remains **UNKNOWN**. |
| Shipped site fits `budgets.site` | **PASS** | `npm run hostcheck` PASS (`14/14`): `89.98 MB / 400 MB` total, largest file `6.95 MB / 10 MB` (`models/room/room.film.glb`), first load `8.08 MB / 25 MB` (`37` files). |
| `FILMING.md` written | **DONE (this branch)** | Written at repo root on `agent/phase7-filming-doc` with verified CLI flags and fresh `1920x1080` + `3840x2160` measurements. |
| Parts check (`npm run parts`) | **FAIL (`0 / 1,836`)** | `npm run parts` reports `0 of 1836 parts pass` and `202 stand-in calls` in `src/`. All 1,836 rows in `parts/PARTS.json` are still `state: "stand-in"`. |
| Phase 7 gate (`tools/gate.mjs`) | **NOT IMPLEMENTED** | `tools/gate.mjs` only implements `--phase 0`, `--phase 1`, and `--phase 2`; `--phase 7` exits 1 with `"this phase's gate is added to tools/gate.mjs when the phase is reached"`. |

---

## 3. Concrete Remaining Phase 7 Gaps (Actionable List)

### Blockers (must land before Phase 7 freeze)
1. **Merge held visual & gameplay units onto `main` (M127)**: Sal (head, body, scene, smile), Vince, Donnie, Room (`M163`), Table & Props, Player Hands, and Shop (`src/shop/`).
2. **Wire `?gag=` and Phase 6 presets**: Populate `gags` in `src/main.ts:69` and add one preset per gag/bought thing in `src/capture/presets.ts` once `src/shop/` merges.
3. **Update `parts/PARTS.json` and remove all `standIn()` calls**: Transition all built parts (including the 6 `code.*` rows) from `stand-in` to `built` with file hashes so `npm run parts` passes (`0` stand-ins left).
4. **Implement `--phase 7` in `tools/gate.mjs`**: Wire the Phase 7 gate requirements from `kit/08-BUILD-ORDER.md` (full tests, `determinism`, `hostcheck --strict`, `parts` check, every-tick hand checks for core grips, scripted whole night in `capture`, signed-out open check).
5. **Re-run emulator & signed-out visitor pass on the final merged commit**: Refresh `tools/emulator/records/emulator_hands.json` (currently `dfd479b`) via `npm run emulator:hands`, verify desktop mouse-hand play, and run `node tools/signedout.mjs` + `node tools/hostcheck.mjs --live` after deploy.

### Minor Cleanups in `src/core/` and `src/capture/`
1. **Camera list mismatch (`src/main.ts:67` vs `src/capture/views.ts`)**: `src/main.ts` registers `?camera=` names `["eyes", "room.v1", "sal.seat", "vince.seat", "donnie.seat", "table.top", "hands.seat", "shop.things", "head.close"]`, whereas `gameViews` only defines `room.v1`, `room.v2`, `room.v3`, `table.top`, `table.player` (plus `eyes`). Align both lists and add the missing unit-framing views if required by Review Stop 3.
2. **Plain import for `soundingSpanOf` (`src/core/systems.ts:36`)**: `soundingSpanOf` is already exported from `src/sound/book.ts:110` on `main`; replace the dynamic cast with a plain `import { soundingSpanOf } from "../sound/book"`.
3. **Decide fate of `?mode=probe` stub (`src/capture/api.ts:35`)**: Still a stub that warns and falls back to `live`; either implement the local-GPU probe mode or document it as intentionally deferred to Plan 3.
4. **Retire or document `FOR NOW` shortcut keys (`src/main.ts:81–116`)**: Decide whether `A, B, D, S, Y, 1–5` stay as accessibility/debug shortcuts or are removed once final table props and mouse hands land.
5. **Replace `src/game/gaps.ts` stand-in timings**: Once final character animation durations land, replace or promote `paceSeconds` / `madeUpPlayer` stand-in numbers as needed.
6. **Re-measure `1920x1080` and `3840x2160` frame costs in `FILMING.md`**: After all held units merge onto `main`, re-run the two `film`-tier still timings so Plan 2 has post-merge numbers.
