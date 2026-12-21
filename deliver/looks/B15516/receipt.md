# Unpaid call at the end of an immersive session

The $10 betting decision and the same five cards survived a headset-emulator session ending with a stack held inside the betting line. The occupant returned through Sit down in the same document and paid once on desktop. **Visit 1 exited 1**, not green: the driver incorrectly required the draw to be next. A further raise required a new decision first.

## Provenance

- Player AK: ba3be675201f7ba9cd3cd32427ebede5fd1aac0c, tree cf439d71ff3891e9ac6a25752f97acf1ea34933f. Whole approved directory copied externally first; 15 manifest entries verified on the copy. External verified out/ copy explicitly selected for the build and commit hook.
- Setup: npm ci --no-audit --no-fund, command 43783 (7.6 GiB free), exit 0. Standalone npm run build, command 24608 (7.1 GiB free), Dec 20 2026 21:38:35–21:38:59 MT, 70 s estimate / 140 s cap, 22.6 s reported, exit 0. See build-B15516.log. Clean stamp, 3,917 files, 285,522,080 bytes. Site SHA-256 by tools/lib/frozen.mjs: cf301e43cb1e5d1e555a803ad2ae8e2467dfd91d6ec19ebae6f404c11c7510db.
- Test driver 315b3a0d41b601c5dac50c5bd978429e01a761c7, clean, no product differences. Command 66126: timeout 1440 node tests/B15516/visit.mjs /home/user/workspace/out/visit1. Dec 20 2026 21:41:03.491–21:44:26.625 MT, 12 min estimate / 24 min cap, 203.1 s elapsed, 7,269,359,616 bytes free before visit. First start of this distinct two-controller unpaid betting-turn handoff. See visit1.log, including failure and last state.
- One local Chromium 159.0.8154.6 renderer, rough, 896×504. Playwright applied the existing IWER 2.9.2 Meta Quest 3 stereo emulator before the built player ran. The driver used actual WebXR grips calibrated in local-floor space, emulated controller poses and buttons, and the public step clock in live mode. Not real-time, physical hardware, remote hosting, performance, full-hand or full QA evidence.

## Visit 1 observations

| Tick | What the driver recorded |
| --- | --- |
| 0 | Trusted Sit click. One immersive-vr request, active user activation. |
| 3795 / 3888 | Left controller held stack.You.14 across the line, then released. One $10 ante booked. |
| 4686 / 4687 | New before-draw turn, step 11, $10 owed. Cash $190, pot $50, zero paid this round, zero partial credit. |
| 4888 | Both controllers tracked. Right held stack.You.13 inside the line, still in the player's pile. The device ended the session without a release command. Same tick and ledger at the returned Sit prompt. |
| 4888 / 4893 | Second trusted Sit after inline-only devicechange. No second XR request. At the first sampled desktop checkpoint the stack was back outside the line, both hands empty, no wager. Four live ticks could elapse during the Sit frame before the explicit test clock resumed. |
| 5133 | After 240 further no-input ticks the same stack was asleep in the player's pile. Step 11, price, balances, five cards and uncredited status unchanged. |
| 5133 / 5134 | One trusted A down/up pair, one call event, $10. Cash $180, pot $60, one paid stack this round and two this hand. Vince to act. |
| 5622 / 11134 | Another turn began facing $10, one fewer raise left. Last state: step 15, pot $90, cash still $180, exactly one player call. No input answered that second decision. The driver's draw wait expired. |

The cards were 10c, 4d, 7d, Ac and Ad. There were 52 unique identities and faces at each recorded card checkpoint, and the four balances plus pot were $800 throughout the stepped checks. The raw field named closed is the pinch channel, not squeeze; the held object is confirmed by holds, heldBy (stack.held), and the stack's position, not inferred from pinch. No page, console or HTTP errors were logged. The post-draw single-page, clean-console and final-image assertions were never reached.

Both PNGs were opened at full dimensions. The stereo scene shows the right arm at the pot and the one-stack call prompt; the desktop scene shows that same prompt and the three men. The desktop frame still shows the arm extended; use the recorded state, not a visual inference from that frame, for the returned stack. No third still was made.

## SHA-256

- 01-before-loss-stereo.png: 62443b3aa437984c6155a094d0e2b1d89716ddd9d308a863d161f2ac12512c92
- 02-desktop-unpaid.png: 6327451d2bcfb5123a6ead9c4f3d9833a3b5f02bbd28fd078460f382bbe93846
- build-B15516.log: 11be0b092f5c2b0853bde68b07d9a4624689db627d9bd819b7b0e42019fde572
- visit1.log: e892d9169bd93762518701b15b23ba607f0778d15480296a8521feecefc456d1
