# L desktop visit · December 20, 2026, 19:00 MT

One loopback visit, not the public site. Clean lead/join-b15144 commit 77744960e84f712b58a7f8d3af8bb9789b1d02b8, tree f68a03791206c5a835b3e041dae07288944e29f9, before adding this evidence.

- B1 31456: npm run build:play exited 0 in 27.6 s. See dist.stamp.json. The 124 files (143837869 bytes) had the same siteHash before and after: 9899fdff9d64b1614f9becfc7d66ca3541ded7bcc1da50c667b4f38780a6088d.
- T1 73996: tsc --noEmit exited 0. U1 97555: Vitest tests/hands.desktop-letters.test.ts 3/3, tests/desktop-layout/guide.test.ts 2/2, tests/desktop-layout/stakes.test.ts 3/3.
- V1 91903: Chrome for Testing 159.0.8154.6, 1280×900, ?seed=17&w=960&h=540. Entry index-D37jILYX.js returned 200; digest and selected observations in run.jsonl. No page errors or server misses. Playwright keyboard only for inputs. The clock was stopped before sitting and stepped one tick at a time between inputs, using game state to identify turns. No scripted poker commands. This does not measure real-time performance.

Tab twice, Enter opened the guide (guide-keys.jpg). Ten Down presses brought Y, Fold, Last hand and Shop into the same view (guide-fold.jpg). Escape returned focus to the opener; Shift+Tab, Enter sat down.

A paid $10, B bet $10. Backquote exposed the note. Pressing 2 marked the queen of diamonds (marked.jpg); pressing 2 again cleared its brackets (unmarked.jpg). D produced one knock and zero swaps at tick 5240: 5s Qd Qh 7h 5h unchanged. Space checked at 6138, A called $20 at 6727, S showed at 7055.

The $130 pot went to You at 8098 (payout.jpg), leaving $290. Hand 2 stopped on You: ante at 8636 with the other three antes paid, $30 in the pot and the player's $290 untouched (next-ante.jpg). The sum of balances plus pot was $800 at all logged checkpoints.
