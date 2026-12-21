# B15441 · Sal's clipped tonic shell — source handoff

Dec 20, 2026 MT. Parent AD 819c604dc8f6cde9c6f0efa645888a668dcb7a0e. Gameplay only, kit/REQUESTS.md entry 8, paired with B15438. No release or deployment.

## Evidence boundary

Source authored only. Zero B15441 test starts here; no earlier start of this new file found. Disk had 4.3 GiB available, below the 5 GiB guard. No installation, typecheck, test, build, rendering, opening of approved pictures or asset analysis here. No claim that the checks pass. Preserve existing tests and check the shared attempt ledger before any start.

The shop owner's stock fixture is tests/B15438/patches.test.ts:25–54 at 1923920d59b8ad5d40a682b7146e628995adde9c. Its author reports positive X scale 1.54999995 and no sign reversal on either head. The shop classifies the middle within 23 mm of zero in rest-scalp x, the midpoint of playback's existing 16–30 mm fade. This is not an independent measurement of that transform.

In src/faces/hair.ts, only a grown Sal with the strip flag consults the optional mask. Bits 1, 2 and 4 are middle, negative x and positive x. Missing or invalid location on a cut uses the old middle. The side on that sign uses the complement of the same smooth middle ramp; both together cut fully. The public key stays the same. The applied state and retained shell each remember the mask. No authored asset, shader, material, head-hit rule, sound or timing change.

## Source trace

The paired shop commit a429b4a782291c4e5fde641104a53d9633f849eb uses src/shop/hears.ts:1419–1421 and clipzone.ts:53–58. It projects the drawn contact to the ellipsoid surface, converts from the head box to scalp x via (projected x − 0.002) / 1.55, and classifies at |x| = 0.023 m. In tests/B15438/patches.test.ts:25–59 the shop owner compares that estimate to the source positions of shell.userData.fromPoints through the inverse drawn head transform for both tiers. The owner reports zero mismatches among 733 rough and 11,630 film eligible points outside the fade. That comparison does not promise perfect agreement inside the fade. The mask accumulates in src/shop/items.ts:849–852, clears at :874 and is carried or removed at src/shop/engine.ts:1965–1966.

AD src/scenes/sal/built/man.ts:514 calls src/faces/body.ts:60–64: the head root is added at identity on the mount. In this branch src/faces/hair.ts:247–270 retains the original scalp points, :297–308 reads their unraised x, :339–348 parents the shell under the head mesh. No viewer-relative sign. The original smooth fade is unchanged for bit 1; the selected side uses its complement:

| Mask | Negative x | Positive x |
|---|---|---|
| 3 | fully cut | original middle |
| 5 | original middle | fully cut |
| 6 | side taper | side taper |
| 7 | fully cut | fully cut |

The same display key sal.grown+sal.grown.strip can now represent different shells. The early return checks applied mask and key (:371–389); the retained geometry checks its own mask (:247,345), including after hiding. An unchanged mask keeps the original fast material refresh. See tests/B15441/strips.test.ts:48–53 and :74–110 for legacy equivalence, same-key changes, repeated draws, hiding and regrowth.

AD src/core/systems.ts:110 → src/scenes/sal/index.ts:26 → built/index.ts:71–97 → built/load.ts:27–39 loads the actual head and body by tier. Built man.ts:1688,2964–2965 calls applyHair after applyFace on the world being drawn; the shell is not a baked head picture. src/world/baked.ts:1–4 covers material layers and backings. A missing built file throws at built/index.ts:73–80. Separately, src/capture/gamescene.ts:61 supplies the shared timer: src/scenes/sal/puppet/limit.ts:14 and puppet/system.ts:2008–2022 allow a stand-in after timeout. That is outside built playback, not another shell path. Any live claim must exclude that case using src/capture/api.ts:837–840 (drawn().fellBack). No live check here.

## Joined verification recipe — not executed

Use a clean, authorized joined checkout with the two stock Sal head files, Node 20 and lockfile dependencies. Use an already verified whole copy under out/ (15/15), never a path inside the original approved directory. Check disk again before each installation or test. Run only after lead approval on the joined candidate, from the repository root. Estimate 60 seconds, cap 120 seconds, one start, no automatic retry.

    git status --short
    git hash-object tests/B15441/strips.test.ts src/faces/hair.ts
    df -h .
    test "$(df -Pk . | awk 'NR==2 {print $4}')" -ge 5242880 &&
      VRPOKER_REFERENCE_COPY="${VRPOKER_REFERENCE_COPY:?set to the verified whole copy}" timeout 120s node_modules/.bin/vitest run --project unit tests/B15441/strips.test.ts --maxWorkers=1 --reporter=verbose --no-color

Expected Git blobs in command order: 54f80d6e24088467faec54f73555913fc4a057e3 and b48e83c60d8c80c4db22f94edc556c852743daf1. AD Sal head blobs: rough f7e0655d1d6983b9ea745dc621edba57651bef6f, film b069756197ec8d64b9c097c6580904c717657c3b.

The two playback cases load the actual head files, compare shell coordinates and colours at each source point for all seven cut masks against whole/short endpoints, check the short height separately, and check public keys, shell reuse, stale flags, non-Sal dispatch, counts, material identity and reset. They do not drive the shop, prove blade reach, or measure a headset. Verify the shop input separately under B15438's own attempt limits.
