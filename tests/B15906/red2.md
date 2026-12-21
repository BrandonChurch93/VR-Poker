# B15906 · second start, unchanged J product · RED

Observer [e13f9e423](https://github.com/BrandonChurch93/VR-Poker/commit/e13f9e423e074782dc3caa9c6d2a7fe0657dc06c) SHA-256 d224945542ffb9cb8c8e5905a2a0e521dd4f26220ee59a0594babd80df69f79d. Clean worktree, zero src diff from a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed. Stock reference verification, hook, same dependency tree, same command as [first receipt](red.md):

```
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/AH15486-approved timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15906/return-speech.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

30 s estimate, 60 s cap inclusive. 6,183,718,912 → 6,183,694,336 bytes free. Wall 5.817 s, Vitest 3.72 s, exit 1. [Second raw output](red2.raw.log) SHA-256 a1946b53a65c540512bc039c0b66fe689a8f94b0c068c5dcd8ab66f068c08fc9. The six raw data lines from both starts are byte-identical, including terminal escapes (rg 'B15906 \{' on each log, SHA-256 4298c27e99dca16a985cedf1b6458790f22bad9065b553abd98e1b4d5afac33d).

## Exact observer correction

Only four expectations changed. The Git diff (git diff 974fde8cf e13f9e423 -- tests/B15906/return-speech.test.ts) has SHA-256 59a23e751bb9384f746b4f8b4f8e3555d034a22ffb9f31953344c53321e1e14f. Old observer, receipt and raw digest retained; no old product gate touched.

- L125 opening start 0→12, end 30/300→42/312. B12.22 “right away” is 0.2 s at 60 Hz (script/moments.json:5012 and config/showcase.json:659). All six raw rows confirm.
- L142 blocked onset 300→312, the same tick this level-2 voice retires; free return onset stays 235. Blocked trace proves the floor frees then, but its source contact is wrong.
- L143 free return cause 3→153; blocked stays 3. L153 second miss warning cause 3→153. The engine advances through the tell tick before handling each happening (src/talk/engine.ts:1890), removes ended voices and issues talk.calm on each free tick with an empty queue (1800,1839–41); causeFor precedes row.when (1740). With the bounce not reserving speech, opener 1 + 150 idle ticks 42 through 191 inclusive + 2 contacts = 153. No idle ticks while blocked: 1 + 2 = 3. The warning inherits the last incident's cause (1669). Raw independent double-hand control with no earlier miss gives 152, free miss alone 62, blocked pair 2/3.

## Observations

Four failed, two passed. This is an engine seam with supplied paid inventory, contact and disposition, not a trajectory or a listening test. The real shop stages the second simultaneous impact as reserved; isolated reserved decisions are supplied. All six now pass opening, accepted contact, temper levels, next-tick handoff, removal request, held intervals, return schedule, sound IDs/ticks and no player bull or change to player stacks. Both three-contact sequences and the three-miss case retain Vince's empty-hand dodge with no confiscation or false taking line.

- Free and blocked both reserve at 101 from bounce 100, consume both trackers and dispatch the fallback H2.m03 at 190. Speech comes from 100 at 145/312, not the real return 190 at 235/312. Return flight 214→226 and subsequent return 424→436 both reached the board.
- Three misses: first consumed G3 and spoke, two later wordless G3 acts. The normal second warning arrived but inherited a different cause because the miss had occupied the floor. The isolated reserved bounce alone also queued and spoke.
- Passing positive controls: simultaneous catch and debounced bounce yield one contact, one return and one G3.05 at 235; the stamped scripted sibling still receives speech at 145.
