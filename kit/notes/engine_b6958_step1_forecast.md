# B6958 (1) — Forecast for Standing Top `0743e0b4e` Side-by-Side Runs

- Tree under test: standing top `0743e0b4e` (checked out detached, clean working tree; `dist/` rebuilt for `0743e0b4e` first so `B4837` and the reload tests read `0743e0b4e`'s built page rather than `a5da067f6`'s).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset. No offer, no mend, no limit changed.
- Every start below is its own process on `0743e0b4e`, bound = `1.25 × forecast` (with one 1.5x retry allowed if a start ends by its bound alone with no reading).

## Build Prep
0. `npm run build` (stamps `dist/` for `0743e0b4e`): forecast **`20 s`**, bound **`25 s`**, expected **exit 0**.

## `tests/page.contextlost.test.ts` (3 tests, once each)
1. `-t "holds the night while the context is lost"`: forecast **`60 s`**, bound **`75 s`**, expected **GREEN**.
2. `-t "a loss that lasts the whole time"`: forecast **`60 s`**, bound **`75 s`**, expected **GREEN**.
3. `-t "a loss in the middle of a hand"`: forecast **`60 s`**, bound **`75 s`**, expected **GREEN**.

## `tests/page.b3635-reload.test.ts` (`B4837` once + `rough` reload 6 times)
4. `-t "B4837"`: forecast **`8 s`**, bound **`10 s`**, expected **GREEN**.
5–10. `-t "rough: the reload of a seated page"` × 6 standalone starts: each forecast **`30 s`**, bound **`38 s`**, expected commit `~4.9–5.6 s` (called neither MET nor NOT MET).

## Not Started by Us on `0743e0b4e` (per B6958 (2) & (4))
- `film` reload, `B4478`, `B4561` on `0743e0b4e` (recorded as STATED by the lead from the third reader's mail of 4:55 AM).
- `npm run budget` whole and its live room, whole `npm test`, `tests/engine.headset.test.ts` (NOT READ).
