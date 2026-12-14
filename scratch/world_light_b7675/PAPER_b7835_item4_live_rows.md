# B7835 Item 4 (NOT TYPED, on paper): The One Live Row That Sees Each Fault in Ledger Items 5 and 6

Date: 2026-12-14 (~12:55 PM MST)
Order: B7835 Item 4 ("On paper: for each test of your ledger's 5 and 6, the one live row that would see the fault, in words, not typed.")
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API; NOT TYPED; honors B3027 (1) by naming companion `*.browser.test.ts` rows listed in `BROWSER_TESTS` of `vite.config.ts` without removing any line from existing tests)

---

## 1. Ledger Item 5 — Three Static-RGB Unit Tests

1. **`tests/world.body.skin.test.ts` (static 7-box opponent hands + Donnie neck)**
   - **Fault it misses today**: `sal_R_hand` `11.1%`/`11.5%` BURNT (`R=255`), `vince_R_hand` `+20.5 R`, `donnie_R_hand` `+10.4`/`+16.3`, `donnie_L_hand` `+28.8`/`+42.2`, and `donnie_neck` wall-bleed/drift (**5 RED / 2 GREEN** live on both tiers).
   - **One live row (in words)**: Launch one fresh 1280x720 `room.v1` `hand.before-draw` seed 1987 tick 33 still per tier (`rough` and `film`), read all 7 boxes (`vince_R_hand [312,518,355,545]`, `vince_L_hand [350,410,410,445]`, `sal_R_hand [720,445,785,485]`, `sal_L_hand [510,415,560,455]`, `donnie_R_hand [905,435,955,465]`, `donnie_L_hand [940,480,1015,530]`, and pure-skin `throat_b7783 [1095,321,1111,336]`), and assert for every box: `burntShare (max(R,G,B) == 255) <= 5.0%` AND `maxChannelDiff(liveMean, V1_BOXES) <= 10.0` (computed both with burnt px in and left out).

2. **`tests/world.hand.skin.test.ts` (static player thumb & resting-hand `< 240`)**
   - **Fault it misses today**: Live resting player hands on felt (`hand.whole` seed 1987 `eyes` view tick 33) can drift over `240` or burn (`R=255`) without ever tripping the frozen `agent/b1292-skin-and-eye` constants (only the fan tick `2065` is covered live by `world.hand.fan-skin.browser.test.ts`).
   - **One live row (in words)**: Launch one fresh 1280x720 `eyes` `hand.whole` seed 1987 tick 33 still per tier (`rough` and `film`), sample player left-hand and right-hand skin pixels on the felt via the same hand-skin box/mask used in `world.hand.skin.seat.test.ts`, and assert `burntShare (max == 255) <= 5.0%`, every channel mean `< 240`, and `|roughMean - filmMean| <= 10.0`.

3. **`tests/world.skin.grade.test.ts` (static 12-box men forehead/cheek at rest from `048b3f94`)**
   - **Fault it misses today**: Donnie's mid-face gap (`donnie_cheek [1055,255,1095,285]`) sits `+29 to +30 R` above frozen `048b3f94` and is **`14.1%` / `17.5%` BURNT**, yet `world.skin.grade.test.ts` stays GREEN because it asserts against 12 frozen constants without even storing box coordinates.
   - **One live row (in words)**: Launch one fresh 1280x720 `room.v1` `hand.before-draw` seed 1987 tick 33 still per tier (`rough` and `film`), read explicit named forehead/cheek boxes for all three men (`sal_fh`, `sal_chk`, `vince_fh`, `vince_chk`, `donnie_fh`, `donnie_cheek [1055,255,1095,285]` plus Donnie's `nose_bridge`, `nose_tip`, `upper_lip`), and assert `burntShare (max == 255) <= 5.0%` AND `maxChannelDiff(liveMean, V1_REST_BOXES) <= 10.0` on every box.

---

## 2. Ledger Item 6 — Unit-Only Neck-Step Guard

4. **`tests/world.donnie.neckstep.test.ts` (unit-only `0.15 < DONNIE_NECK_FILL_STRENGTH < 0.75`)**
   - **Fault it misses today**: Any live shader, albedo, or lighting regression on Donnie's neck (`+41 RGB` drift on `origin/main` or `68.2%` wall-bleed burn on a wide box) passes as long as the exported constant sits between `0.15` and `0.75`.
   - **One live row (in words)**: Launch one fresh 1280x720 `room.v1` `hand.before-draw` seed 1987 tick 33 still per tier (`rough` and `film`), sample Donnie's pure-throat box `throat_b7783 [1095, 321, 1111, 336]` beside his chin box `donnie_chin [1065, 295, 1100, 314]`, and assert `burntShare(throat_b7783) <= 5.0%`, `maxChannelDiff(throat_b7783, V1_BOXES.donnie_neck) <= 10.0`, and `lum(throat_b7783) < lum(donnie_chin)` (confirming a real shadowed neck step under the chin on both tiers).
