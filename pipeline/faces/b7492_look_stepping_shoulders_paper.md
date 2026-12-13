# B7492 (6) Paper — Look Stepping Every Fourth Tick, Readers of `shoulders.yaw`, and Way A / Way B Impact

- Status: **BY FILE ALONE, ZERO STARTS, NO LINE TYPED IN `src/` OR `tests/`** (`STATED`). No way is chosen by this paper.
- Base tree: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/`, `tests/`, and all head/mouth files untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Key file sha256s on `0743e0b4`:
  - `src/core/tick.ts`: `b6057cfee370589d1883a788c76c66fa958d666aff90481c857dccc80e7cf2b1`
  - `src/faces/face.ts`: `962349ee503ae47e081c2fe84336a44434099808b4bdb531ceb76c0c125c79b2`
  - `src/faces/live.ts`: `b6e2ac608cd8b3ca38437eecb8d9ac595a12b3db0241e7a975ba43e830bdf0b5`
  - `src/faces/CONTRACT.md`: `cb767fc29b41392ec43a685fd51f19511b97b03cce82c2d8bac5dfad3c84f357`
  - `src/scenes/sal/built/man.ts`: `c8e6dd980766493e9d5e41eb0d9135842e965ca1384edc3307eb6749472684f1`
  - `src/scenes/men/lookhold.ts`: `fc2f6510ed817f04ad275fabfc1f6d7991a49804bf5cb2cabfdf9a47f071af72`

## (i) Which Lines Step the Look Every Fourth Tick, and Why (`MEASURED` by file read)

- **Lines**:
  - `src/core/tick.ts:33`: `faceStep(c, tick) = Math.floor(tick / (c.tickHz / c.faceStepHz))` (`tickHz = 60`, `faceStepHz = 15`, so `per = 4` ticks).
  - `src/faces/face.ts:87–92, 168` (`faceAt`): `const per = clock.tickHz / clock.faceStepHz; const stepped = input.stepped !== false; const step = faceStep(clock, input.tick); const tick = stepped ? step * per : input.tick;`, then `lookAtTick(world, man, tick, c, input.seat, numbers, input.appliedLook)`.
  - `src/faces/face.ts:363–368` (`turnAt`): identical 4-tick quantization before `lookAtTick`.
  - Note: `lookAtTick` (`src/faces/live.ts:580`) is itself continuous in `tick`. When a built man runs smooth (`!man.stepped`), the built men also hold `shoulders.yaw` at the body's 4-tick step (`src/scenes/sal/built/man.ts:2198–2205`, `src/scenes/vince/built/man.ts:614`, `src/scenes/donnie/built/man.ts:568–569`, `src/scenes/men/headsum.ts:514`).
- **Why (from our own papers)**:
  - `src/faces/CONTRACT.md:124`: *"Stepped: the face changes only on a face step. The steps sit on the night's own tick grid (`faceStep` of `src/core/tick.ts`), not on the line's start, so that every change lands on a whole drawn frame (`clock.note`). ... Inside a step everything the face shows is read at the step's first tick, so nothing changes between grid lines; a blink is the one thing looked for over the whole step."*
  - `src/faces/HANDOVER.md:265`: preserves the 15 Hz stop-motion look (`"The stepped, stop-motion movement stays"`).
  - `src/scenes/sal/built/man.ts:2188–2197` (citing B2864, Dec 7, 2026): when B1298 (4) eased mouth/lids/brows between 15 Hz steps, body reads of the face (`shoulders.yaw` and `breath`) were kept at the body's whole step so the body would not move between its steps (`tests/scene.sal.body-wholestep.test.ts`).

## (ii) What Else Reads the Stepped `shoulders.yaw` (`MEASURED` by file search)

- **`src/faces/`**:
  - `src/faces/face.ts`: `faceAt` lines `290, 294` (seat yaw clamp `finalHeadYaw + look.shoulders.yaw`), `reaimFaceEyes` line `334` (passes `shouldersYaw: face.shoulders.yaw` into `lookAtTick`), `turnAt` lines `450, 454` (same clamp).
  - `src/faces/live.ts`: `lookAtTick` lines `681` (`applySeatYawBound`) and `705` (eyes carry `gy - head.yaw - shoulders.yaw + dart.yaw`).
  - `src/faces/viewer.ts:324` and `src/faces/views.ts:26` (`head.yaw + shoulders.yaw`).
- **Scene & built men**:
  - `src/scenes/sal/built/man.ts`: lines `1166, 1194, 2122, 2133, 2202, 2266, 2317, 2328`.
  - `src/scenes/sal/built/headdrawn.ts`: lines `838, 924–963, 1007`.
  - `src/scenes/vince/built/man.ts`: lines `308–311, 381, 388, 471, 486, 532, 565, 614, 634, 647, 659, 692`.
  - `src/scenes/donnie/built/man.ts`: lines `357, 364, 419, 436, 474, 516, 568–569, 590, 634, 647`.
  - `src/scenes/men/headsum.ts`: lines `331–332, 345, 374–376, 405, 446, 453, 474, 489, 514`.
  - `src/scenes/men/lookhold.ts`: `shouldersYawAt` (`34–35`), `withShouldersHeld` (`84–85`).
  - `src/scenes/men/sip.ts`: lines `436–438, 446, 457–459`.
- **Tests of record**:
  - Faces: `tests/faces.turn-at.test.ts`, `tests/faces.config.test.ts`, `tests/faces.hold-eye-aim.test.ts`, `tests/faces.b2369-yaw-bound.test.ts`, `tests/faces.seat-head-turn.test.ts`, `tests/faces.seat-cap-step.test.ts`, `tests/faces.look.night.test.ts`, `tests/faces.live.test.ts`, `tests/faces.look-ease-turn.test.ts`, `tests/faces.eye-own-forward.test.ts`.
  - Scene/men: `tests/scene.sal.body-wholestep.test.ts`, `tests/scene.sal.joined.test.ts`, `tests/men.lookhold.test.ts`, `tests/men.pacebefore.test.ts`, `tests/men.pacejoin.test.ts`, `tests/men.pacestep.test.ts`, `tests/men.reachlook.test.ts`, `tests/men.salglassbetween.test.ts`, `tests/men.salholdstands.test.ts`, `tests/men.secondturn.test.ts`, `tests/men.joinread.test.ts`, `tests/men.sip.test.ts`, `tests/men.sipease.test.ts`, `tests/men.siprelease.test.ts`, `tests/men.wrists60.test.ts`.
  - Unread: `tests/faces.eye-disc-drawn.test.ts` stays NOT READ (`UNKNOWN` beyond its comment mention of `lookAtTick`).

## (iii) What Way A and Way B Would Each Take on Our Side & What Each Could Break (`STATED` from file read)

- **Way A (chest's yaw asked unstepped on the part's ticks)**:
  - **On our side (`src/faces/`)**: `0` lines required if Sal's scene calls existing unstepped `lookAtTick(...)`, `turnAt({ ..., stepped: false })`, or `faceAt({ ..., stepped: false })`. Changing `faceAt` itself to return unstepped `shoulders.yaw` when `stepped: true` would touch `src/faces/face.ts` (`faceAt` and `turnAt`) and break the `stepped` contract.
  - **What it could break**:
    - Gaze sum (`shoulders.yaw + head.yaw + eye.yaw`): drifts on off-step ticks unless the caller compensates eyes via `withShouldersHeld` / `reaimFaceEyes` (`tests/faces.hold-eye-aim.test.ts`, `tests/faces.live.test.ts`).
    - B2864 whole-step body rule: turning the chest between 4-tick body steps conflicts with `src/scenes/sal/built/man.ts:2188–2205` and `tests/scene.sal.body-wholestep.test.ts` unless scoped to the part's ticks or re-ruled.
    - Parity across `headsum.ts`, `headdrawn.ts`, and `tests/faces.turn-at.test.ts` if `headsum.ts` does not mirror the same unstepped rule or if `faceAt` itself is altered.
    - `src/faces/CONTRACT.md:124` and `tests/faces.config.test.ts` if `faceAt(..., stepped: true)` itself is altered.
- **Way B (one kept number in the man's state, engine's side)**:
  - **On our side (`src/faces/`)**: exact field spec is `NOT READ` (not in our files). If consumed solely by Sal's scene's `man.ts` via `withShouldersHeld` / `reaimFaceEyes`, `0` lines in `src/faces/face.ts`. If `lookAtTick` (`src/faces/live.ts:580`) must read it (like `lookFromShoulders`), it takes adding the field to `FaceWorld["men"][man]` (`src/faces/types.ts`) and reading it in `lookAtTick` / `lookFromNow` (`src/faces/live.ts`) while keeping `faceAt` a pure function of `(world, tick)`.
  - **What it could break**:
    - If `lookAtTick` output changes on existing ticks: `tests/faces.config.test.ts` (snapshot), `tests/faces.look.night.test.ts` (per-tick turn bars), `tests/faces.b2369-yaw-bound.test.ts`, `tests/faces.seat-head-turn.test.ts`, and `tests/faces.seat-cap-step.test.ts`.
    - Cross-man / cross-reader parity (`src/scenes/sal/puppet/system.ts`, `src/scenes/men/headsum.ts`, `sal`/`vince`/`donnie` `man.ts`, `turnAt`) if the kept state is written or read inconsistently.
    - Eye lateral stops (`tests/faces.hold-eye-aim.test.ts`, `tests/faces.donnie-m74-eye-aim.test.ts`) if holding/damping `shoulders.yaw` pushes the remainder onto the eyes.
