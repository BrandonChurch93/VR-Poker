# HAND-OVER: Sal's built man in the game's scene (`src/scenes/sal/built/`)

Every claim below is labeled MEASURED (run and read directly), STATED (another's word or a file's, not independently run), or UNKNOWN. No paid service or credential was used.

## `sal_scene_eight` (Dec 3, 2026 — clean scene-sync branch `agent/scene-sal-body`)

### 1. Branch & merge state
- MEASURED: Created `agent/scene-sal-body` from `origin/main` (`1915d8fb`) and merged `origin/agent/blender-sal` (`7e4a0b67`, collar mend `D`, passed `r40` and `r43` per STATED manager brief) with `--no-ff` (conflict-free, 21 files from `7e4a0b67`).
- MEASURED: Zero faces-trial files from `origin/agent/scene-sal` (`cf9a052f` / `a1e0c648`) were brought in. `git status --short references/approved` is empty.

### 2. Built assets (MEASURED on Blender 5.3.0 official Linux x64 release, `make_body.sh quick`)
- `out/work/sal/sal-body.film.glb`: `e58446f0b01b8927eedcce084937c7da93a3f82cbff223ea4644fb2245104146` (deterministic match across two builds in `same.json`; exact sha256 match to `sal_body_nine` and `sal_scene_seven`).
- `out/work/sal/sal-body.rough.glb`: `9bde20af1c6de5ede0587f83b36377a86471b49bad4d51c283d1f9396d39e1ad` (exact sha256 match to `sal_body_nine` and `sal_scene_seven`).
- `out/work/sal/record.seated.film.json`: `aefec31a1ac123b6ce53195f0f031b92a5fdd7e6cc390157db3de8c0620aab19` (deterministic match across two builds).
- `out/work/look/ict_facekit/sal-head.film.glb` (`origin/main`): `2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07`.

### 3. Scene files updated (zero tests modified, skipped, or re-pinned)
1. `src/scenes/sal/built/played.tool.ts`: Ported `r.cigar` reading (`handOfNode`, `cigar` branch in `cigarOf`, updated `cigarText` `about` string) cleanly from `origin/agent/scene-sal` (`cf9a052f`).
2. `src/scenes/sal/built/man.ts`: Ported `RIDE_IN_HAND` / `rideWeight` / `cigarInHand` (without `thingOut` or `beat`) from `origin/agent/scene-sal` (`80d0afbf` / `cf9a052f`) so the cigar keeps the lips' ride at the take and eases to 0 over 6 steps; under `headScale 1.18` this eliminates the 2.13 mm snap at the take (`0.00 mm` measured on all 4 cigar rows in `tests/scene.sal.joined.test.ts`).
3. `src/scenes/sal/built/PLAYED.md`, `src/scenes/sal/built/cigar.json`, `src/scenes/sal/built/seconds.json`: Regenerated via `npm run sal:played` against `7e4a0b67` (143 performances; 153 game rows: 52 PLAYS, 26 UNKNOWN, 75 NONE; 4 cigar performances: `idle-at-the-table.2`, `sip.1`, `sip.2`, `sip.3`).
4. `src/scenes/sal/built/places.json`: Regenerated via `npm run sal:places` against `7e4a0b67` body + `origin/main` head (`eyes[2] = -0.6604`, `0.000 mm` max diff in `tests/scene.sal.places.test.ts`).
5. `src/scenes/sal/built/HANDOVER.md`: Added this hand-over note.

### 4. Verification (MEASURED)
- `npx tsc --noEmit`: exit 0 (0 errors).
- Targeted Sal scene tests (`tests/scene.sal.joined.test.ts`, `tests/scene.sal.places.test.ts`, `tests/scene.sal.played.test.ts`): **3 passed (3), 23 passed (23), 0 failed, 0 skipped**.
- Solo whole `npx vitest run` (859.43 s, with `7e4a0b67` body + `origin/main` head on disk):
  - **Test Files**: 178 passed, 2 failed (180 total).
  - **Tests**: 1,912 passed, 4 failed, 2 skipped (1,918 total).
  - **All Sal scene and blender tests passed**: `tests/scene.sal.joined.test.ts` (14/14), `tests/scene.sal.places.test.ts` (2/2), `tests/scene.sal.played.test.ts` (7/7), `tests/scene.sal.loading.test.ts`, `tests/blender.sal.test.ts`.
  - **Skipped (2 tests, 1 file)**: `tests/pipeline-faces.test.ts` — (1) `"with the pinned dictionary on the machine: every row made again gives the bytes of its file"`, (2) `"with Sal's head built: every shape of his files is on his head, and the shares over his voiced lines are reported with the worst twenty"`.
  - **Failed (4 tests, 2 engine/men files — NOT re-pinned, caused by `seconds.json` updating to `7e4a0b67`'s action lengths & 6-idle `puff his cigar` fallback)**:
    - `tests/men.cuts.test.ts` (1 failed): `"no held thing leaves a hand without a move of its own: what a hand held at a cut is carried"` — seed 2 got 1 uncarried item (`"Sal's cigar at tick 40908 (puff his cigar cut by call the ante)"`).
    - `tests/men.lookstand.test.ts` (3 failed): `r.wrong.length === 0` and `r.big <= r.bigOld` passed on all 3 seeds; only `PINNED[seed]` differed (seed 2: 27 vs 21; seed 3: 33 vs 32; seed 1987: 26 vs 27).
