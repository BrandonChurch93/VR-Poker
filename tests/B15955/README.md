# B15955 · Inventory and focused checks on H

Both read-only inventory checks passed, as did the 28 report tests. The separate seven-file regression command exceeded its deadline. **No pass for that group.** This evidence child is not the application tested.

## Revision and scope

MEASURED 21 Dec 2026, Mountain Time. Direct child H a9fbcc94274ea34879e24688003976a44f2c963a, tree ab8169f0eedb6b5b2bf0349e249262af6977f91a, parent Z e504a80adae7f5f042acf8d2aa65b1cb0d00da66 (tree a83d40e4ea593dff349a6a01c11d578a8140030f). H changed only src/sound/PLAYED.md and src/sound/PLAYED-SHOP-MUSIC.md. The two failed checks on original Z are retained in [B15953](https://github.com/BrandonChurch93/VR-Poker/blob/66614982af44c5d4276ec5668ee691b1a3bd56bc/tests/B15953/README.md).

Two stock writers, one invocation each on fresh Z, starting clean. After primary only its output changed; after shop just both. After masking TypeScript line numbers only three rows differed, each in non-writer source mentions: hit.pat gained engine.ts:841 and :2064; tonic.splash and tonic.grow gained engine.ts:2068. No changed verdicts or sound routes. Both checks compare exact text. This inventory is not a listening or playback proof: 89 primary rows matched, 48 shop/music rows had files and code, tape.load still has code only.

Fresh separate sparse worktree with full src, public (including audio), script, sound, tools, config, parts, kit, tests TS, imported pipeline JSON and audio/FORMAT.json. Independent SHA-verified copy of installed dependency files from the B15953 root npm ci, preserving permissions and excluding Vite/cache folders. No reinstall. All nine direct pins rechecked. Independent ignored VRPOKER_REFERENCE_COPY under out/work/B15955, all 16 Git IDs and 15 manifest digests matched. No protected checkout. All H invocations detached, git status --porcelain empty before and after each. No retries. Earlier [B15908](https://github.com/BrandonChurch93/VR-Poker/blob/3bf5157e801c42819514b053804178303d31d47f/tests/B15908/README.md) U/W writes and X checks plus original Z checks counted: these are the third and final generation and verification per inventory. The stock report tests import helper functions, not another CLI call.

## Commands and timing

| Operation | Start MT | Finish MT | Wall s | Estimate / cap s | Free bytes before | Exit |
|---|---|---|---:|---:|---:|---:|
| Z makePrimary | 01:17:57.953 | 01:17:59.771 | 1.819 | 10 / 20 | 16502992896 | 0 |
| Z makeShop | 01:17:59.868 | 01:18:02.690 | 2.822 | 10 / 20 | 16502984704 | 0 |
| H primary | 01:18:19.037 | 01:18:20.760 | 1.723 | 10 / 20 | 16502886400 | 0 |
| H shop | 01:18:20.889 | 01:18:23.606 | 2.718 | 10 / 20 | 16502870016 | 0 |
| H inventory | 01:20:33.473 | 01:20:44.697 | 11.224 | 25 / 50 | 16528457728 | 0 |
| H focused | 01:20:44.784 | 01:24:02.529 | 197.745 | 90 / 180 | 16528424960 | 124 |

~~~text
npm run sound:played
npm run sound:played -- --shop-music
npm run sound:played -- --check
npm run sound:played -- --shop-music --check
npm test -- tests/livesound.played.test.ts tests/livesound.playedshop.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
npm test -- tests/shop.resume-contact.test.ts tests/shop.engine-integration.test.ts tests/men.physicals.test.ts tests/men.lineacts.test.ts tests/shop.tonic-recut.test.ts tests/livesound.player.test.ts tests/livesound.further.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
~~~

First focused overrun. External timeout -s KILL 180 (uutils 0.8.0) returned 124 but left a shell and Vitest descendants in the job group, holding stdout open after the 01:23:44.784 deadline. On discovery, verified cwd and dedicated process group, killed that group, and confirmed none remained. Final pipeline close shown above. Free bytes after: 16420159488. All partial output retained, including post-deadline rows, not relied on as a pass. Console contained 84 positive test lines (44 livesound.player, 4 shop.engine-integration, 20 men.physicals, 3 livesound.further, 13 men.lineacts); no final summary or result for shop.resume-contact or shop.tonic-recut. No assertion failure printed. No retry or replacement within this receipt.

## SHA-256

~~~text
9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
6fec479f89811a1ed9ad96a4e149baae8b1b90e97b047166c49546d8db053367  package.json
862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83  out/work/B15955/MANIFEST.sha256
14d10460137a908b8eb447515c541fd6d76c01e545aa65269134329773096e81  src/sound/PLAYED-SHOP-MUSIC.md
a3a0a57b6bd2cc905683f431bef4df7b9902aa7859b8a6c384f92e6af3146ebe  src/sound/PLAYED.md
cdf5299ffba7632173b12d8060b66f7c1a7dedbc1896eed484c842b9ee6018f1  src/sound/testing/played.mjs
c7a23372bbc61f3aa77ff5ca9f0bd6649d0e4a4898ce6cf92b51740202c341c3  src/sound/testing/playedshop.mjs
9f6aaaa607e2652fdfa5e34de28547a53a1bf981e510f4e4382cd352bbb9bb4d  src/sound/testing/shophooks.mjs
00f768c2811fee08818b8877301a05528c5451d996746bd0dfe88c06fcde688e  tests/livesound.played.test.ts
881376d46597d77792931e3e7b6f10b51d2df6a69ae8bc01a3acbb443e25a82c  tests/livesound.playedshop.test.ts
f5b0999f4c6c6cb2457a2535f91537a0352969ab6b0bb83aee53fd0fc900c70a  tests/shop.resume-contact.test.ts
b17490790357a545923a050d2aaab0e95d8238ae344af9eb723cdbca780f84c7  tests/shop.engine-integration.test.ts
96fb14c2e1ecbdc6f0d53d146971113a88bfe7b5f632cac7746bf3830f369d92  tests/men.physicals.test.ts
15eeede8f16d823ef8c16920fc3c5dec3af3612a88ee9a0a5c6d23a31e4238e9  tests/men.lineacts.test.ts
95d3cc84341bde1fffea0b23e0a2bab585ca7a59c4245adf61b53c0938d7c3d8  tests/shop.tonic-recut.test.ts
8acef131c558fd5bece3c368070a51b33a0fedf10716975a0eb33cf468c8ade1  tests/livesound.player.test.ts
6e9747e238a48be4b1ff31f036b4f31adce1fbd8fbab349e88ceaeef4241d50a  tests/livesound.further.test.ts
59ec651ca5245b6bc03d6ce4971fe1ccd95e8584d0cda268fa786167c8e7e6c0  focused.log
0c0ff109ed29f047e98f570cd70955c762ff8c55289193ce3a78e261eb11bf8d  inventory.log
c0fd42218c82b71ef949d537486852b0e73eac75ad38f220a5602770b48eaf71  makePrimary.log
1bbb9ccbb20479c4d5b90f50eb7597990eae35098ef863a7b5b3bacd16b399df  makeShop.log
137e0b34ded6de7182c51b0b07cd92ec0df4110eb9235245499ac25244629966  primary.log
70c74fae46e2a57af197ff3dae0d4181b82857f5b5112c6c6388b392a87fa2dc  shop.log
~~~

## Console

Hashes above use raw merged logs. Transcripts remove ANSI formatting and outer whitespace and replace the checkout path with <worktree>.

### makePrimary.log

~~~text
> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs

sound:played: src/sound/PLAYED.md written: 89 rows, 89 played today by a line of the code, 0 planned (RULED by the lead), 0 UNKNOWN, 27 writer calls with no id read, 544 files read.
sound:played: planned rows by unit (each unit counted in every row that names it; 0 rows name more than one): . By phase: . Plan entries 0: RULED 0, PROPOSED 0, UNKNOWN 0; faults 0.
~~~

### makeShop.log

~~~text
> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs --shop-music

sound:played --shop-music: src/sound/PLAYED-SHOP-MUSIC.md written: 49 rows; PLAYED 48, MADE, NOT PLAYED 0, PLAYED BY THE CODE, NO FILE 1, NOT MADE, NOT PLAYED 0; 9 sounds of the game's own played by a hook of the shop (8 of them by the shop's hooks alone; src/sound/PLAYED.md counts each as played); 13 hooks with no id read; 544 files read.
~~~

### primary.log

~~~text
> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs --check

sound:played: src/sound/PLAYED.md is what the tool writes now (89 rows, 89 played today, 0 planned (RULED), 0 UNKNOWN; 544 files read).
~~~

### shop.log

~~~text
> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs --shop-music --check

sound:played --shop-music: src/sound/PLAYED-SHOP-MUSIC.md is what the tool writes now (49 rows; PLAYED 48, MADE, NOT PLAYED 0, PLAYED BY THE CODE, NO FILE 1, NOT MADE, NOT PLAYED 0; 9 sounds of the game's own played by a hook of the shop (8 of them by the shop's hooks alone; src/sound/PLAYED.md counts each as played); 13 hooks with no id read; 544 files read).
~~~

