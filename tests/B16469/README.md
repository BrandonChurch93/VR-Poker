# B16469 — from a shop action to a playing source

On the pinned input all **60 buy/use events with moments** produced their expected answers at seed 1987. A check that ends a few seconds after the action would miss real responses. The slowest pair waited 17.30 seconds for their own first line. [All 82 raw case records](trace.jsonl) are the expanded run's TRACE69 payloads in order. Failures: none; no unexplained missing eligible reaction observed in these paths.

## What was measured

The stock gags were played one per fresh live `night.later` world with captions on, through the original game, shop, talk, men, UI and sound systems. Only the shuffle case needs autoplay. The gags supply action presses, including scripted aim, catches and targets. These are not physical-use tests. No line, spoken boundary, event, readiness override, picked moment, or modified random stream is supplied. Each case stops after its target clears or at a fixed horizon, not at night end.

The observer joins the first target dispatch to the exact game `thing_done` by name and happened tick. It samples `shopMomentPending` at the event's own stamp, and observes production calls to `takeSaid` without taking an extra turn. In the trace, `acts` is [kind, ID, tick, stage direction]; an empty direction does not imply a missing line. `physical` records matching men's waiting/gesture tags, not inferred motion or proof of a completed animation. A spoken response needs its moment, start tick, speaker, transcript cause and UI caption. Each entry of the target moment is checked, not just the first one. The caption is the text observed in the live UI with layout whitespace flattened, not a screen capture. The two wordless cues must have no caption.

Every tick a second production player reads the world's actual sound log. A success requires a non-silent positive-gain play at the named speaker's mouth, plus the corresponding buffer/take starting on that tick and reaching the device graph. The page singleton reads the disk manifest and word timing only. The monitor uses a warm subset of that manifest, local Opus files, an Ogg-granule duration stand-in for decoding and FakeAudio. This is not a browser load race, face-readiness, PCM, recording-identity, rendered-caption, mix, audibility or headset test. Source start is not proof of sustained playback.

## Primary results

- 20 buy and 40 use events with moments: 80 starts, 78 spoken (Sal 36, Donnie 25, Vince 17) and two wordless cues (Sal G5.r01, Vince G5.r02). The 79 distinct IDs are 75 G speech, C9.03, C9.04 and the two cues. G4.15 starts in both first-purchase scenarios because these are separate worlds.
- All 60 showed pending on the game's receipt tick. In 58 the first answer began later. Thirteen targets also showed an explicit matching waiting tag and gesture, separate from the voice queue. The other paths do not all use this gesture mechanism.
- From dispatch to first own line: `use.hairspray.fire.sal` and `use.hairspray.fire.vince` each 1001 → 2039 (1038 ticks at 60 Hz); `use.bottle_rocket.spent` 1120 → 1876 (756 ticks). The fire event for the table is distinct from the man's response. The test does not attribute every intervening tick to a particular blocker.

[Addendum 001 §9](../../kit/addenda/001-shop-lines.md) protects the level-2 wait; none was shortened. The successful target records did not retain the entire same-world floor history, so the exact lines ahead are unknown. The separate general fire case (same Vince action presses per [gags.ts](../../src/shop/gags.ts), not Sal's target) dispatched at 1001 and logged G4.05 at 1184, G4.06 at 1476 and G4.07 at 1949. The separate launch case dispatched at 940 and logged G4.18 at 1248 and G4.19 at 1471; it does not press spent. Those starts fall inside the corresponding wait windows by tick number, not proof of the blocking queue in the other worlds.

## Additional physical and negative controls

| Path | Cases | Target starts | Observation |
| --- | ---: | ---: | --- |
| gag | 61 | 80 | 60 voiced targets plus the silent flare purchase |
| touch | 18 | 22 | One per item, including flare. Production card reader saw tile and Buy taps from scripted finger poses, not injected button presses. All 17 other purchases spoke. |
| held | 1 | 3 | Scripted buy; the left hand takes the delivered deck and pinches, no use press. Shop heard work boombox.play at 1140; pending 1141. Donnie G3.19 at 1192, Sal G3.20 at 1406, Vince G3.21 at 1668. |
| hair | 1 | 0 | After G5.13 at 1303 and tonic growth, clippers delivered at 2932. G5.m01 note at 2932: sal=bald false. |
| shared | 1 | 0 | Firecrackers used G4.15 at 861. Bottle rocket delivered at 2932; the G4.m09 note reports no line left or chance, and its only entry is once with chance 1. |

Total: 105 target starts across 82 separate scenarios, not 105 unique files. No refused presses. The null-moment sale was observed in both gag and touch scenarios. These checks count target replies, not every sound on the table.

## Silence boundaries

[Script events](../../script/shop_events.json) and [addendum 001](../../kit/addenda/001-shop-lines.md) give no moment to these 15 names. Only the sale of a flare was exercised as a null-moment target; the 14 uses below are exclusions, not passes. Absence of a reply does not forbid effects, gestures or a separate temper response.

- `buy.flare`, `use.lighter.flame.donnie`, `use.hairspray.spray.vince`, `use.tonic.nothing.sal`
- `use.ball.hit.{sal,vince,donnie}`, `use.quarters.hit.{sal,vince}`
- `use.firecrackers.single.{sal,vince,donnie}`, `use.clippers.skin.{sal,vince,donnie}`

Other intentional silence is state-dependent. G/H speech is once per night, with actions possible after words are spent. Firecrackers and bottle rocket share one sale line. Sal's clippers sale and spray response need baldness. His dart catch has no answer before his warning; Vince's dart reply depends on the catch. Purchases can give way to use, including remaining parts of an exchange. See [triggers](../../src/talk/triggers.ts) and [queue policy](../../src/talk/engine.ts). These are rules, not a claim to have traversed all branches. No answer is expected for a missed camera subject or a tape simply running out.

## Scope versus the earlier probes

[B16455](https://github.com/BrandonChurch93/VR-Poker/blob/6776cf386be1598fcf68693004d26afa890d5c98/tests/B16455/README.md) followed paid firecracker effects, returns and the next deal with a player attached. [B16461](https://github.com/BrandonChurch93/VR-Poker/blob/19092fa7cfd03ca91a0fa4673ae0f0e8adf192ac/tests/B16461/README.md) isolated 100 G/H spoken IDs and checked ready routing on two codecs. Neither established which shop replies gameplay selected. This probe tests selection through source start, including C9 and both G5 cues; it does not retest both codecs or cover all H lines.

## Reproduction

Base fc1164091fe81c60d171cccecaf7be814e37b436, tree ed27f115904c118d0cd3e9efc32c6a6f084fde55. Manifest SHA-256 82f6f9575137270e0d1c84360208fa6b4160b336a1e2653987e8949b7107866f. With pinned dependencies and the verified detached reference copy set via VRPOKER_REFERENCE_COPY, run:

~~~sh
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16469/answers.test.ts
~~~

The first probe passed 1/1 (132.64 s Vitest). The expanded probe tightens checks on every entry, queue clearance, rejected presses and exact spoken text, and adds independent controls. Expanded run: TypeScript exit 0 and Vitest exit 0, 1/1 test in 188.58 s (184.48 s test body). The branch changes only this test directory.
