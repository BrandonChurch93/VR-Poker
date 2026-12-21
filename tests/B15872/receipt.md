# B15872 · Desktop watch-pad cancellation

Leave fired at tick 739 on the baseline even though the pointer had left the pad and returned inside one pointermove. The candidate canceled that hold and accepted one fresh press. **Set my seat again passed on the candidate only**: the initial observer used the input name rather than the UI item and stopped before the excursion. The ordinary cash drag matched its endpoint-only control in both completed runs.

## Scope

The [observer](https://github.com/BrandonChurch93/VR-Poker/blob/99ff45046dabc7feb4cc79b169009cf52bc6818d/tests/B15661/pads.test.ts#L201-L290) executes the production point mapper and pointermove listener in a Node VM. Synthetic samples drive the game's mouse reader and ticked hands. It checks absent, empty and in-pad samples before the decisive out-and-back path, then checks no late activation and one fresh press. The separate cash bench compares position, wrist and saved mouse state. This is not a browser, hardware, hosted, release or whole-suite check.

The baseline is [BN](https://github.com/BrandonChurch93/VR-Poker/commit/d8a7906215f926f64056f2ef6f153a3d72aac60a) with [test additions only](https://github.com/BrandonChurch93/VR-Poker/commit/260cb3dc7518e2c3ed152f059d0f99ff56b8bd34). The [production fix](https://github.com/BrandonChurch93/VR-Poker/commit/69b47bd037fcb1ed5223d22d5860a8572756e2fb) and [tested candidate](https://github.com/BrandonChurch93/VR-Poker/commit/99ff45046dabc7feb4cc79b169009cf52bc6818d) have the identical src tree `5a8a2983d3137fd42d4352cdff85d54334fe87bd`. The latter changes only the two new preconditions at lines 237 and 242 to compare with `item(p)`: Leave remains `leave`, Seat maps to `setSeat`. There was no corrected Seat baseline run.

## Execution record

December 21, 2026, MST. Times and return codes reported by the verifier. The verifier used the verified external reference copy and the following focused command:

```sh
timeout 90s ./node_modules/.bin/vitest run tests/B15661/pads.test.ts -t B15872 --maxWorkers=1
```

| Attempt | Time | Revision | Exit | Result |
| --- | --- | --- | --- | --- |
| 1 | 00:31:58.417–00:32:01.440 | 260cb3d | 1 | Sparse checkout missing sound/sounds.json. No case ran. |
| 2 | 00:32:41.348–00:32:52.989 | 260cb3d | 1 | Leave reproduced; Seat precondition failed; cash passed. Seven filtered out. |
| 3 | 00:33:30.165–00:33:43.799 | 99ff450 | 0 | All three selected cases passed. Seven filtered out. |

The SHA-256 digests below were independently checked on the verifier's original combined logs. The copies here omit terminal color codes, local checkout paths and trailing whitespace; they are not byte-identical to the originals.

### Attempt 1

Raw SHA-256: `fea90d965e52f215f18a59dbdcba13a93f12c7697c5788154b21a34417c1aed5`

```text
RUN  v4.1.12 <checkout>

 ❯  unit  tests/B15661/pads.test.ts (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL   unit  tests/B15661/pads.test.ts [ tests/B15661/pads.test.ts ]
Error: Cannot find module '../../../sound/sounds.json' imported from <checkout>/src/scenes/room/room.ts
 ❯ src/scenes/room/room.ts:6:1
      4| // No drawing and no three.js here: this file runs in Node, in the tes…
      5| // Nothing plays a sound: a sound is a row in the log (addSound), with…
      6| import soundList from "../../../sound/sounds.json";
       | ^
      7| import { valueAt } from "../../core/random";
      8| import { addSound, HAND_SIDES, type Ctx, type HandSide, type Inputs, t…
 ❯ src/scenes/room/views.ts:6:1

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  07:32:00
   Duration  766ms (transform 482ms, setup 0ms, import 0ms, tests 0ms, environment 0ms)
```

### Attempt 2

Raw SHA-256: `f52ece3d87cfa079bc6d2cb0d3c31e9ad147e53d02e6107bec2812bdd6d20425`

```text
RUN  v4.1.12 <checkout>

stdout | tests/B15661/pads.test.ts
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

 ❯  unit  tests/B15661/pads.test.ts (10 tests | 2 failed | 7 skipped) 5427ms
   ↓ key on seat: requires a full second of real contact after travel; fires once
   ↓ key on leave: requires a full second of real contact after travel; fires once
   ↓ pointer on seat: requires a full second of real contact after travel; fires once
   ↓ pointer on leave: requires a full second of real contact after travel; fires once
   ↓ no hover, short hold, slide-in, off-and-back, cross-pad or delayed commit; fresh attempt required
   ↓ an ordinary drag starting outside cannot slide onto Leave; no stale pad after Help closes
   × B15872 coalesced off-and-back cancels leave until a fresh press 3635ms
   × B15872 coalesced off-and-back cancels seat until a fresh press 1509ms
   ✓ B15872 coalesced samples do not steer an ordinary cash drag 235ms
   ↓ outside-pad dial, H and ordinary house-card pickup remain available; occupied hand cannot leave

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL   unit  tests/B15661/pads.test.ts > B15872 coalesced off-and-back cancels leave until a fresh press
AssertionError: expected [ [ 'watch.leave', 739 ] ] to deeply equal []

- Expected
+ Received

- []
+ [
+   [
+     "watch.leave",
+     739,
+   ],
+ ]

 ❯ tests/B15661/pads.test.ts:251:21
    249|   move(at, [at, away, at]); // parent event ends on the original pad
    250|   step();
    251|   expect(d.presses).toEqual([]);
       |                     ^
    252|   expect(w.ui.hold).toBeNull();
    253|   move(at, [at]); step(160);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL   unit  tests/B15661/pads.test.ts > B15872 coalesced off-and-back cancels seat until a fresh press
AssertionError: expected 'setSeat' to be 'seat' // Object.is equality

Expected: "seat"
Received: "setSeat"

 ❯ touch tests/B15661/pads.test.ts:237:29
    235|     d.down(at);
    236|     for (let i = 0; i < 140 && !w.ui.hold; i++) step();
    237|     expect(w.ui.hold?.item).toBe(p);
       |                             ^
    238|     const first = moreOf(w).watch.touchingSince;
    239|     move(at); step();
 ❯ tests/B15661/pads.test.ts:248:3

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 1 passed | 7 skipped (10)
   Start at  07:32:43
   Duration  9.47s (transform 3.09s, setup 0ms, import 3.88s, tests 5.43s, environment 0ms)
```

### Attempt 3

Raw SHA-256: `4d69368c9c70440493a0e7094a938523e735acdd5852db0bfcfc976869eee226`

```text
RUN  v4.1.12 <checkout>

stdout | tests/B15661/pads.test.ts
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

 ✓  unit  tests/B15661/pads.test.ts (10 tests | 7 skipped) 7443ms
   ✓ B15872 coalesced off-and-back cancels leave until a fresh press  4594ms
   ✓ B15872 coalesced off-and-back cancels seat until a fresh press  2562ms

 Test Files  1 passed (1)
      Tests  3 passed | 7 skipped (10)
   Start at  07:33:32
   Duration  11.38s (transform 3.03s, setup 0ms, import 3.77s, tests 7.44s, environment 0ms)
```
