# B16340 — cold seat on the 203-file compatibility stage

MEASURED Dec 21, 2026 MT. **Partial.** The real-time visit reached the welcome only. A separate stepped visit reached first betting, opened and closed Help with two distinct watch sounds, and kept the player's turn. W did not lower the wrist. No timing, headset, stale-tab or full-hand pass is claimed.

## Exact site and method

Both visits used [B16335](https://github.com/BrandonChurch93/VR-Poker/tree/e57c722142d70a197ab18bd6ee395533e765892e/tests/B16335) stage d321c84ec29d8fc5941d2c9e8ba97e8d3933edc8ff5899d191feb30ca6fd6c1f, 163,902,972 bytes, checked before and after each. Clean HEAD 1330216283c50b7c6efd57b80ef3bdbb9f83e79b, tree 640e13cbab3838948b95487c05840b09d01fc572, no changes. Evidence was outside Git until both ended. These are whole player views, not film-tier shader proofs. The separate room.shaders test calls frozenSite, which builds a different site. No build or join test was repeated.

Stock hostcheck serve, unmodified bodies, no-store on loopback, default root URL without query parameters, fresh Chrome 159.0.8154.6 process and context each time, stock browser launch with frameLimit and background networking disabled. Real Sit click and keyboard events, no state writes, no injected moves, no autoplay or fixed seed. Observers copied encoded bytes before native decode and correlated successful native starts by AudioBuffer identity, then SHA-256 against B16335 members. The stock launcher mutes output: starts, not hearing. Each start lists the running context time, native arguments (scheduled time and file offset), UTC and digest.

## Two bounded starts

1. 05:11:34–05:19:52, 498 s (420 estimate, 840 cutoff), free 15,658,930,176 bytes before start. [Native run](native/run.json), [log](native/cold.log), seed 1657587110, 960×540. Sit at 05:11:44; no clock intervention. Tick 13 at 05:11:56.525 to 744 at 05:19:32.040: 731 ticks in 455.515 s, about 1.60 ticks/s against 60 nominal. Sal was still in the welcome (E1.04) at last sample. Exit 1: the internal 450 s wait for the ante expired, not a page error. All [18 starts](native/starts.json) mapped, including E1.01–04 with zero file offset.
2. 05:19:57–05:22:15, 138 s (300 estimate, 600 cutoff), free 15,658,135,552 bytes before start. [Stepped run](stepped/run.json), [log](stepped/stepped.log), seed 1103960688, 1120×630. After Sit, used the stock visitor's vrPoker.step(n) interface, 60 ticks per wait batch for ante and betting, smaller steps around inputs, 3 ticks key down and 1 after release. Single-stepped up to each tap and waited for a draw. The browser and AudioContext still ran on their own clocks. Exit 1: the return condition required both closed Help and lowered wrist; only Help closed. The 60 s polling limit after the last W advanced many ticks on that same turn, not another hand. No third start. Both logs record disk checks before launch and still captures, all above 5,368,709,120 bytes.

| Whole screenshot, verified visually | MT shutter window | World tick | Context |
|---|---|---:|---|
| [Native seat](native/01-seat.png) | 05:12:10.838–17.962 | 33–46 | Donnie: There he is! |
| [Stepped seat](stepped/01-seat.png) | 05:20:18.795–29.734 | 33 | Same opening, different visit |
| [Ante](stepped/02-ante.png) | 05:20:34.331–45.253 | 3813 | You: ante, pot $30, player $200 |
| [Help during betting](stepped/03-help.png) | 05:20:53.353–05:21:05.200 | 4902 | First bet, one stack to call, two to raise |

A at 3813 paid one stack. At 4777 it was the player's turn before the draw, pot $50, player $190. W raised the watch. H at 4831 opened Help; H at 4902 closed it. W at 4978 came 21 ticks after contact, not after a verified withdrawal. The second tap's post-step state was 4958; just 20 more ticks elapsed. The last sample at 44932 was still You: turn with Help closed and the wrist up. The [mouse handler](https://github.com/BrandonChurch93/VR-Poker/blob/1330216283c50b7c6efd57b80ef3bdbb9f83e79b/src/hands/sources/mouse.ts#L6975-L6986) ignores W while a right-hand motion remains. The [tap sequence](https://github.com/BrandonChurch93/VR-Poker/blob/1330216283c50b7c6efd57b80ef3bdbb9f83e79b/src/hands/sources/mouse.ts#L6107-L6137) includes 0.2 s dwell then withdrawal. This is consistent with an early press; the private movement queue was not observed. Lowering after full withdrawal is UNKNOWN.

## Audio and request evidence

[Event rows](stepped/events.json) store the simulation tick before increment. The input field eventTick in run.json and the watch lines in the log report the world count after that step, one higher. Both button rows were spatial at the wrist (source null, explicit position), with one [actual start](stepped/starts.json) each at that same post-step count, running context and zero file offset.

| Contact → world | Opus file in packs/audio-3.f3a21145.bin | Event observed → start MT | AudioContext seconds |
|---|---|---|---:|
| 4881 → 4882 | watch.button.3.ogg, 1,966 B | 05:20:47.513 → 49.268 | 35.034667 |
| 4957 → 4958 | watch.button.1.ogg, 2,979 B | 05:21:05.315 → 08.996 | 54.504000 |

The observed pauses were 1.755 and 3.681 wall seconds while the clock was stepped and the renderer caught up. The starts were 76 ticks apart (1.267 nominal seconds), but 19.469 audio seconds apart. Not a real-time timing pass. Sal's D4.02 (event 3553, world 3633) started 1.3167 s into its file; E2.03 (4836, world 4882) started 0.75 s in. The stepped clock bypassed many play opportunities: 137 play rows through the two taps, only 12 native starts, including the beds. No extra or absent watch start. The [event map](stepped/event-map.tsv) includes all 1,272 play rows through the long return wait and the 25 matching starts. Columns: zero-based play index, event tick, id, zero-based take, expected Opus path, named source or dash, silent flag, zero-based start index, observed world count, offset seconds. A dash in the last three columns indicates no paired start; assignment to the latest preceding matching path is approximate for repeated files. Fan tick 1 and the decoder probe have identical bytes.

[Native requests](native/network.json): 104 HTTP responses, 104 paths. [Stepped requests](stepped/network.json): 107 responses, 105 paths. All were current and matched length and SHA-256. Both used assets/index-DX9p8QDQ.js and packs/audio-3.f3a21145.bin. Neither requested any of the 73 compatibility extras. The raw external counter means URL strings not starting with the HTTP base: all 110 such URLs per visit were blob URLs of that very origin, zero off-site requests. No failed or missing requests, console errors, shader errors or page errors; [native console](native/console.json) and [stepped console](stepped/console.json) were info only.
