# B16627 — six coins, one spatial scatter

**One new route at the first landing, not the earlier roll burst.** On the [joined build](https://github.com/BrandonChurch93/VR-Poker/commit/b96002ce8a4c68de198988a499ba32a401c0e5ed), Shift gathered six quarters. Four simultaneous felt landing rows produced one coins.scatter at the first row's position. A small physical rebound followed without a second scatter request or route. This was a low release, not a long throw. There was no later above-threshold landed row, so the visit does not establish suppression for a second hard impact.

## One visit, two distinct actions

The [observer](observe.mjs) drove the desktop with a real Sit click, browser keys, pointer and wheel events. It used the normal paid house menu instead of the order press in the [unit scenario](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/tests/B16617/handful.test.ts#L17-L99). After Shift pickup it aimed at reachable felt [0.12, 0.74, 0.32], lifted with the wheel, lowered and released. The game determined grip, flight, contacts, sound and rest. No scene or gameplay state writes, API wrappers, injected sounds or synthetic contacts.

In [raw.jsonl](raw.jsonl), event ticks are before stepping; images and samples use the completed tick. Each trace.coins entry is [id, where, heldBy, quarterThrow, quarterAt, position, velocity, asleep]. Each loose entry is [id, where, position, inGlass, heldBy, quarterWith, asleep].

| Tick | Raw lines | Observation |
|---:|---:|---|
| 652 | 158 | Player bought quarters for $10, one stack to house. |
| 1602 | 274–296 | bought.1 struck the rail at [0.370149469, 0.752, 0.412650298]. coins.break and coins.scatter take 1, gain 1, source table. Two effects paths via 69 and 72. |
| 1863–1975 | 334–342 | Shift down, pointer down, Shift up; right hand had made.1 and made.1.2 through made.1.6. Three others stayed behind. |
| 2035–2055 | 360–377 | Mouse up at 2038 did not immediately release. On 2055 all six were in air, heldBy null, quarterThrow made.1, quarterAt 2055. This distinction matters: hand motion is not coin flight. |
| 2058 | 378 | made.1, .2, .3 and .4 landed on felt at 0.651552263 m/s. One coins.scatter take 0, gain 0.246102, rate 1, source null and fixed at [0.1225001, 0.740875, 0.321], the first landing. No coins.single. |
| 2059–2065 | 396 | made.1 had upward velocity 0.130310453 m/s after impact, was airborne at y=0.741003321 on 2059, back at y=0.740875 on 2060, asleep by 2065. A table.knock request on 2059 was not a coin replay. |
| 2338 | 396–412 | All nine coins asleep on the table. No more group landings or coin plays. Seats unchanged from pickup; You/ante, $190 available, pot $30, total $800. |

The [table impact threshold](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/src/scenes/table/things.ts#L2048-L2055) explains why a physical recontact need not give another landing row. The [sound handler](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/src/sound/quarter.ts#L41-L79) retires the tracked group on first contact. The browser result covers this recorded group only.

## Native evidence and limits

Raw lines 3–44 show the realtime context and output chain. At the raised-hand snapshot (371) the initial scatter was gone. Lines 379–395 show a single new AudioBufferSource 81 → gain 82 → panner 83 → effects 11 → master 4 → worklet 19 → gain 5 → WaveShaper 6 → destination 2. The parallel room send 82 → 17 is not another source. CDP reported no further effects connection in the rebound phase.

Triggered native object queries (386–388) saw one additional nonlooping stereo 192,000-frame buffer, rate 1, duration 4 seconds, running 48 kHz context, and one new HRTF panner at [0.12250009924173355, 0.7408750057220459, 0.32100000977516174]. These are three reads, not three plays. The route and values are directly observed. Attribution to the logged cue follows the isolated transition and position. Both scatter pieces are four seconds: the [zero-based player index](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/src/sound/player.ts#L702-L705) selects coins.scatter.1 for the handful and coins.scatter.2 for the crack, but duration alone does not identify either file.

Live-mode night.later seed 1987, Chromium 159.0.8154.6, stock step(0) before Sit and step(1) thereafter, sparse draws. Every simulation tick was checked for rows, not every tick rendered. The later block advanced to the next landing or its deadline without intermediate draws. CDP reads can affect garbage collection and timing. No claim about wall-clock latency, actual source start offsets, a particular codec, PCM or hearing; the stock launcher mutes device output.

## New unannotated stills

All are 1280 × 720 desktop captures with rough 960 × 540 game rendering. Raised and settled best show the change in posture. The hand partly hides the coins in the two intervening pictures; the trace establishes the count, flight and rebound.

| Frame | Tick | Bytes | SHA-256 | Git blob |
|---|---:|---:|---|---|
| [raised.png](raised.png) | 2035 | 1050770 | 6df64165c7c2a9dde7d99c2b9d157935b83f224d2070db84d9244e01648a0fab | 3b0002eabbfd338a52648ca579f5fdcf71dd5335 |
| [flight.png](flight.png) | 2056 | 1025955 | 8b6b6bbb17a611c309622b1c1529e5bebeeb355fa9a6cf84f245d0412a63bcbd | 2a4696f23e266b65c672304f40ab4765ef4b2f18 |
| [first.png](first.png) | 2059 | 1024443 | 22edebefeee5fa274eb596aafaedbf67200cb460c21b9a740716b82026f3ac55 | 5aa3301801244d68ea66819780ce3eedf5695ad4 |
| [settled.png](settled.png) | 2338 | 1033558 | 2311aa086f2c55131fd37c7a22d7385e3ce53b8f4cfc153e301f4b3bbab0f344 | f54d6357e6c6012ba3c6ea0816a9a7e4c19b0aaf |

## Provenance

Three starts on Dec 21, 2026 MT, all exit 0, no replay. [Setup](setup.log) 08:34:38, [stock build](build.log) 08:34:51, browser 08:35:52–08:37:46. Free bytes vs 5 GiB plus projection: 13617299456 vs 8589934592, 12461555712 vs 7516192768, 12440530944 vs 6442450944 respectively. Fresh sparse checkout of tree 9c25c47009c657aef8e1d4894e47c539eb17a9d7, copied installed dependencies after exact package and lock comparison. Fresh 16-blob detached copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 checks matched.

Clean standalone stamp with lobby still. Site SHA-256 529b88f32a64405b9cfa48392e4647dc1d1644ad8277e2de4c920462416d9645 unchanged. Zero page errors, missing paths and external HTTP requests. Observer SHA-256 357d4ddee035a9d12a6f0b240e768eebaada7f2ab013f4700e18b0092c08e295; raw SHA-256 297c5843170728ea65145b96f132734cf2c87d9c21730efa6fd13ba27a18f610.
