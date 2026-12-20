# B14927 · Donnie gives back the ball after his own answer

Donnie threw the first paid ball back 134 ticks before he even started his catch reply. He had just finished talking about a flare. The same live-night inputs now produce the return one tick after his catch line ends. They produce the same dialogue and the same SHOP events, down to each tick.

## Build and rule

- Base 9c011b8db060f7c3e72f1151c532ea9d6d5e97cc, src 9d290fa9e854eb3a18cc5471957339ca30339907 (B14895, not B14900). Reused that worktree and install. External whole-directory reference copy rechecked: 15 hashes OK, all 14 configured keys present, manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83.
- Test commits f1c95e13b74257adeeaf6608b8af4f0fe3966c80 and c76526d1d31bc4a0a28e2f4b03e612ec1f7ef266. Product-only pick 51c863bfba6a425f1586e9c485e21898f0096734 changes src/shop/ballback.ts alone. Tested src 891786d4cb8f6f7d89576615d9bd77d21cedf4a2.
- Addendum 001 §§4 and 6, script/shop_events.json use.ball.catch.donnie, script/moments.json G3.m07: “he throws it back when he has said it”. Prior 2b15f20e9 kept the waiting clock going through another speaker's lines. B10167 d6331c421 tested the hand at impact. Neither addressed the wrong answer from the same speaker. The reviewed history on the base showed no previous discriminator for a second ball or offbeat Donnie speech.
- The previous predicate marked the reply seen for any uncut Donnie line starting at or after the catch. The next gap triggered the throw. Now the line must be in the catch event's configured moment and, when present, its setOffTick must identify this catch. No fixed clip, text, actor, pose, trigger or clock changes. The ball's since is written at acceptance; src/shop/system.ts dispatches the caught use that tick, gives it the following tick with happenedTick = dispatchedTick, and src/talk/engine.ts carries that tick into setOffTick. The separate any-speaker clock remains unchanged.

## Live night: red1.log and green.log

night.later, seed 1987, engine simulation, silent caption lengths. Two supplied shop.buy presses for flare and ball, then scripted hand takes, right index pinch and left toss. No injected use, dialogue, contact, menu gesture claim or direct live-world writes. Both objects were held at tick 2009. The flare was bought.1 and the returned ball was bought.2.

| Observation | Original | Corrected |
|---|---:|---:|
| Flare strike, Sal G4.12 | 2019, 2020–2200 | same |
| Toss requested, hit idle Donnie | 2147, 2205 | same |
| Catch accepted and dispatched, given to game | 2206, 2207 | same |
| Donnie G4.13, cause 2019 | 2245–2381 | same |
| Vince G4.14, cause 2019 | 2426–2510 | same |
| Donnie G3.08, cause 2206 | 2516–2728 | same |
| SHOP back, TABLE air | 2382, 2383 | 2729, 2730 |
| First floor landing | 2430 | 2777 |

The corrected hold lasts 523 ticks, below the unchanged 540-tick limit. Compared the full JSON words and events arrays in both logs: identical. The player's actions and all assertions of this live case were unchanged. This is not a claim of headset, visual or real-time voice playback.

## Prior failures and unit limits

red1.log: 5 failed. The live return was 2382 instead of after 2728. Isolated wrong-moment and unrelated-line fallback snapshots both returned at 201 instead of 356 and 320 respectively. Two other synthetic cases were initially invalid: the only line started at 240, after the silence deadline of 221 for the first ball (236 for the second). These two original failures do not demonstrate attribution.

red2.log: changed only the synthetic start from 240 to 215, then checked just the two affected cases on untouched product. Both failed on identity: two balls returned at 356 instead of 356 and 475; an old throw's line released a new ball at 356 instead of 475. The other three tests were not selected on this diagnostic run. The full five ran together on the fix.

green.log: 5/5. Four unit cases use ballStep with synthetic world slices, not a second physical throw. In both directions only the stamped ball releases at 356; the other returns at 475, 120 ticks after the last speech sample. An unstamped correct moment is accepted at 356, an unstamped wrong moment is not. Cause-free older recordings cannot distinguish two otherwise identical overlapping catches. A pre-marked cut and a sound do not postpone fallback at 221. A flare remark still running at the absolute cap releases at 641.

## Unchanged controls

adjacent.log: 97/97, 15 files in 98.11 s with one worker, including paid overlapping throws, list-read and silent ball returns, Sal head, Vince rolls, dart catches, flare order, table, men, purchase speech and SHOP. Stock list-read Donnie caught 1125, G3.08 1225–1479, returned 1480. types.log: tsc --noEmit exit 0. The live overlap above uses silent lengths; the stock list-read case is a separate single-ball control. No whole-suite or all-night claim.

shaders.log: unchanged room.shaders 2/2 in 227.73 s with one renderer. Rough compiled 142 and linked 71; film compiled 216 and linked 108. Both report zero shader, console shader and GL errors.

## Supplemental isolated deadline checks

Test-only fcb58f0448cfb15327f9371f9b3284c4f62b51e1, identical src, no rerun of preceding groups. fallback.log: 2/2, synthetic after acceptance. No reply arrives: G4.13 alone at 160–295 crosses the original deadline 221 and returns at 415, exactly 120 ticks after the last line sample. A cut first observed at 235 after the line has already been seen uncut releases an acknowledged catch reply on 235; the same cut on the flare line waits until 354 (234 + 120). This characterizes the existing cut behavior, not a claim that the live conversation will choose that interruption.

extra-types.log is an auxiliary tooling failure, not a diagnostic from the file: the JavaScript call expected ts.sys.readFile, absent on the installed TypeScript 7.0.2 API. extra-cli.log records exit 0 from the local tsc executable on that new file with the project's compiler options supplied explicitly. The earlier full typecheck passed on 51c863bfb before adding this last test file.
