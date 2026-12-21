# B16476 — One cutting loop, two pairs of clippers

MEASURED: before the change, the shared `clip.cut` panner stayed on the first seat when that pair switched off, was dropped, or lost tracking. Six of nine cases failed on the 0.566 m position difference between Sal and Vince. No duplicate start or missing final stop was observed. After the change, all nine cases and all fifteen stock `clippers-dual` tests passed.

Base fc1164091fe81c60d171cccecaf7be814e37b436; [test only](https://github.com/BrandonChurch93/VR-Poker/commit/dc90dfdd5d6fa0cab9b848473e954e05720a0e13); [candidate](https://github.com/BrandonChurch93/VR-Poker/commit/6faa25a8c5251ea6ae6d5fb64603c69b15dd48df). Same test bytes on both runs. Node 20.20.2, npm 10.8.2, existing lockfile installation and verified 15/15 detached VRPOKER_REFERENCE_COPY. No provisioning or extra test runs. Each launch reserved 5 GiB plus 512 MiB; logs omit terminal colour and trailing spaces.

| Dec 21, 2026 MT | Job | Estimate / cap (s) | Free bytes | Wall (s) | Exit |
|---|---|---|---:|---:|---:|
| 07:40:58 | [Before](before.log) | 30 / 60 | 18,007,580,672 | 7.924 | 1 |
| 07:41:30 | [After](after.log) | 30 / 60 | 18,007,470,080 | 7.723 | 0 |
| 07:41:42 | [Focused typecheck](tsc.log) | 45 / 90 | 18,007,470,080 | 0.103 | 1 |

UNKNOWN: static type correctness. The third launch specified a file and compiler flags with tsconfig.json present. TypeScript refused the invocation (TS5112) before checking files. No further starts.

The [fixture](paired-cut.test.ts) uses shop purchases, settled grips and head poses, production hands, table release on drop or loss, shop and live player ticks. Fake files and a fake Web Audio device expose scheduling and position; this is not a headset, reach, listening, full table or whole-night test. Both orders start the cut at tick 1201 and join at 1203 without moving it. At 1205 only losing the first contact changes seats. Switching off the second instead keeps the original seat. The survivor stops at 1207. Each loop has one play, one stop, a scheduled fade and no output connection one second later. Running both tools away from hair produces no cut.

The shop uses existing accepted contacts and their remembered men, not the nearest hand or motor position. The snapshot retains the owner and play tick. Only the corresponding keyed voice changes panner position; the initial row, its coordinates and the clock stay unchanged.

STATED from code inspection, not a render: [world takes](https://github.com/BrandonChurch93/VR-Poker/blob/6faa25a8c5251ea6ae6d5fb64603c69b15dd48df/src/capture/worldtake.ts#L260-L301) record changed shop slices. The [offline track selector](https://github.com/BrandonChurch93/VR-Poker/blob/6faa25a8c5251ea6ae6d5fb64603c69b15dd48df/tools/mix.mjs#L599-L634) tracks clip.buzz but not clip.cut. Without a track or set row, the [offline mixer](https://github.com/BrandonChurch93/VR-Poker/blob/6faa25a8c5251ea6ae6d5fb64603c69b15dd48df/tools/lib/mixer.mjs#L719-L743) keeps the first seat. This candidate fixes the live player only.
