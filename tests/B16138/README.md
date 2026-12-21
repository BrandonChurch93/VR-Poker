# AA · B16138 and B16141 · Dec 21, 2026 MT

Typecheck passed. The combined serial unit run was **red: 246 passed, 3 failed, 0 skipped** across 20 files. All nine B16138 files passed. This is a sanitized receipt, not a raw log, a whole-night run, a browser check or a claim about gameplay.

## Inputs and starts

Detached sparse checkout of `lead/join-b16140`, commit `38b065a970f7f1f2a908da40ab3e6cd4b804015d`, tree `36da0f28c816cb65581df3c699bbafd348f63392`. The tracked diff was empty before and after. No installs, edits to the product or retries on this machine.

- Preparation: `git fetch --no-tags --filter=blob:none --depth=1 origin refs/heads/lead/join-b16140`, `git worktree add --no-checkout --detach` at the exact commit, `git sparse-checkout set --no-cone` with explicit inputs, then `git read-tree -mu HEAD`. Checked every tracked TS input under src, tools and tests, plus the selected files. Included source, config, scripts, sound, supporting JSON and TS imports, Vite config and tools, 14 first-set bed files and four hand GLBs.
- Reused an existing dependency install by link after byte-comparing package.json and package-lock.json. Lock Git blob `311fe9aedbe1735f976057892739a223459a5644`; public/audio/manifest.json Git blob `c6816c8153126ecab13ea1157950b1a9bbeb37aa`. Vitest 4.1.12.
- `VRPOKER_REFERENCE_COPY` explicitly pointed to a previously separate copy under out/work, checked with `sha256sum --check --strict --quiet MANIFEST.sha256` inside that copy and the stock `prepareReferences()` verifier against tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. No master checkout.
- Before each local group: checked available bytes ≥ 5 GiB; GNU `timeout --signal=KILL` on the group at twice estimate. Times below are wall seconds. The earlier sibling preparation is stated by the lead, not measured here.

| Scope | Estimate / cutoff | Actual | Free bytes before | Outcome |
|---|---:|---:|---:|---|
| B16138 #1 sibling prep | not measured here | 0.206 | unknown here | HTTP 429 |
| B16138 #2 shared AA prep | 90 / 180 | 4.609 | 15,377,317,888 | exit 0 |
| B16141 typecheck | 60 / 120 | 9.012 | 15,257,063,424 | exit 0 |
| B16138 #3 + B16141 units | 240 / 480 | 188.695 | 15,257,055,232 | exit 1 |

## Commands and results

Exact payloads in Bash, with the verified copy exported as above. Typecheck invokes `tsc --noEmit`. The unit command below is one launch with brace expansion.

```bash
time timeout --signal=KILL 120s npm run typecheck
time timeout --signal=KILL 480s node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/{sound.key-payment,hands.shortcuts,hands.moves,hands.bet,hands.reader-relanding,B15213/payment-feedback,table.paid-call,table.paidnow,table.heldpush,table.moneydrop,table.physics,hands.mouse-rising-dial-b16122,hands.mouse,hands.mouse-watch-busy,hands.mouse-watch-glass,hands.watch-button,sound.sip-place-b16125,hands.sip,livesound.places,tools.mix}.test.ts
```

| File under tests/ | Passed / total | Time ms |
|---|---:|---:|
| sound.key-payment.test.ts | 24 / 24 | 8780 |
| hands.shortcuts.test.ts | 67 / 67 | 209 |
| hands.moves.test.ts | 36 / 36 | 4018 |
| hands.bet.test.ts | 2 / 2 | 34324 |
| hands.reader-relanding.test.ts | 1 / 1 | 1059 |
| B15213/payment-feedback.test.ts | 5 / 5 | 4526 |
| table.paid-call.test.ts | 0 / 2 | 19488 |
| table.paidnow.test.ts | 1 / 1 | 6079 |
| table.heldpush.test.ts | 4 / 4 | 522 |
| table.moneydrop.test.ts | 3 / 3 | 1185 |
| table.physics.test.ts | 4 / 5 | 3720 |
| hands.mouse-rising-dial-b16122.test.ts | 10 / 10 | 6117 |
| hands.mouse.test.ts | 28 / 28 | 4700 |
| hands.mouse-watch-busy.test.ts | 24 / 24 | 45819 |
| hands.mouse-watch-glass.test.ts | 5 / 5 | 8856 |
| hands.watch-button.test.ts | 15 / 15 | 1009 |
| sound.sip-place-b16125.test.ts | 9 / 9 | 301 |
| hands.sip.test.ts | 4 / 4 | 15907 |
| livesound.places.test.ts | 1 / 1 | 128 |
| tools.mix.test.ts | 3 / 3 | 1596 |

## Transcribed terminal excerpts (not raw; color, spacing and context omitted)

```text
FAIL unit tests/table.paid-call.test.ts > one immediate Call before pickup makes exactly one payment and delivers the lighter
FAIL unit tests/table.paid-call.test.ts > one Call while Sal carries a paid price makes exactly one payment and delivers the lighter
AssertionError: expected 'draw' to be 'turn' // Object.is equality
Expected: "turn"
Received: "draw"
tests/table.paid-call.test.ts:50:26

FAIL unit tests/table.physics.test.ts > Pass 12: Table Prop Physics & Grab-Drop-Throw Boundary-Clamp Audit > produces bit-exact identical state across two independent runs of a 300-tick deterministic grab/drop/throw fuzz stream
AssertionError: fuzz-seed-2027: expected [ …(7) ] to deeply equal []
- []
+ [
+   "fuzz-seed-2027-tick-175: house_card insideASolid(Donnie) at [0.8406, 0.9400, -0.2807]",
+   "fuzz-seed-2027-tick-176: house_card insideASolid(Donnie) at [0.7989, 0.9400, -0.2467]",
+   "fuzz-seed-2027-tick-177: house_card insideASolid(Donnie) at [0.7573, 0.9400, -0.2127]",
+   "fuzz-seed-2027-tick-178: house_card insideASolid(Donnie) at [0.7156, 0.9400, -0.1786]",
+   "fuzz-seed-2027-tick-179: house_card insideASolid(Donnie) at [0.6745, 0.9400, -0.1451]",
+   "fuzz-seed-2027-tick-180: house_card insideASolid(Donnie) at [0.6373, 0.9400, -0.1146]",
+   "fuzz-seed-2027-tick-181: house_card insideASolid(Donnie) at [0.6044, 0.9400, -0.0877]",
+ ]
runFuzz tests/table.physics.test.ts:536:47
tests/table.physics.test.ts:558:18

Test Files 2 failed | 18 passed (20)
Tests 3 failed | 246 passed (249)
Duration 186.38s (transform 3.51s, setup 0ms, import 14.83s, tests 168.34s, environment 2ms)
```

The two purchase fixtures stopped at the pending-decision assertion, before checking the intended Call and delivery. In physics the two seed-2026 runs had already matched at line 555; the failure was the third run's solid-intersection check, not a mismatch between the first two. No B15987 table.sim or historical B16074 paired proof rerun. Free bytes after: 15,243,702,272. No retry.
