# B7450 (5) / B7451 (4) Paper — Tests of Record Reading Head Angle With `sound` Null on Rows With a Sidecar on Disk

- Method: by file only, zero starts (`MEASURED`). Zero test files, zero code lines, and zero weights changed (`STATED`).
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and all tests of record untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c` (untouched; predates `0743e0b4`).
- Loader files checked on `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`:
  - `src/faces/store.ts` (sha256 `b15103763ce6181f65b39ce33429ba0bebd486854c13eb4db3712fc8ba51dd40`, lines `262-287`): on the page, `loadPerformance` attaches `perf.sound = readLaughSound(sidecar)` when `perf.words.length === 0 || id.startsWith("F1.") || id.includes(".r") || id === "C6.21"` (excluding `BREATH_EXHALE_ROW_IDS` and `isBreathSidecar`).
  - `src/scenes/sal/built/testing.ts` (sha256 `545755d87850c5b2ad4be695af72f88e9af0265bcc5c3de41091032bebe78cf8`, lines `52-55`): `lineOnDisk` / `joinFromDisk` call bare `readPerformance(...)` and never attach `perf.sound`, leaving `sound` null.
  - Voice sidecars on disk: `635` files in `public/audio/opus/voice/*.json` (`635` in `public/audio/mp3/voice/*.json`).

## 1. Named Rows Whose Sidecar `store.ts:262` Attaches on the Page (`F1.*`, `C6.21`, `*.r*`, Wordless Rows) — Reading Head Angle With `sound` Null (4 tests of record)

1. `tests/faces.seat-head-turn.test.ts` — calls bare `readPerformance` on `F1.03` (Sal), `C6.21` (Vince), and `F1.33` (Donnie) (lines `221`, `344`) plus whole-night `playMenNight` seeds `2, 1987, 3` (line `248`); reads `face.head.yaw` (`seatHeadLevelAngleDeg`, lines `231`, `256`) and passes `face.head.yaw` + `face.head.pitch` into iris-visibility projection (lines `366-367`).
2. `tests/faces.turn-at.test.ts` — calls bare `readPerformance` on `C6.21` (Vince, line `15`) and `D2.10` (Sal, line `14`); reads `head.yaw`, `head.pitch`, `head.roll` from `faceAt` vs `turnAt` (lines `41-45`).
3. `tests/men.laughstop-headstep.test.ts` — calls `joinFromDisk("rough")` on `B2.r01` (Sal, lines `32`, `105`); reads `sal.body.mount.getWorldQuaternion` step `angleTo` (lines `91-92`).
4. `tests/scene.sal.laugh-stop-headstep.test.ts` — calls `joinFromDisk(tier)` on `F1.04` (Sal, lines `38`, `112`); reads `sal.body.mount.getWorldQuaternion` step `angleTo` (lines `96-97`).

## 2. Whole-Night / Preset Runs (`startNight` / `makeWorldTake`) Using `joinFromDisk` or Bare `faceAt` With `sound` Null — Reading Head Angle Across Nights That Include Sidecar-Attached Rows (12 tests of record)

1. `tests/faces.downward-head-cap.test.ts` — `makeWorldTake("night.first", seed: 1988)` (line `116`), `faceAt` with no `performance`/`laughSound`, reads `face.head.pitch` (line `129`).
2. `tests/faces.b2369-yaw-bound.test.ts` — `startNight("night.first", seed: 2)` (line `51`), `faceAt` with no `performance`/`laughSound`, reads `f.head.yaw` (lines `75-99`).
3. `tests/faces.look-ease-turn.test.ts` — `startNight("night.first", seed: 3)` (line `50`) with bare `readPerformance` lines (sound null), reads `vince.body.mount.getWorldQuaternion` `angleTo` (lines `64-66`).
4. `tests/faces.seat-cap-step.test.ts` — `startNight("night.first", seed: 1987/7)` (lines `61`, `119`, `167`), reads `shown.face.head.yaw` (line `79`).
5. `tests/men.headturn.test.ts` — `joinFromDisk("rough")` + `startNight("night.first")` (lines `243`, `256`), reads `man.body.mount.getWorldQuaternion` `angleTo` (lines `270-273`).
6. `tests/men.outsidesip.test.ts` — `startNight("night.first")` (line `53`) with `joinFromDisk`, reads `man.body.mount.getWorldQuaternion` `angleTo` (lines `64-70`).
7. `tests/men.siprelease.test.ts` — `startNight("night.first")` (line `313`) with `joinFromDisk`, reads `man.body.mount.getWorldQuaternion` and `man.head.root.getWorldQuaternion` `angleTo` (lines `237-275`, `327-335`).
8. `tests/men.pacejoin.test.ts` — `startNight("night.first")` (line `111`) with `joinFromDisk`, reads `face.head.yaw` (line `102`).
9. `tests/scene.sal.b707-sip-look.test.ts` — `joinFromDisk("rough")` + `startNight("night.first")` (lines `149`, `178`, `452`), reads `man.head.root.getWorldQuaternion` `angleTo` (lines `259-262`).
10. `tests/scene.sal.head-nod.test.ts` — `joinFromDisk(tier)` + `startNight("night.later")` (lines `95`, `107`), reads `man.body.head.getWorldQuaternion` `angleTo` (lines `152-154`).
11. `tests/scene.sal.head-slice.test.ts` — `joinFromDisk` + `makeWorldTake("night.later" / "night.first")` (lines `209-214`, `317-357`, `471-476`, `623-628`), reads `man.body.head.getWorldQuaternion` `angleTo` (lines `129-131`).
12. `tests/scene.sal.mouth-drawn.test.ts` — `joinFromDisk(tier)` + `makeWorldTake("night.later")` (lines `91-96`), reads `shown.face.head.yaw` (line `165`).

## 3. Named Spoken Rows With a `.json` Sidecar File on Disk Where `words.length > 0` (Not Attached by `store.ts:262`) (2 tests of record)

1. `tests/faces.sal-laugh-pitch-ease.test.ts` — `joinFromDisk("rough")` + `startNight("night.first", seed: 3)` on `D2.38` (lines `26-42`), reads `sal.body.mount.getWorldQuaternion` `angleTo` (`public/audio/opus/voice/D2.38.json` exists on disk, though `words.length > 0` so `store.ts:262` does not attach `perf.sound`; test 2 passes synthetic `burstAtStart`).
2. `tests/men.laughover.test.ts` — `joinFromDisk("rough")` reads `headBone.getWorldQuaternion` `angleTo` (lines `229`, `250`) on `D2.38` and `D2.78` (and reads head position `distanceTo` on `F1.03`, `F1.04`, `F1.32` at lines `149-172`).

## 4. Unread File (`UNKNOWN`)

- `tests/faces.eye-disc-drawn.test.ts` stays NOT READ per standing rule (`UNKNOWN`).
