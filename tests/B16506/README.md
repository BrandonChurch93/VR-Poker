# B16506 — one packaged desktop visit

MEASURED: stock visitor PASS, exit 0. One whole mouse-hand game on seed 41 reached hand two, opened Help, left, then sat again both on the same page and after reloading. The player won 10 stacks with three queens against Donnie's pair of sixes. Total money was $800 before and after.

[Raw stdout/stderr and preflight](visitor41.log) · [Native visitor result](visitor.json) · [Seated state](state.before.json) · [Hand two state](state.after.json) · [SHA-256 and Git blob IDs](checksums.tsv)

## Evidence

| What happened | Original 1280×720 browser images |
|---|---|
| Loading and first seat | [Lobby](first.png), [Donnie speaks](seated.png), [clear table](p00002.png), [Vince speaks](p00004.png) |
| Ante and deal | [Reach](p00007.png), [deal](p00008.png) |
| Draw, keeping all five | [Table](p00012.png), [card fan](p00013.png), [after draw](p00014.png) |
| Showdown | [Cards held up](p00020.png), [three of a kind](p00021.png), [pot awarded](p00023.png) |
| New hand and exit | [Next ante](end.png), [watch Help](help.png), [Sit down returns](left.png) |
| Second night | [Same page](again.png), [reload](reloaded.png) |

All images are byte-for-byte stock outputs. Numbered images are selected shutter ordinals, not tick numbers; no caption, crop or UI was added. The two return frames are identical bytes from separate stock screenshots. Donnie's E3.04 registered in both after five stepped ticks; a caption is not visible in those frames. One storage write, one completed night persisted, zero reseat faults.

Six real presses on canvas#view, no direct move keys, no page errors. Ante tick 3930, call 5293, keep 6218, call 7522, show 8165. At 8905 the state is hand 2 ante. Help changed the image at 9087. After holding L and 690 farewell ticks, the game was over and unseated at 9999. The native drawn report lists Sal, Vince and Donnie built, no fallback, flagged 0, standIns 23. This is not a claim of zero placeholders.

The game reports live mode with autoplay false at both snapshots. Its end snapshot contains 260 sound events: 210 sound, 46 line and 2 music play events, plus 2 stops. These include card, table, glass and money sounds. This is scheduling evidence only: the stock browser mutes output. No listening, real-time performance, headset, live URL, full night or targeted wake, contact-sync or peanut-order verdict.

## Reproduction and limits

The [B16495 package](../B16495/README.md) at `541025070cc6a5d6221ebb0f90a54273f810b110` was reused on loopback only. Before and after, all 3,917 files verified against [the full inventory](../B16495/dist.sha256), the stamp matched, and the detached working tree was clean. No install, rebuild, override or retry.

```sh
node tools/visitor.mjs --seed 41 --hand 1 --every 180 --again --out out/work/B16506
```

One start on Dec 21, 2026 from 07:51:30 to 08:05:00 Mountain time, including preflight. Estimate 12 min, actual 13 min 30 s, under the 24 min hard cap. Free 16,719,007,744 bytes, 2 GiB projected plus 5 GiB reserve. Chrome for Testing 159.0.8154.6, Playwright, ANGLE SwiftShader software rendering with browser frame limit on. The driver manually steps the 60 Hz simulation in batches. Ticks 12–8905 span about 148.2 simulated seconds, not real-time playback. The stock local diagnostic clip samples 36 pictures at nominal 1/3 fps; no video or package committed. HTTP 200, initial view 8.9 s, seated 21 s by the tool's wall clock.
