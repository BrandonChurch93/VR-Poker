# B15796 · First greeting behind the alternate decoder test

On [BJ](https://github.com/BrandonChurch93/VR-Poker/commit/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487), delaying the alternate decoder test alone changed the first E1.01 sound event from voiced to silent under a brief simulated outage. The five observer cases passed; this means the observations and controls held, not that the game avoided the loss.

## Matched timing

The [fixture](welcome.test.ts) uses first night, live mode, seed 2, with the real talk hook, first engine step, sound loader, pack sharing, prefetch and both [seat waits](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/ui/page/seat-ready.ts#L38-L45). Ready faces and portraits, immediate press at lobby release, fake time in ms, two synthetic voice files, fake audio decoder and only local stub responses. The initial Opus probe always succeeds. Except in D the Opus welcome pack returns 503 twice at 0; except in B it would serve bytes from 1000 onward. The alternate probe's request time is 0 in the [observations](observations.jsonl); its answer time is delayed by the fixture.

| Arm | MP3 probe response | Opus welcome retry after initial pair | Lobby / press release (ms) | Want calls | E1.01 first-tick play |
|---|---|---|---|---:|---|
| A | 6000, decoder rejects | none | 2000 / 4000 | 802 | silent |
| E | 100, decoder rejects | 1100, success | 1105 / 1105 | 221 | voiced, Opus |
| C | 6000, decoder accepts | none | 2000 / 4000 | 802 | silent; MP3 loaded by 6001 |
| B | 1500, decoder accepts | none, primary still unavailable | 1500 / 1500 | 300 | voiced, MP3 |
| D | not requested | not needed | 0 / 0 | 0 | voiced, Opus |

In A versus E only the probe delay changes. The [loader](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/sound/loader.ts#L798-L890) releases the button share before alternate recovery but keeps the same logical key pending. The [primary pack cooldown](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/src/core/packs.ts#L654-L689) can expire without a per-line retry being scheduled. A and C each emitted one E1.01 line and one play with notLoaded and silent set; a late valid file does not change that first event. Each affected arm shared one alternate probe for both lines; no extra early primary transfers, duplicate greeting decodes or unexpected requests. The observer stops stepping the game after tick 1, advancing only the external clock through 6001. This is not a measurement of listening, device timing, a production outage or signed-out access.

## Scope and lineage

The [BH player receipt](https://github.com/BrandonChurch93/VR-Poker/blob/3cd94fa3fecc78fefccda1d3de825d28cdc195a9/tests/B15770/receipt.md) is the source of the local map check, not a BJ build. Its audio-index.9d6773ca.json SHA-256 was 9d6773cad5048bc7e338b4ac222926aaad89f3e7f23b1761090315db65ac563d. Opus probe pack 0 and E1.01/E1.02 pack 1; MP3 probe pack 9 and E1.01/E1.02 pack 10. BH to BJ changed only player.ts and visibility.ts under src/sound. The observer preserves grouping, not pack numbers, byte lengths or other downloads.

The [earlier packed recovery suite](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/tests/page.packed-audio-recovery.test.ts#L116-L340) already covers lost probes, failed decoders and retry. Its held-alternate control puts E1.01 on a separate successful primary pack. Pre-seat primary stalls, startup probes, already-failed asks and the [intentional silent fallback](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/tests/talk.startreading.test.ts#L148-L166) were not rerun. No earlier matching same-key paired seat observation found in the reviewed history. This is loading evidence relevant to [gauntlet 20 and 2](https://github.com/BrandonChurch93/VR-Poker/blob/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487/kit/09-QA-GAUNTLET.md#L28-L47), not the gauntlet itself. No changes to the product, silence fallback or existing tests.

## One start

BJ tree c140061cfed4e5c603cd09c24ab50f5b584045e9 plus observer only. Preparation estimate 6 min, hard 12 min. Invocation estimate 15 s, hard 30 s. Free bytes before staging 5,646,495,744; before invocation 5,618,266,112; after 5,540,159,488. On Dec 20, 2026 MT, from 23:50:45.208528518 to 23:50:53.138128843, elapsed 7.929600325 s. Vitest 4.91 s, 1 file, 5 passed, exit 0. No rerun.

    npm test -- --project unit tests/B15796/welcome.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

The observations are the five JSON stdout rows with terminal formatting removed. Raw local output SHA-256 f36eb12e86d970a28faea02d97a7735cd9a242410ea82891e1df5c336d0c6eba. Observer SHA-256 ff5b657e8641d94c68577e411b65509e800a69e7beae2d8ea8831b6cdf96f612.
