# B15771 final | Retire expired cuts without losing held words

PASS on BI 09a7d21af6803e885878c3ddf790945e28658a61. The four failing codec and delay combinations now have exactly zero direct residual and early stereo below −124 dBFS. All 12 baseline faults cleared. Vince’s reply remained present. This measures sample output in an isolated native offline context, not listening, a live tab, a headset or an estimate of failure frequency.

[Baseline](NATIVE.md) and [second.json](second.json) remain unchanged. [Final receipt](third.json) SHA-256 7693c42dec3f6ac5dbd177847e769260546aa227d18401c4631f10bb2a5a3331. Exact run head b52ba7590a00ab823632af6d9251361bc8aee537, [wrapper](final.mjs) SHA-256 46b47ddfbf83e4674882bbbaacb4b45fba38d103b4b319c705e87d87f62f0150. Only provenance and pins differ from the original runner; [replay](replay.mjs) and [thresholds](REPLAY.md) are unchanged.

## Aligned measurements

Each arrow runs BH → BI. Direct bounds include first and last frames above −75 dBFS. Native stop ends are exclusive. Peaks are dBFS for the isolated old feed and early guarded stereo differential, not absolute room levels. “Identical” compares the entire corresponding results object, not just rounded values. Delayed draw was 4864 frames after frame 48000. MP3 used forced fallback.

| Codec | Cue | Arm | Draw | Direct bounds | Stop end | Direct peak | L / R peaks | Result |
|---|---|---|---:|---|---|---|---|---|
| Opus | D1.r03 | prompt | 48000 | 48000–51181 → 48000–51181 | 51200 → 51200 | -6.62 → -6.62 | -8.49 / -8.76 → -8.49 / -8.76 | identical |
| Opus | D1.r03 | expired | 48000 | none → none | 48000 → 48000 | silent → silent | -125.17 / -125.91 → -125.17 / -125.91 | identical |
| Opus | D1.r03 | delayed | 52864 | none → none | 48000 → 48000 | silent → silent | -125.59 / -124.71 → -125.59 / -124.71 | identical |
| Opus | D1.11 | prompt | 48000 | 48000–51196 → 48000–51196 | 51200 → 51200 | -18.71 → -18.71 | -23.48 / -20.62 → -23.48 / -20.62 | identical |
| Opus | D1.11 | expired | 48000 | 48000–51196 → none | 51200 → 48000 | -18.71 → silent | -23.48 / -20.62 → -125.29 / -125.19 | changed |
| Opus | D1.11 | delayed | 52864 | 48000–56025 → none | 56064 → 48000 | -5.32 → silent | -21.02 / -10.11 → -125.47 / -125.51 | changed |
| Opus | D1.11 | held | 48000 | 48000–67993 → 48000–67993 | 68000 → 68000 | -5.32 → -5.32 | -10.97 / -5.25 → -10.97 / -5.25 | identical |
| MP3 | D1.r03 | prompt | 48000 | 48000–51184 → 48000–51184 | 51200 → 51200 | -7.50 → -7.50 | -9.37 / -9.68 → -9.37 / -9.68 | identical |
| MP3 | D1.r03 | expired | 48000 | none → none | 48000 → 48000 | silent → silent | -125.41 / -125.29 → -125.41 / -125.29 | identical |
| MP3 | D1.r03 | delayed | 52864 | none → none | 48000 → 48000 | silent → silent | -126.50 / -125.41 → -126.50 / -125.41 | identical |
| MP3 | D1.11 | prompt | 48000 | 48000–51196 → 48000–51196 | 51200 → 51200 | -18.52 → -18.52 | -23.40 / -19.86 → -23.40 / -19.86 | identical |
| MP3 | D1.11 | expired | 48000 | 48000–51196 → none | 51200 → 48000 | -18.52 → silent | -23.40 / -19.86 → -125.82 / -124.94 | changed |
| MP3 | D1.11 | delayed | 52864 | 48000–56037 → none | 56064 → 48000 | -7.31 → silent | -20.96 / -10.54 → -124.96 / -125.51 | changed |
| MP3 | D1.11 | held | 48000 | 48000–67993 → 48000–67993 | 68000 → 68000 | -6.11 → -6.11 | -11.26 / -4.92 → -11.26 / -4.92 | identical |

The on-time expired cases stop at 48000 instead of replaying a 3200-frame fade or a delayed prefix. Prior simultaneous energy did not establish word-on-word speech. Prompt controls retained the complete [48000,51200) fade. The intentionally held Donnie control (12 ticks behind) completed [48000,64800) before the [64800,68000) fade. This is required word completion, not stale speech.

## Execution record

Third and final start only; one worker, 30 s estimate / 60 s hard limit. Clean preflight 18,122,768,384 bytes free, minimum per arm 18,121,105,408. Browser console empty. Prior starts: writer 22.774 s exit 0; baseline 10.917 s exit 1.

```text
time timeout -k 1 60 node tests/B15771/final.mjs /tmp/B15771-third.json
b52ba7590a00ab823632af6d9251361bc8aee537 159.0.8154.6 [
  [ 'first', 'D1.r03', 7, [] ],
  [ 'first', 'D1.11', 8, [] ],
  [ 'second', 'D1.r03', 7, [] ],
  [ 'second', 'D1.11', 8, [] ]
]
real 0m8.020s
user 0m1.781s
sys  0m0.859s
exit 0
```
