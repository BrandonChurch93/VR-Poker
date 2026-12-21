# Native clock: stopped in the greeting at 0.125×

The sealed J page remained visible, focused and seated, but advanced only 226 ticks in 30.0737 seconds. At 60 ticks per game second that is 3.767 seconds of game time, 7.515 ticks per wall second. The first 30-second check correctly stopped the run below 0.20×. This result measures the software browser on this machine, not a GPU desktop. It does not validate a real-time hand.

## Conditions and stop

Second keyboard start counting the [stepped hand](../RESULT.md), first with the native clock. [Observer](../foreground.mjs) 57ffa37edef6a9502193c5703a55bfc0d16b9ebf, SHA-256 fd558d23afaf2dd4c47518b4b6b8efb410985fa666f8bba395d94f9bd33f54b2. No gameplay API calls to press, step, seek, reset or change settings. Fresh signed-out, stock muted Chromium 159.0.8154.6 using software WebGL2 with the browser frame limiter on. Seed 17, night.first, live, requested 384 × 216, desktop viewport 1152 × 800, no stats flag. No GPU allocation or audio graph branch.

21 December 2026 01:38:41.889 MT, 300 / 600 s, exit 2 at the planned progress stop, 46.583 s process, 46.402 s through closing seal. Free bytes before 11,465,318,400, after 11,464,945,664. [Timeline](timeline.jsonl) and [package inventory](../J.tsv). The Git object pool had grown since build. The unambiguous seven-character build label resolved to the exact full J; only the seal subprocess used core.abbrev=7. Full HEAD, clean checkout, build and all byte checks held pre/post, same site 494930d4fd37099105600f4f79cdb5c34eb5e97eb0aef191ec697cfc579fe7ab.

[Lobby image](lobby.jpg) before timing. [Visit](visit.json): trusted Sit at page 13,322.4 ms, active at 13,328.5 ms, both tick 0. Trusted Backquote down at tick 4 and up at 8; focus/visibility event log empty. At stop, game still at start_hand, unchanged stacks, WebGL context intact. No player ante, hand, watch or exit observed. The outside screenshot did not save: the observer's finalizer refers to a helper scoped inside try. That optional failure followed trace saving; no retry. There is no seated screenshot from this run.

## Scheduling and actual starts

[Nine scheduled Play rows](sound-events-api.json), [nine running-context Web Audio starts and 555 resolved decodes](webaudio-api.json). Each started buffer digest matched one indexed file and the corresponding public bytes, with the same ID and zero-based piece as the scheduled take. No failed fetch, missing path, warning, decode failure, silent stamp, unmatched request, stop or set row. The player’s private skip, queue, resume-completion and stop counters were not observed. No start preceded its Play; the browser's scheduled start argument equalled the observed audio-context clock for each.

| ID and zero-based piece | Game tick → state at start | ms after Sit | Context s | Offset s | Buffer s |
|---|---:|---:|---:|---:|---:|
| bed.room_tone 0 | 0 → 16 | 2884.0 | 2.899 | 0.5 | 31 |
| bed.fan_motor 0 | 0 → 16 | 2884.3 | 2.899 | 0.5 | 21 |
| bed.neon 0 | 0 → 16 | 2884.5 | 2.899 | 0.5 | 16 |
| bed.street 0 | 0 → 16 | 2884.7 | 2.899 | 0.5 | 31 |
| radio.apero_hour 0 | 0 → 16 | 2885.1 | 2.899 | 95.667 | 283.037 |
| E1.01 0 | 0 → 16 | 2885.2 | 2.899 | 0 | 3.99 |
| fan.tick 2 | 79 → 80 | 10344.7 | 10.317 | 0 | 0.63 |
| cigar.draw 2 | 101 → 102 | 13260.9 | 13.229 | 0 | 1.48 |
| fan.tick 1 | 159 → 162 | 21373.7 | 21.325 | 0 | 0.18 |

E1.01 decoded at page 8,573.1 ms before Sit. The first three callback samples saw six scheduled rows but no starts at ticks 4, 8 and 12. At 16, E1.01 started at offset zero, 15 ticks old (0.25 game seconds, the [grace boundary](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/sound/player.ts#L974-L985)). This is not evidence that a 2.885-second delay came from downloading. E1.02 was already decoded at 8,614.6 ms. It was not scheduled before stop; its [separate stepped reference](../play.tsv) began at game tick 251, beyond this visit. No sound was captured. Buffer duration is not actual playback length. The last observed audio clock reached 21.325 s while the game had reached only tick 162; long apparent gaps between voices are plausible without a missing start.

## Frame evidence and next decision

[113 animation-frame samples](raf.json) from state tick 4 to 226, not 113 presented pictures. Of 112 successive browser frame-stamp gaps, 39 exceeded 66.67 ms. Median 16.7 ms, nearest-rank p95 750.0 ms, worst 1,833.2 ms. The [game clock](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/core/tick.ts#L42-L57) caps catch-up at four ticks per callback and drops excess time. Observed tick differences were 0–4. WebGL clears increased in 39 sampled intervals including the first (117 calls). At tick 80 fan.tick started without a clear increment, consistent with [fenced sound sync](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/capture/api.ts#L721-L733). Clears measure GL activity, not presentation. First paint and first contentful paint were at page 536 ms in the lobby. [Layer paint notifications](layer-paints.json) were empty. Sustained presentation cadence, exact queue waits, GPU cost and physical audio output remain unknown.

The first practical comparison is the same bytes on an already available accelerated desktop, not another software-browser retry or a larger tick cap. If ordinary desktop pacing also stalls, profile render and main-thread time before changing the game clock or audio. A larger cap alone could batch more sound events into each late frame.
