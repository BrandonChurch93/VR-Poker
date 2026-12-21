# B15138 | Live XR submission history at a missed first ante

The previous left eye, by itself, held the ten on the floor through four game steps after both current eyes cleared. It returned to the pile on the first step with both places outside all four eye samples. One fresh grip on that same ten paid the player's first ante.

Clean private local Vite visit on 210c10b41a91186a7ecd2489ff24dc256e3f659e, tree e034626d4c4b2c7edf1af103f5276049d5a32aec, Chromium 159.0.8154.6. The browser's IWER Quest 3 profile is not hardware. This measures frames the game submitted, not display or a public site. Separate evidence worktree. No deploy.

## Startup history

- Dec 20 Mountain: setup 19852 at 18:55:20, stock npm ci. Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; using the verified external copy, no master checkout.
- Startup 34163, 18:56:08–18:57:43: Playwright locator.click timed out after 90000 ms waiting for the disabled #sit button (aria-busy true). My external harness had omitted the stock pre-click IWER frame pump, so the first picture could not become ready. No click, session or throw. first-startup.jsonl records that setup.
- Startup 98884, 18:58:11: same normal menu, first night seed 1987, no preset. Corrected external harness follows tools/emulator/seat.mjs including the first picture pump. Button click led to granted immersive-vr, visible/local-floor, then emuSeat calibration. initial.jsonl.gz is the opening of the cumulative log, including first-startup.jsonl. The command driver here runs from a separate g138 folder adjacent to guest138 (the test tree); launch from the latter with the verified external reference copy. Live XR pump only, no vrPoker.step, scene setup, state injection, test commands in the game, or alterations of camera or clock. Its read-only CDP logpoints after engine systems and at headset.drawn add overhead.
- First idle pose used the earlier 100 mm rather than the current 400 mm floor offset. This left the head at 900 mm and the two open requested hands too low during rules. Do not call this a physically clean intro. No cash had moved by the first checkpoint. All active reaches will use the current seated reference space instead.

At 19:10:24, first-night house rules still in progress. 446 drawn callbacks, 1,777 observed input ticks (0 and 1 with no pair yet), no mismatched submitted views or gameplay errors so far. Startup controller calibration is specific to this visit. The run command was `run 881`, a ceiling on single frame pumps before rechecking the player's ante, never a forced tick count.

pose.js is an external gesture template, not a grade or a game source. The browser evaluates copies with MODE replaced by the corresponding quoted movement name, only on command. The first local copy expansion accidentally included line numbers and failed the external syntax check before input. Regenerated plain copies and checked syntax. The direct controller requests are in metres from the seat, mapped through the measured offsets. measure.mjs reads the trace and compares each supplied pair against the drawn callbacks on either side of its group, with no game imports. Shoulder distances use the head plus [-.2,-.16,0] before shoulder pull. Clearance uses the 134 × 6 × 63 mm ten's bounding sphere and four normalized side-plane equations per eye.

## One throw and one payment

After run 881 came run 94, both stopping at the player's ante or their limit. Used rise and pick from pose.js. A batch of controller callbacks could submit pictures with no step or just one. From carry onward used p-paced.js, the same poses with 70 ms between requests to the emulator pump, not an edit to clock, simulation, camera or renderer. Order: carry, throw, watch, floor, turn, back, pick (a fresh grip), pay. Motion records give the post-step world tick, while the receipts below use the input tick (one less than the post-step count). The physical thing is stack.You.14 throughout.

| Input tick | Observation |
|---|---|
| 3568, 3592 | Sal paid. The left controller picked up the player's ten. Player $200; pot $30. |
| 3658 | Let go at wrist [-.48,.924,1.219], 440.019 mm from the shifted seated shoulder. Ten's first airborne velocity [0,-.218656,1.258057] m/s. |
| 3687, 3697 | Floor landing then asleep at [-.4761403,.003,1.5591834054]. Centre 285.183 mm past the farthest reach-line Z (1.274 m); sphere clears by 211.087 mm. |
| 3782 | Floor clearance, current L −45.701 mm, R +1.386 mm, previous both +74.149 mm. Still on floor. |
| 3890–3893 | Submission index 992 (zero-based). Both current eyes cleared home (+70.019, +117.106 mm), prior R also clear (+28.841), but prior L still intersected the sphere (−18.246). All four floor margins at least 1,150.641 mm. No return during these four steps. |
| 3894 | Submission 993. First all clear. Home current +156.508, +203.595 mm; previous +70.019, +117.106. Floor minimum 1,193.566 mm. Single speed-zero landed receipt on felt at the home position [-.3276,.785,.2859]. |
| 3950, 4010 | Turned back; home re-entered the left view before the right. Same ten freshly gripped left. |
| 4070, 4147 | Released over the line. The sole player move was accepted as ante_paid, one stack for $10. Same ID now spot pot, owner null. Player $190; pot $40. |
| 4189 | Sal shuffle pending. No more inputs taken. |

Player $200, pot three tens, You:ante pending at every tick 3592–4146. No duplicate or missing #14 in the trace. Peak observed left shoulder-to-wrist distance from the first rise sample onward 468.963 mm at 3666 (not a claim for every limb or the intro). Both controller kinds on every named motion. 4,190 consecutive inputs and 1,067 submission observations, including eight without a step and 1,042 with four. Ticks 0–1 had no prior submission. Zero mismatches among 4,188 supplied pairs, no unmatched tail, autoplay, browser errors or refusals. This is not a full-hand test.

## Reading the evidence

Run `node measure.mjs visit.jsonl.gz` to reproduce measured.json. In eyeChanges each row reports [L current, L previous, R current, R previous], by location; positive beyond .001 mm means the sphere cleared at least one side plane. Negative means it was not proven outside, not that the object was unoccluded. The earlier changes in the recovery interval can be checked against both actual endpoints because the final resting floor position and the returned centre are logged. Raw cumulative visit.jsonl SHA256 bc4b4dbaf1956e42bf2ab1493db34a2b148ef126d59fe0496066c808db8ca84c.

Eight unretouched whole 960 × 540 stereo JPEGs, in filename order: first ante 3583, initial grip 3601, carry 3637, chair and floor 3821, turned away 3921, back at the pile 3985, regrip 4029, paid 4189. Each is the stock headset.still PNG on the next emulator pump converted to JPEG quality 95. See png.sha256 for the preconversion hashes. The chair blocks most of the floor ten; the fading sleeve shows stippling. The stills alone do not identify a specific stack or prove the four-step exclusion. See the trace for identity and geometry.

Last picture 19:26:34 MT. The browser closed after done but the node driver lingered without child processes. Terminated that idle driver at 19:27:01 (exit 15); verified identical raw trace SHA256 before and after. Test tree still clean at 210c10b. No second throw.
