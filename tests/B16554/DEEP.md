# Active-flow result — separate wrist input

On the final authorized start, deep.test.ts passed 1/1 in isolation, including the conditional regrip and glass pour. This is not a green directory run: the original stream.test.ts deliberately remains as tested, with its failed precondition and original README.md and probe.log at e3a6683cada6f06a872a4eecbdf9023a1431b9bd.

The tested commit is 50ce48810ed4f58a058cd3cd9172e7ef1f810fa3, blob fa8d92e50743afe9fde9e8233333dbc94416b3bd. Production is unchanged from 99852cea494cc8643517859340c9c6b13539765f. The archived input.diff is the byte-compared git diff --no-index from stream.test.ts to deep.test.ts: 12 insertions, no deletions. At k=110, record the actual bottle axis and wrist orientation, then pre-multiply the wrist by a room-space rotation deepening the lean by 1.25 degrees/tick until 80 degrees. No change to the other hand, target, times, production rules, assertions or verifier.

## What the live event log showed

Live byHands night.later seed 1987. Simulated Buy and fist presses, scripted wrists, live poker shortcuts A and X; no world or sound injection. This checks event timing and sources, not rendered audio, perceptual quality or headset playback.

- Two $20 whiskey debits (31, 912); bought.1 and bought.2 served (849, 1444). Right-hand bought.1 stayed idle for 4,908 checks and finished at 750 mL.
- At 1905 one liquid.poured from Vince and one pour.stream from thing:bought.2. Held flow through 2111 inclusive, when Vince named that UID: 547.254561 mL total, including 346.011708 mL in the neck. Away from 2112, volume frozen for 3,757 ticks. A single keyed stop at 2126 (15-tick hold, 3-tick fade), one pour.end from thing:bought.2 at the last physical bottle point. No transfer to the spare.
- Fold 3110, payout to Vince 5729, hand end and return 5868. Unheld flow 5869–5905 inclusive, 37 mL discharged, without another stream. Asleep intact on table 5906, 510.254561 mL. Left hand regripped bought.2 at 6007.
- The second held pour ran 6226–6430, one new stream at 6226 and one stop/end at 6445, same UID. At 6257 pour.glug matched pour.own; at 6347 pour.overflow matched pour.overfill. Both had the table cue's exact point [0.238, 0.825, 0.328] m on the player's glass. Final volume 308.509473 mL.

## Final start receipt

Start 3/3, 2026-12-21 15:11:40–15:12:04 UTC, estimate 120 s, cutoff 240 s. Free 17229615104 bytes against 5 GiB + 256 MiB projected. Exit 0, one file and one test passed, duration 21.63 s. No further start.

```sh
timeout -s KILL 240 node_modules/.bin/vitest run --project unit tests/B16554/deep.test.ts --maxWorkers=1 --retry=0 --no-color
```

SHA-256:

```
4916be09f076bf02ac4f75590746d42233bef5acc1f5b3430821ce5bcbb4546e  deep.test.ts
3bdf32eab8c75394218107d5df05c0e134300ca5b19b32ccdbc4080de4d38bca  input.diff
7f1619227d2638cdea4423b876afe8c31198b58914595321899d6af21c5ceca3  deep.log
7bd604125db8c9a70372200328630db30b0016a76974de020f937d23245fcc0c  stream.test.ts
627f5118788dbbf43d99d4a2aaa7f4b7c6196c84dd81c45834b23ea0e66d774d  probe.log
```
