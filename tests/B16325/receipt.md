# B16325 — mouse split fold, seed 23

The same refused ten now starts home when the fold is shown and rests behind the line before a subsequent stake. This is a live engine test using the native mouse source and projected pointer positions, not a browser recording. The boundary fixtures are constructed, not additional live games.

## Evidence

- Base 046997a4676188e5d3a6ac71ede749528652ee55, tree 501296b9643e0049bd621eb739bfb867b371495f, parent 9bf95752767eeee7c333549b71748c4058ce982a.
- RED 5138a3052c9b2b98f557e274d2bff6a8c14222f4, tree 4b9263b6c7df2fc98dd099668b2a4e880b73a07f, parent base. The single live test failed on the missing path at mouse.test.ts:203.
- GREEN 0cec9b999f0f0692eb5121ed3f165f98d9c6786a, tree 14739680f99715ab2bf9042df8fdcc2ef16fee39, parent RED. Unchanged mouse.test.ts SHA-256 cc893330cd53ecb926416af665e0caf1963efa138c68238b1a29e37e2ce4de8e.

Night.later, live, hands on, no autoplay. Projected drag of stack.You.14 to ante, Space to check, drag of stack.You.12 facing two stacks. At 2910 the game refused that one stack as too few; bank $190, pot $80, credit one. Tab selection, lift, KeyF, Tab latch, release; drag one card behind, then one across. No move injection. The only reader inputs through the return were push_stacks, knock, push_stacks, cards_past_line.

Left fan grabbed at 3067. At 3573 card.42 was resting behind. Right grabbed card.37 at 3647 and released at 3803. Count began 3829; sample 3900 had the sole pending slot [1] due 3901; sample 3901 had the accepted zero-dollar fold, credit zero, turn started for Vince. Samples 3900, 3901 and 3902 showed the same grip and release histories, explicit left fan.You pinch 1, right null pinch 0, 70° vertical field, both 175-value joint arrays matching the reconstructed skeletons and all three fan poses exact.

Only one card crossed. At 3902 both loose cards had left the hand, not the three held cards (card.46, card.34, card.4). RED: no path on stack.You.12 at 3902, still asleep past the line at 4081. GREEN: path starts at 3902, the same ten is asleep off-path behind the line at 3932, x/z about -0.32835/0.28399 m. Still Vince’s turn in hand one, bank $190, pot $80, no money past the line, just one player ante. The test stops at rest, not at the next deal or a subsequent payment.

## Scope and verification

The former unnamed-hold gate excluded the explicit pair emitted by the mouse. Only the 3 held + 1 parked + 1 crossed shape can use this additional route. It requires matching explicit holds, desktop projection, both skeletons, a settled fan pinch, open peer and ordered acquisition/release of the crossed ID. The two-tick receipt distinguishes desktop from unnamed holds and binds horizontal field when supplied and release history. These are structural checks, not authentication of a source; an exact synthetic reproduction of all evidence is indistinguishable. No source, tracking, timing, save format or existing test changed.

Three starts, Dec 21 2026 UTC. Copied reference manifest checked 15/15. Available bytes before setup 17736515584 (17736511488 before fetch), before RED 17736368128, before GREEN 17733918720 and before typecheck 17733824512.

1. Branch setup 11:47:48, 1.606 s (120/240 s estimate/kill). Local out/b16325-setup.log SHA-256 65bf73e8b453c165608ded2130ed9e751d54fc8f0de408753129d0eeac0f2a6c.
2. RED 11:48:29, 17.661 s (120/240 s). Local out/b16325-live.log SHA-256 321588649009fa38106bd9f45a56cf545b6232e437ce1db22e3005e314e1ce3a.
3. GREEN 11:49:33, 34.458 s (160/320 s combined). Local out/b16325-green.log SHA-256 14cc5220a82dd65c55ae6ea16cd2942478492e89692ac182b6c7e389afcb2778. Vitest 844/844 in 23.58 s: live 1, desktop guards 188, B16299 79, B16309 376, B16318 88, B16319 112. TypeScript noEmit exit 0.

Unit runs used one worker, no file parallelism, verbose, no color. RED targeted only tests/B16325/mouse.test.ts. GREEN targeted tests/B16325 plus tests/B16299/felt-guards.test.ts, tests/B16309/mixed-guards.test.ts, tests/B16318/squeeze-guards.test.ts and tests/B16319/history-guards.test.ts, then node_modules/.bin/tsc --noEmit.
