# B16615 — one spatial cue for a paid quarter in glass.You

**Pass on the [joined pin](https://github.com/BrandonChurch93/VR-Poker/commit/64bcf7c103cbdcbdee651bc2f995cb88c736fc29).** One physical landing produced one coins.single play at the glass rim on tick 2072, one new native source path, one glass count and one shop count. There was no second coin cue through completed tick 2335. This is a browser graph observation, not an audibility test.

## Comparison with the missing request

The [pre-fix visit](https://github.com/BrandonChurch93/VR-Poker/blob/a0de6f97e6ddb4a59d03d0dda3b6b6947376a495/tests/B16603/raw.jsonl#L366-L371) had the same landing with an empty sound array. Across the two separate visits, all 41 logged inputs matched. All 48 sampled records matched after excluding observation timestamps and the added play row. This compares the recorded fields only, not every internal game value. The three fresh PNGs also matched byte for byte.

Read [raw.jsonl](raw.jsonl) by line number. Events use the pre-step tick; frames and samples use completed ticks. The [observer](observe.mjs) used the actual Sit button, desktop pointer movements, clicks and keyboard input, including a visible house-card order and one non-Shift pickup. It used stock step(0) before Sit, then step(1) with sparse draws. No game-state writes, intercepted audio calls, generated sounds or player modifications.

| Tick | Lines | Observation |
|---:|---:|---|
| 652 | 158 | $10 spent on quarters, one stack to house. |
| 1602 | 273–295 | bought.1 struck rail. Both break and scatter logged; effects paths 69 → 70 → 71 and 72 → 73 → 74. |
| 1747–2035 | 318–355 | Nine coins; made.1 alone in right hand. Glass mouth projected to (834.973422, 574.203898) viewport pixels; mouse up at 2035. |
| 2069, 2072 | 356 | Hand let go; made.1 landed on glass.You at [0.2251161, 0.825, 0.3249525], speed 0.651552263 m/s. One play at exactly that point: source null (fixed position), gain 0.246102, take 1, rate 1, loop false, offsetTicks 0. |
| 2073 | 356–373 | Coin away with inGlass=glass.You. Its retained y=0.850824126 is not the rim. Glass count 1; shop 9 made, 0 gathered, 1 in glass. |
| 2335 | 374–388 | Remaining eight on table. Seat records unchanged from pickup; still You/ante, $190 player, $30 pot and $800 total. No additional single. Next source went to bed bus 12. |

## CDP evidence and limits

The running realtime context was 48,000 Hz. Lines 3–44 show the output graph. Before release (353), five buffer sources and five panners were visible. During release, CDP reported exactly one new AudioBufferSource (78), gain (79) and panner (80). Lines 357–363 show 78 → 79 → 80 → effects 11 → master 4 → worklet 19 → gain 5 → WaveShaper 6 → destination 2, with a parallel room send from 79 to 17. The send is not a second source.

Creation triggered passive object queries. Lines 364–366 contain three views of the same population, not three plays. One additional HRTF position [0.22511610388755798, 0.824999988079071, 0.32495251297950745] matches the rim to within 0.00000002 m on each axis. One additional nonlooping stereo buffer had 12,480 frames at 48,000 Hz, duration 0.26 seconds and playback rate 1. Lines 368–370 report disconnections. Object queries can affect garbage collection and observation latency.

The single event, native route and object properties are direct observations. Linking them to the same named file is an inference from the isolated transition and matching properties. The [player's zero-based piece rule](https://github.com/BrandonChurch93/VR-Poker/blob/64bcf7c103cbdcbdee651bc2f995cb88c736fc29/src/sound/player.ts#L702-L705) selects coins.single.2 for take 1; the build manifest lists 0.29, 0.26 and 0.93 seconds in piece order. Neither file identity by PCM nor the specific codec, exact start offset, device playback or perceptual quality was independently measured. The stock browser is muted. No timing claim is based on wall-clock gaps between CDP messages.

## Raw desktop captures

Chromium 159.0.8154.6, viewport 1280 × 720, rough 960 × 540, night.later seed 1987. These are untouched game frames. Contact is the completed landing; use the event row to establish the impact.

| Frame | Tick | Bytes | SHA-256 |
|---|---:|---:|---|
| [loose.png](loose.png) | 1747 | 1024833 | df41c296ed0240fce09470730988ca217b0a6fd6d0425b6cdda98624e636c158 |
| [aim.png](aim.png) | 2035 | 1024831 | 1f444e648a6cd983cd23ac7a941c5bbaa298d4bf2a1e2acc9c3abadcdde0fc0e |
| [contact.png](contact.png) | 2073 | 1029243 | ed4b803b2e9c13f330e468a0cdbdb76226b2df97111071f2e06af0bdd0afa0f2 |

## Provenance

Three starts on Dec 21, 2026 MT, no retry. [Setup](setup.log) at 08:30:15, [stock build](build.log) at 08:30:27 and observation 08:31:07–08:32:44, all exit 0. Root tree 55e25e96d5bc76cbc19c1e26f371f73f78238614. Exact package and lock match, copied installed dependencies, Node 20.20.2. Separate 16-blob reference copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 checks verified. Reserve plus projection in bytes: setup 14824988672 free vs 8589934592, build 13916827648 vs 7516192768, browser 13622939648 vs 6442450944.

Clean standalone build with lobby still. Site SHA-256 20ff475122101c71e94496774bb763335fa2598cac116bdfcf260097af2e64be unchanged; 3917 files. Zero page errors, missing paths or external HTTP requests. Raw SHA-256 d4f5b2a39f0b8c82d67ac1edd063d9cb1c84e1096871e440e2209c82736abe04. Observer SHA-256 cb525c08091f5a6dd2076a04c1e75b0da5468561f1940ea962d6448eb6159df9.
