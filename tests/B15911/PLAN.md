# B15911 · Suggested private shop eligibility

Static proposal, not implementation or release approval. Reuses [B15903](../B15903/RESULT.md) and its [numbers](../B15903/numbers.json), commit 2537a800f, production line references at a01a7544. No new starts. The 27th group menu.tap belongs to B15895 (menu.ts:198 onward), not the 26 here. All indices below are **zero-based**; file suffix = index + 1. Paths without prefix are under src/shop. Values are dry pre-panner, pre-room, pre-guard; no hearing or live-peak claim.

## Hold three at the existing default

| ID | Keep | Evidence and reason |
|---|---|---|
| shop.under | 0 | buying.ts:525,812,851; src/sound/under.ts:19–76. Sal's reach (2.48 s) precedes slide (1.31 s); live arm deferral does not fix index 1's +10.53/+10.49 dB mono loudest 50 ms (Opus/MP3). |
| tonic.splash | 0 | items.ts:885–925, hears.ts:443–454,1045–1075,1501. Alternate −10.98/−10.91 dB and onset 987→80 ms, crossing same-tick grow's 109/126 ms. Leave seam and motion are not a cooldown. |
| ball.wall | 0 | hears.ts:2147,2175–77. All distinct pairs exceed 0 dB in at least one stress case: 0/1 +1.04, 0/2 +0.96, 1/2 +1.80. Existing 0/0 same-tick +5.02 is itself risky; freezing is not a fix. |

## Restrict six by membership, retaining shipped rank order

| ID | Keep | Evidence and reason |
|---|---|---|
| coins.single | 0,1 | items.ts:403–407; audio/records/coins.single.md. Man hit: keep short felt proxies, not the wooden ring (2 ends 896 vs 244/253 ms; listenFirst). No evidence of wood here. Roll opening is break + scatter. |
| crackers.single | 0,2 | engine.ts:1165–1173; items.ts:614–620. Loose one consumed once or man hit, pull silent. Existing 0 and index 1 flagged first 5 ms; avoid newly exposing 1 (Opus R −28.82 vs −24.02 dB RMS50). |
| darts.wall | 0,1 | engine.ts:1008; audio/records/darts.wall.md. Stuck outside board. B59 reduced index 2 another 1.7 dB; mono spread 1.79/1.72. |
| tape.buttons | 0,3 | boomkeys.ts:142–185; items.ts:451–491. Only pair ≤−1 (−1.73). Different keys may coincide, same key needs clear then reentry; release-of-deck gate is separate. Play can add load, hiss, music. |
| ball.floor | 0,1 | hears.ts:2175–77. Only pair ≤−1 (−2.29); ≥0.3 m/s, no family cooldown in this reader. |
| ball.table | 0,2 | Same reader, felt/rail. Preserves 0 at −1.91; 0/1 reaches +0.36. |

Pair figures are worst channel 4× estimates in dBFS across both codecs, both orders at unity and 0/1/2 ticks apart only, not observed play or bounds at other delays. Flags in public/audio/manifest.json listenFirst are review, not rejection.

## Keep all pieces for seventeen

| Eligible indices | Path and reason |
|---|---|
| menu.pick 0,1; shop.slide 0,1,2 | menu.ts:129; buying.ts:851. Card lift and Sal slide, low mono spread. |
| darts.board 0,1,2,3; darts.bounce 0,1; ball.head 0,1 | engine.ts:1008,1155; items.ts:366,395; hears.ts:2178. Distinct board, deflection/floor and head cues. No flagged alternate. |
| coins.scatter 0,1 | items.ts:403–404. Same roll action; verify break co-start. |
| camera.shot 0,1; camera.print 0,1 | items.ts:411–421. With charge at same tick, worst estimated peak still existing 0/0; next snap ≥180 ticks. Existing dry overshoot remains open. |
| spray.burst 0,1,2; spray.shake 0,1; fire.ball 0,1 | items.ts:547,571–572; hears.ts:2173,2196. Retain stream stop and shake threshold. Fire alternate +2.71 dB short-window at most but whole mono RMS within 0.17 dB. |
| crackers.string 0,1 | items.ts:604–605. Same-tick fuse, alternate starts ~65 ms earlier; whole mono RMS within 0.06 dB. Verify together. |
| ext.pin 0,1; ext.down 0,1; drop.can_floor 0,1 | items.ts:636; hears.ts:2172–74. Pin, tank landing and can landing have no identified semantic split or mono parity failure. |
| tonic.open 0,1; tonic.grow 0,1 | items.ts:708,896,911,925. Grow alternate +1.29 dB short-window Opus but whole mono RMS within 0.60 dB. Check growth vs no-change. |

## Policy and controls

Keep explicit take/gain, keyed, loop, stop, music and non-shop rows untouched. Filter before excluding the last logged piece per ID, including explicit history. Preserve independent seeded piece and level streams, order, geometry and tick. Use src/sound/log.ts:64–96,152–166 and tuning.ts:16–28 on genuine measured impacts; do not invent velocity. Unmetered eligible actions: nominal unity, existing seeded ±1.5 dB plus trim once, capped at 1 and rounded to six places (some unity ties). No new trim, boost or blanket −9 dB. Two-piece exclusion forces alternation after the first choice. Holds remain open exceptions to kit/12-SOUND.md §4/8, not final compliance.

Before acceptance compare seeded repeat, distinct seeds, actual eligible paths and explicit controls, slow/fast impact, same-key rearm vs distinct buttons, multi-ball contacts, late bunching, interrupted Sal, tonic growth, man/roll coin and all camera combinations. Require unchanged non-audio state and timing, measured pre/post guard both codecs with room and speech. Do not manufacture cooldowns or infer public safety from dry measurements.
