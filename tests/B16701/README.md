# B16701 — one pickup, two centres

The connected pickup panner followed the world. It did not follow the visible
card instances in this controlled interaction. The table gives each of the same
five IDs exactly one row; no extra hand, proxy, interpolation or head estimate
was used. No gameplay, stock test, audio or draw system changed.

| Man | Peak panner to mesh (mm), before expiry | Variant / tick | Lift-only peak (mm) | Above 50 mm / active ticks | Post-expiry peak (mm) |
|---|---:|---|---:|---:|---:|
| Sal | 353.064 | 2 / 1096 | 312.420 | 231 / 235 | 314.321 |
| Vince | 232.045 | 1 / 1072 | 147.639 | 220 / 235 | 230.636 |
| Donnie | 224.456 | 0 / 1096 | 111.040 | 221 / 235 | 225.642 |

These summary values apply separately to both rough and film. Per man per tier:
2 row + 31 lift + 202 up ticks, then 32 tail samples pooled over three variants.
50 mm describes frequency only, not a new bar. Source to world was 0 mm at
logged precision, including the first write within the B16435 tolerance of
0.001 mm. The world is stationary after the lift here. From tick 1100 the
action has expired and the source must retain its last verified centre;
the controlled fixture does not select a new action. Do not interpret this
tail as a naturally played hand. No conclusions about audibility, incidence in
normal play, obstructions, gameplay timing or XR eye submission.

## What was compared

- Seed 16435, B16435 controlled pickup timing (variants 0/1/2 lift at grab
  minus two, plus two, or the same tick), deck through dealCard and stepPaths,
  action set from 1000 until 1100. Sound stepped and scene sampled at the
  same tick before increment. No game night, browser, rendered frames or audio
  output. Built body GLBs on disk, Sal with head, other two as in carryfan.
- src/sound/system.ts:735,1056 marks the pickup and updates the cohort.
  src/sound/card-fan.ts:16–49 validates identities and averages Thing.p.
  src/sound/player.ts:964,1658–1660 places the start and moving voice. The
  test reads the connected FakePanner of the sole FakeSource for the matching
  buffer. FakeAudio.advance advances time, not automatic onended callbacks;
  sampling stops strictly before the 1.48 s buffer end at rate one, age 0–88
  at 60 Hz. No late decode or cohort substitution requested.
- src/scenes/table/cards.ts:2084–2104 uses the fixed seat hold for world
  positions. src/scenes/table/draw.ts:2044–2100 applies the animated hand,
  played share and card path to the drawn cards. Read each instance origin
  by ID from the actual every card mesh (draw.ts:1559–1560,2240–2242;
  src/core/instances.ts:183–199), including its matrixWorld, then average.
  This is the same centre convention as tests/table.carryfan.test.ts:50–62.
  No fanAim or ideal pose used. B16435 pins the world rather than that mesh;
  no recommendation to replace one with the other without review.

## Receipts

Base e9e0f1f736f71dfbe3400af81d9cc6b3b389d23e, test commit
889cee6b0b1b138fae8b498e8484f54d8d4955af. Three starts including setup,
no retries of the observation. B16701-setup.log: 15/15 detached copy check,
lock-matched dependencies reused. B16701-result.log: sparse helper expansion
stopped before test on an unavailable emulator record PNG. B16701-final.log:
only required helper file patterns, no lazy fetch, npm test -- tests/B16701/mesh.test.ts
passed 2/2. Combined exit 1: scoped strict tsc with only src/core/facts.d.ts
and tests/B16701/mesh.test.ts as roots reports TS2339 at
src/scenes/men/gesture.ts:117,168,247. The ManState.heldBusiness augmentation
is in src/scenes/sal/puppet/system.ts:61–68, not explicitly included in
those roots. No full typecheck result inferred. No starts remain.

Strip terminal colours to parse JOIN (tier, man, variant, mark, lift, take,
seconds, five IDs) and TRACE (tier, man, variant, JSON samples). Each sample:
tick, phase, source–mesh mm, source–world mm, world–mesh mm, then source xyz,
world xyz, mesh xyz in metres. Active peak excludes tail. Raw final log SHA256
dfcb86e158eec24272d017c08532d78a46247ebd95316ec3cc7470e6ce995913.