### inventory.log

~~~text
> vr-poker@0.0.0 test
> vitest run tests/livesound.played.test.ts tests/livesound.playedshop.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose


 RUN  v4.1.12 <worktree>

 ✓  unit  tests/livesound.played.test.ts > src/sound/PLAYED.md > the game's own is 89 rows of the list, and every one of them is in the table once 8ms
 ✓  unit  tests/livesound.played.test.ts > src/sound/PLAYED.md > a row either names the line that plays it or the unit and phase the lead ruled for it; none is left empty, none says both and none says UNKNOWN 3ms
 ✓  unit  tests/livesound.played.test.ts > src/sound/PLAYED.md > the rows it marks as played are the rows the code plays now (run npm run sound:played when this fails) 1290ms
 ✓  unit  tests/livesound.played.test.ts > src/sound/PLAYED.md > the cards dealt: cards.deal is played by the line of src/sound/deal.ts that sounds each card 0ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > a string in a writer's call, a name that stands for it, and a road are plays; a mention and a comment are not 6ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > what the kit and the script state of a row: the lines that name it, and a phase only where a page gives one 2ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > every line of the kit or the script that PLAYED.md names for a row holds that row's id (run npm run sound:played when this fails) 1215ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B206, the plan: every row of the game's own is played today (file and line) or has one entry of src/sound/plan.json, and none has both 1237ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B206: a plan with a unit that is not one of the seven fails, and so does a row with both, with neither, or with words that are not its own 2ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B215 (a): the kit's table is read row by row: the first cell, the units in backticks, the line; "the same" takes the row above with it 2ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B215 (b): the words an entry holds may stand in the kit's row for the unit first, in the config's words second; the cell says which; in neither is a fault 1ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B215 (c): an entry may name two or more units where the row's thing is "the man", each one of the seven, with a phase for each or the one the kit states 2ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B234: the lead's mark is RULED with the decision's number; a RULED entry is checked as a PROPOSED one was; PROPOSED and UNKNOWN are faults of the tool's own plan 3ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B234, the file: the 1 entry left is RULED by B234 (peanut.head, ruled by B267 on the manager's call M60, is played and left the plan), the three of the street left the plan when the room played them, and the counts in PLAYED.md are the tool's 1237ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B225: the count of files read is not in the file, so one more file that plays nothing leaves the file's text as it was 1ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > B2384 (3): the lines the lead ruled into the file are kept in src/sound/plan.json and printed by the tool under a heading of their own; a line that does not end on its ruling is a fault 1232ms
 ✓  unit  tests/livesound.played.test.ts > the tool, on a made-up tree > a road that is no longer in the code is a failure of the tool, not a silence 1ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > a hook with the id as a string plays it, a hook in a comment does not, and a name is followed to its const just above 2ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > a hook that says stop is no play and stands apart; a line that only names the id plays nothing 0ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > the verdict is the two proofs together: the file real, and a line that plays it 0ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > the radio's piece counts by the config's list and the radio's writer; the tape by the hook of music.tape.id; a piece in neither is not played 0ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > a hook the tool reads no id from is told, and a sound of the game's own that a hook plays is named apart 1ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > the table of the game's own (played.mjs) counts a hook of the shop as a play, names the road's end in its words, and stops when a hook plays a row and the road's end is gone 2ms
 ✓  unit  tests/livesound.playedshop.test.ts > the table of the shop's sounds and the music, on a made-up tree > the road's end, the page's systems and the radio's writer must be found, or the tool fails and writes nothing 2ms
 ✓  unit  tests/livesound.playedshop.test.ts > a hook whose id is handed to its method (the shop's heardNoise, Dec 15, 2026) > counts the ids of the function whose rows a caller hands to the method, at their own lines, and says the road 1ms
 ✓  unit  tests/livesound.playedshop.test.ts > a hook whose id is handed to its method (the shop's heardNoise, Dec 15, 2026) > counts nothing when no caller hands the method a row's id, when the function is gone, or when the hook stands outside the method 1ms
 ✓  unit  tests/livesound.playedshop.test.ts > src/sound/PLAYED-SHOP-MUSIC.md > holds every row of the shop and every piece of music once, and no other row 5ms
 ✓  unit  tests/livesound.playedshop.test.ts > src/sound/PLAYED-SHOP-MUSIC.md > is what the tool writes now 2036ms

 Test Files  2 passed (2)
      Tests  28 passed (28)
   Start at  01:20:35
   Duration  8.78s (transform 128ms, setup 0ms, import 177ms, tests 8.30s, environment 0ms)
~~~

### focused.log

~~~text
> vr-poker@0.0.0 test
> vitest run tests/shop.resume-contact.test.ts tests/shop.engine-integration.test.ts tests/men.physicals.test.ts tests/men.lineacts.test.ts tests/shop.tonic-recut.test.ts tests/livesound.player.test.ts tests/livesound.further.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose


 RUN  v4.1.12 <worktree>

 ✓  unit  tests/livesound.player.test.ts > silent until Sit down > plays nothing, and does not wake the audio, before the press 144ms
 ✓  unit  tests/livesound.player.test.ts > silent until Sit down > wakes the audio in the press and plays from then on 27ms
 ✓  unit  tests/livesound.player.test.ts > silent until Sit down > opens the master to mix.pageMasterDb, which is 0 dB today: one number in the config, and no other (M41, point 2) 10ms
 ✓  unit  tests/livesound.player.test.ts > silent until Sit down > is silent again when the player stands up, and plays again at the next press 17ms
 ✓  unit  tests/livesound.player.test.ts > silent until Sit down > holds a browser's audio that runs without a press until the press 4ms
 ✓  unit  tests/livesound.player.test.ts > in capture nothing plays > starts no source for a capture's world, though the log is written all the same 21ms
 ✓  unit  tests/livesound.player.test.ts > in capture nothing plays > makes no audio context at all where the page never asks for the sound, as a capture does not 12ms
 ✓  unit  tests/livesound.player.test.ts > in capture nothing plays > reads a line's length for a capture from the list alone, the same as live play has it 5ms
 ✓  unit  tests/livesound.player.test.ts > in capture nothing plays > leaves the log untouched: the night played live gives the log of the night captured 53ms
 ✓  unit  tests/livesound.player.test.ts > every sound from its place, heard from the player's head > places a voice at the man's mouth and the beds at their things; the room tone is everywhere 21ms
 ✓  unit  tests/livesound.player.test.ts > every sound from its place, heard from the player's head > moves the listener with the player's head 13ms
 ✓  unit  tests/livesound.player.test.ts > every sound from its place, heard from the player's head > follows a sound carried in a hand 16ms
 ✓  unit  tests/livesound.player.test.ts > levels by mix > sets no level on a bus: the four stand at 1, and the row's own gain carries the level of its class 11ms
 ✓  unit  tests/livesound.player.test.ts > levels by mix > brings a bed to mix.bedsBelowVoiceDb under mix.voiceLufs by its listed loudness, wherever it is 7ms
 ✓  unit  tests/livesound.player.test.ts > levels by mix > holds a line under mix.truePeakMaxDb by its listed peak, and counts it (decision B50) 17ms
 ✓  unit  tests/livesound.player.test.ts > levels by mix > turns the table's sounds down by mix.voiceOverRestMinDb while a voice sounds, and back after 21ms
 ✓  unit  tests/livesound.player.test.ts > levels by mix > brings a line to mix.voiceLufs from its measured loudness, and plays a sound at the level in its row 19ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > plays the piece the row names 28ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > loops a bed between the list's loop points 14ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > stops a line that is cut off, and lets go of what has ended 34ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > holds a line that is fetched and not decoded, decodes it, and starts it at its own first sample 18ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > makes the same man's next line wait for a held line by its lag: held nine ticks, the next starts nine ticks behind the night at its own first sample, and is counted as waiting for a line, not for a file 9ms
 ✓  unit  tests/livesound.player.test.ts > the pieces and the loops > skips a sound whose file is not loaded, counts it, and goes on 11ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > plays the radio as one small speaker: one channel, a narrow band, from its place 22ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > plays the static of the radio's gap through the same small speaker, at the beds' level less its trim (M57) 434ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > plays Donnie's tape from the thing that plays it, through a wider band than the radio's and above it 19ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > feeds the voices, the table and the radio to one room of mix.roomReverbSeconds; the beds stay dry (M36) 166ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > takes a sound's feed to the room before its place: the panner never runs into the room (M36 point 4) 4ms
 ✓  unit  tests/livesound.player.test.ts > the radio and the one short room > names each row it counts late, with why: past its file's end, or read too long after its tick (the manager's call 191, M101) 10ms
 ✓  unit  tests/livesound.player.test.ts > the guard at the master (decision B74) > gives a sample under mix.truePeakMaxDb back as it is, and never passes its ceiling 102ms
 ✓  unit  tests/livesound.player.test.ts > the guard at the master (decision B74) > starts to work at mix.truePeakMaxDb and not under it, by one sample over the other (M41: when the guard works it does not bend the wave: the limiter in front turns the sum down); the curve's ceiling is over that and under full scale 0ms
 ✓  unit  tests/livesound.player.test.ts > the guard at the master (decision B74) > is one fixed table between the master and the output, made from the config and the tuning alone 11ms
 ✓  unit  tests/livesound.player.test.ts > the limiter in front of the fixed curve (the manager's call M41, point 4) > where the browser cannot run it, the graph is master -> curve as before, and the stats line says so 4ms
 ✓  unit  tests/livesound.player.test.ts > the limiter in front of the fixed curve (the manager's call M41, point 4) > where it loads before "Sit down", the graph is master -> limiter -> curve -> output, with nothing round it 6ms
 ✓  unit  tests/livesound.player.test.ts > the limiter in front of the fixed curve (the manager's call M41, point 4) > where its program does not load, the graph is master -> curve as before, and the stats line says why 9ms
 ✓  unit  tests/livesound.player.test.ts > the limiter in front of the fixed curve (the manager's call M41, point 4) > where its program fails on the sound's thread, it is taken out at once and the curve stands alone 28ms
 ✓  unit  tests/livesound.player.test.ts > the limiter in front of the fixed curve (the manager's call M41, point 4) > where it loads only after "Sit down", it is not put in under a sound: the curve alone until the next "Sit down" 3ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > counts nothing under the threshold, and nothing at it 0ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > counts one hold for samples close together, how long it lasted, and how deep the highest sample was taken 1ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > counts two holds when the samples lie TUNING.guardHoldJoinSeconds apart or more, across two stretches 1ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > counts a stretch handed over twice once, and says how much it never saw 1ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > reads the master's two sides just before the guard at every drawn frame, and hands the counts out in the stats and the stats line 5ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > M37: the stats take a reading of their own when they are asked for: what came since the last drawn frame is counted, or told as not seen 4ms
 ✓  unit  tests/livesound.player.test.ts > the guard keeps count (the manager's call M37) > keeps no count on a player made without the guard, and says so 1ms
 ✓  unit  tests/shop.engine-integration.test.ts > Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds > completes a 2-night full-engine playthrough across all 3 tabs, audits spatial audio bounds & active effects, and matches bit-exact determinism 118599ms
 ✓  unit  tests/shop.engine-integration.test.ts > Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds > enforces non-pot bankroll gating mid-hand so pot dollars can never subsidize a shop purchase 2427ms
 ✓  unit  tests/shop.engine-integration.test.ts > Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds > resets all active effects (boombox, extinguisher blast, hair, tempers, menu, loose items) cleanly on night_started rollover 37ms
 ✓  unit  tests/shop.engine-integration.test.ts > Pass 24 — 2-Night Full-Engine Shop Integration, Bankroll/Pot Coupling & Spatial Audio Bounds > clamps and sanitizes spatial coordinates even when player head pose is non-finite or out of room bounds 13ms
 ✓  unit  tests/men.physicals.test.ts > the turn check itself: a tick early, a tick late and a line beside his are each caught 5ms
 ✓  unit  tests/men.physicals.test.ts > hands.slap.donnie: one response on the thing's clock, with or without his words 3061ms
 ✓  unit  tests/men.physicals.test.ts > hands.pat.donnie: one response on the thing's clock, with or without his words 2035ms
 ✓  unit  tests/men.physicals.test.ts > hands.drink.donnie: one response on the thing's clock, with or without his words 4012ms
 ✓  unit  tests/men.physicals.test.ts > use.lighter.flame.vince: one response on the thing's clock, with or without his words 3390ms
 ✓  unit  tests/men.physicals.test.ts > temper.vince.2: one response on the thing's clock, with or without his words 1845ms
 ✓  unit  tests/men.physicals.test.ts > temper.donnie.2: one response on the thing's clock, with or without his words 1880ms
 ✓  unit  tests/men.physicals.test.ts > hands.hair.donnie: one response on the thing's clock, with or without his words 1803ms
 ✓  unit  tests/men.physicals.test.ts > hands.hair.vince: one response on the thing's clock, with or without his words 1853ms
 ✓  unit  tests/men.physicals.test.ts > hands.grab.chain.donnie: one response on the thing's clock, with or without his words 1822ms
 ✓  unit  tests/men.physicals.test.ts > hands.pat.vince: one response on the thing's clock, with or without his words 1950ms
 ✓  unit  tests/men.physicals.test.ts > use.hairspray.spray.donnie: one response on the thing's clock, with or without his words 3531ms
 ✓  unit  tests/men.physicals.test.ts > use.clippers.hair.vince: one response on the thing's clock, with or without his words 3917ms
 ✓  unit  tests/men.physicals.test.ts > use.tonic.nothing.vince: one response on the thing's clock, with or without his words 3547ms
 ✓  unit  tests/men.physicals.test.ts > use.tonic.nothing.donnie: one response on the thing's clock, with or without his words 3663ms
 ✓  unit  tests/men.physicals.test.ts > C9.03: the same answer without dialogue, no second lean with it 3036ms
 ✓  unit  tests/men.physicals.test.ts > C9.03: a second touch does not lose the first receipt; a line on its own still moves him 106ms
 ✓  unit  tests/men.physicals.test.ts > H1.04: the same answer without dialogue, no second lean with it 1681ms
 ✓  unit  tests/men.physicals.test.ts > H1.04: a second touch does not lose the first receipt; a line on its own still moves him 108ms
 ✓  unit  tests/men.physicals.test.ts > coalesces repeated contact, queues a second target behind the ante, and forgets neither across a seek 599ms
stdout | tests/livesound.further.test.ts > the extinguisher's release under a line, in the live player (B8650) > stands at its own level before the line, the further dB down 0.2 s into it with the table's turn on top, and is back after it
Further under a voice, the live player, MEASURED on the made-up graph: the line's row in tick 100, its file 1.5 s; ext.end begun at tick 95 stands 0.00 dB before the line and -8.00 dB 0.2 s into it by its own gain, -18.00 dB with the table's turn (the other plain sounds -10.00 dB); begun under the line (tick 130) it starts at -8.00 dB; sounding at the line's end (tick 185) it comes back over 0.080 s; begun after it (tick 230) 0.00 dB.

 ✓  unit  tests/livesound.further.test.ts > which sounds stand further down under a voice (B8650): one rule, furtherUnderVoiceDb of src/sound/levels.ts > names the extinguisher's release by TUNING.duckFurtherDb and no other row; every id there is a plain sound of the list 2ms
 ✓  unit  tests/livesound.further.test.ts > the extinguisher's release under a line, in the live player (B8650) > stands at its own level before the line, the further dB down 0.2 s into it with the table's turn on top, and is back after it 163ms
stdout | tests/livesound.further.test.ts > the extinguisher's release under a line, in the live player (B8650) > THE NO-VOICE CASE: with no line in the night the release is never turned, by its own gain or by the table's
Further under a voice, the no-voice case, MEASURED on the made-up graph: 4 releases in a night with no line, each at 0.00 dB by its own gain from its first sample to its last, 0 ramps; the table's bus 0 ramps.

 ✓  unit  tests/livesound.further.test.ts > the extinguisher's release under a line, in the live player (B8650) > THE NO-VOICE CASE: with no line in the night the release is never turned, by its own gain or by the table's 44ms
 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > plays the stage directions through the talk queue, yielding to a live bet and then returning to the speaker's listener 6031ms
stdout | tests/men.lineacts.test.ts > three turns in the live layer > the night actually selects each of the eighteen player and opponent turns
MEASURED live turns: Donnie:man:0 Donnie:man:1 Donnie:man:2 Donnie:player:0 Donnie:player:1 Donnie:player:2 Sal:man:0 Sal:man:1 Sal:man:2 Sal:player:0 Sal:player:1 Sal:player:2 Vince:man:0 Vince:man:1 Vince:man:2 Vince:player:0 Vince:player:1 Vince:player:2

 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > borrowing, the flat answer and the two halves of Donnie's boast 26ms
 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > looks land on the moved glasses and nearest live peanut, then on the listener before the warning 24ms
 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > the mustache is above Donnie's moving mouth; the two other men share the look 14ms
 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > camera, spray and clippers turn the right man from the player's point of view 19ms
 ✓  unit  tests/men.lineacts.test.ts > specific directions over a live line > Vince notices the player's nearer hand but won't meet their eyes after the hair touch 5ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Sal looks at You with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Sal looks at Vince with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Vince looks at You with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Vince looks at Sal with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Donnie looks at You with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > Donnie looks at Sal with a short lead, a coordinated turn or a long lead 1ms
 ✓  unit  tests/men.lineacts.test.ts > three turns in the live layer > the night actually selects each of the eighteen player and opponent turns 1866ms
~~~
