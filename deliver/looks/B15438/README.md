# B15438 · Sal, separate passes after tonic

Gameplay only. Hold for paired B15441 playback before integration. AD base
819c604dc8f6cde9c6f0efa645888a668dcb7a0e, frozen check
1923920d59b8ad5d40a682b7146e628995adde9c, candidate
a429b4a782291c4e5fde641104a53d9633f849eb. The patches.test.ts blob on
both runs is 06de6f384a754a96c3f7d602b3253d22fc02aece.

## Scope and boundary

Kit/13 §5, addendum 001 §4 and script/shop_events.json:461–472 distinguish
the tonic hair remaining under running clippers from a return to skin.
B11140's one continuous stroke and B13846's regrowth do not establish two
fresh passes on different parts without regrowth. B14791 and B15081 are
not rerun. This test buys in the game's shop with buyDirect, uses a direct
tonic application, and supplies settled left grip poses and pinch edges
to the shop system. It neither injects cut events for the spatial cases
nor exercises reach, headset tracking, poker progression or audio playback.
The separate generic script control uses direct calls.

## Coordinates

On both current Tripo tiers, the existing whole shell's fromPoints indices
give the rest scalp vertices. The measured inverse head-bone matrix times
the skin world matrix gives bone X = 1.54999995 × local X plus effectively
zero translation. Radially project in headDrawn axes after undoing q; add
middleOwn.x (−2 mm) and divide by 1.55. The split at 23 mm is the midpoint
of the existing 16–30 mm taper, not a new contact gate. Of points in the
existing grown mask's eligible directions and outside the taper, zero of
733 rough and zero of 11,630 film disagreed with their rest-coordinate
zone. No exact-location claim within the feather. The turns are controlled
head poses at ±1.22 rad, using points from that tier.

The optional salNewHairMask bits are 1 centre, 2 negative X and 4 positive X.
With salNewHairCut true and no mask, read centre only. Whole and bald have
no mask. Do not turn a continuous stroke into a separate cue per zone.

## Runs

Estimate 35 s and cap 70 s each, 12 GiB free before both. External copy
verified. Command: `timeout 70s node_modules/.bin/vitest run tests/B15438/patches.test.ts --reporter=verbose`.

- base.log: exit 1 in 4.74 s. Two tier tests failed, script control passed.
  Both orders on both tiers: cut, skin, skin, skin; one cut loop.
- candidate.log: exit 0 in 4.40 s, 3/3. After 95 withdrawal ticks per
  pass, both orders on both tiers gave cut, cut, cut, skin. Masks 1→3→7
  and 4→6→7. Three play/stop pairs for clip.cut, one clip.buzz start.
  Tonic restored the six-key whole record without another shuffle cue;
  the same pair then cut the negative flank, and night reset returned bald.

Two starts used. Third reserved for independent joint verification. No
typecheck, legacy suite, new render, visual judgement or delivery claim.
