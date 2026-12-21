# B15735 · What the men notice

The retained engine traces contain at least one complete response on **both input paths for 28 of 28 rows**. That is historical, representative coverage, not a pass on BA. It combines two older receipts; the first run remains red. No absent core reaction implementation was established. The clearest remaining poker-specific evidence gap is Vince's fold or raise after seeing the player's hand, rather than his opening bet.

## Scope and evidence

- Reviewed [BA a3880ec62](https://github.com/BrandonChurch93/VR-Poker/tree/a3880ec62c79331273e225b5af11fd4f29823a61), [subject lines 146–173](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/kit/02-SUBJECT.md#L146-L173) against [QA 5](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/kit/09-QA-GAUNTLET.md#L32). The [QA rules](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/kit/09-QA-GAUNTLET.md#L5-L20) require frozen-build evidence. Node live/capture input does not prove a signed-out page, audio decoding, audibility, human usability or headset behavior.
- **A, primary:** [B14779 raw](https://github.com/BrandonChurch93/VR-Poker/blob/b0ab9cf09bb9082c42fc473519027c170f50ef22/deliver/looks/B14779/vitest.json), [action and test mapping](https://github.com/BrandonChurch93/VR-Poker/blob/b0ab9cf09bb9082c42fc473519027c170f50ef22/deliver/looks/B14779/matrix.md#L44-L99), executed [626ba4c19](https://github.com/BrandonChurch93/VR-Poker/tree/626ba4c19bfdf479abd8af30e520c2fad9c951af/tests/responses-matrix). Raw SHA-256 rechecked: `48a89d43011d715d35d86172e877f9cc490159881ce4670620a9703bb2fa7b7b`. 125 passed, one failed. The original selector missed quoted C15 titles. Raw data, not a retest, shows both passed: 28 paired starts, 27 paired complete rows. The H1.09 tests stopped early.
- **T, supplemental:** [B14789 raw](https://github.com/BrandonChurch93/VR-Poker/blob/db6167dc077cb3e1964048aaf64e41ef398bd494/deliver/looks/B14789/tail.json), [joined record](https://github.com/BrandonChurch93/VR-Poker/blob/db6167dc077cb3e1964048aaf64e41ef398bd494/deliver/looks/B14789/joined.md), executed [a7d6b7163](https://github.com/BrandonChurch93/VR-Poker/blob/a7d6b716304769f294356d42ffa9cf1066f4716e/tests/responses-matrix/tail.test.ts). Raw SHA-256 rechecked: `3ee58aeffd27007ff44a7988c1eef2b1bd377d715ccd0c77577bdbe6d51855f3`. Two passed, each a continuous observation; no fragments spliced.
- Read the saved JSON, not just the computed matrix. In passing cases, checked recorded driver, spoken ID, play request, start tick, observed duration equal to end minus start, no cut and no unloaded flag. These are simulated speech and sound requests. Input denotes the reader during the action, not necessarily the entire night. Some scripted joints derive from the mouse solver. The relevant original QA5 test sources present on BA and the two script JSON files show no diff from A's base `802f114e2`; hands, game, shop and talk code have changed. A's extra keys, beer and pour witnesses and T are on their own branches. No new tests, players, builds or QA tools were run.

## Crosswalk

Rows use the kit line numbers. Each cell lists complete A line IDs, except T where marked. Within a block, suffixes inherit the prefix: B2.01, .02 means B2.01 and B2.02. The last column names the A test under `tests/hands.qa5-<name>.test.ts` unless it gives a different path or a receipt. A representative response does not establish all alternatives in a compound row.

| Kit | Action observed | Mouse | Scripted hands | Witness and limits |
|---|---|---|---|---|
| 146 B2 | Win an uncalled ten | B2.01, .02, .03 | B2.01, .02, .03 | bet-reply; P below adds big pot and streak starts |
| 147 B3 | Lose small pot at showdown | B3.01 | B3.01 | loss-reply; P distinguishes showdown from three non-wins |
| 148 B4 | Fold repeatedly | B4.01, .04 | B4.01, .04 | fold-reply; fifth and eighth |
| 149 B5 | Drag last two tens separately to call all in | B5.07 | B5.07 | all-in; shortcut lead-in, not independent big-bet coverage |
| 150 B6 | Leave one ten short and wait | B6.01, .04, .08 | B6.01, .04, .08 | player-answer-path/mouse-delay and hands.qa4 |
| 151 B7 | Expose fan to two men; Vince opens | B7.11 | B7.11 | expose; not fold/raise, see below |
| 152 B8 | Lean to see a neighbour's cards | B8.01, .03, .06, .10 | B8.01, .03, .06, .10 | peek-mouse / peek-scripted; one shorter .10 sample also exists |
| 153 B9 | Take from pot, attempt men's piles | B9.01, .07, .09, .11 | B9.01, .07, .09, .11 | missing-money:115–134; pile grabs blocked, not theft |
| 154 B11 | Read ranking card or watch | B11.02, .05 | B11.02, .05 | watch-rank |
| 155 B12 | Go broke, receive offer, stake ring | B12.04–.10 | B12.04, .05, .07–.10 | A responses-matrix/keys; not the whole terminal hand |
| 156 B13 | Reveal bluff after all fold | B13.01, .02 | B13.01, .02 | bluff:123–165 |
| 157 C1 | Four whiskey sips | C1.01, .03 | C1.01, .03 | whiskey / scripted-whiskey |
| 158 C2 | Pour and overflow own glass, serve men | C2.01, .03, .04, .05, .09, .10 | C2.12 | overfill / A responses-matrix/pour; Sal and Vince vs Donnie, no paired overflow here |
| 159 C3 | Raise for Vince or toast table | C3.06–.09 | C3.06–.09 | whiskey / scripted-whiskey; separate negative clink timing red |
| 160 C4 | Take, open and drink same beer | C4.03, .05 | C4.03, .05 | A responses-matrix/beer / scripted-beer; drink checks separate from line triggers |
| 161 C5 | Tip a glass with bottle | C5.02 | C5.04 | glass-over; different answers |
| 162 C6 | Eat peanut, throw at men | C6.01, .02, .03, .07, .11 | C6.01, .02, .03, .11 | peanut; partial .04 and .07 noted below |
| 163 C7 | Roll rather than place die | C7.02 | C7.02 | dice-lighter |
| 164 C8 | Pull chain off and on | C8.01–.05 | C8.01–.05 | lamp |
| 165 C9 | Flick lighter | C9.01 | C9.01 | dice-lighter |
| 166 C10 | Throw cash or fan at a man | C10.01, .05, .06, .06a, .07 | C10.01, .05, .06, .06a, .07 | throw; not every item |
| 167 C11 | Sustain gaze at a man | C11.01, .06, .10 | C11.01, .06, .10 | gaze / scripted-gaze |
| 168 C12 | Look around, lean away, look toward pink light | C12.01, .04, .05 | C12.01, .04, .05 | gaze / scripted-gaze |
| 169 C14 | Pat Sal's crown | C14.01 | C14.01 | land; separate J jacket evidence below |
| 170 C15 | Cut, light, draw on cigar | C15.03, .04, .05 | C15.03, .04, .05 | cigar-noticed/notice; 236, 75, 32 speaking ticks each |
| 171 D3 | Look away during Donnie's story | D3.23 | D3.23 | story-gaze:126–168; not the C11.10 eye-contact control |
| 172 Shop | Buy and use | G4.15 → G4.16, .17 | G2.01 → C9.01 | hands.mouse-string / hands.scripted-card; firecrackers vs lighter, not 18 products |
| 173 Hands | Pat Donnie | T H1.09 | T H1.09 | A land 70/142 ticks; T each 1488–1630 exclusive, 142/142; not all men or temper steps |

## Additional receipts and failures

- **P:** [B15010 settlement table](https://github.com/BrandonChurch93/VR-Poker/blob/12658675c59b50f861a7a6ea11214e2f5f2c141f/deliver/looks/B15010/README.md#L7-L21), [fingers and mouse log](https://github.com/BrandonChurch93/VR-Poker/blob/12658675c59b50f861a7a6ea11214e2f5f2c141f/deliver/looks/B15010/B15010-final.log). Paired speaking starts with play, not full-duration certificates: seed 1060 second $160 B2.12/.13/.14 plus laugh B2.r01, third B2.15; seed 52615 second small B2.04; seed 67 big loss B3.05/.07; seed 2 B3.09 on the third fold, not three showdown losses.
- **J:** [B14793 third trial](https://github.com/BrandonChurch93/VR-Poker/blob/dd792ae8232a087e68b3530e01d95ac39012338e/deliver/looks/B14793/third.json), [guard results](https://github.com/BrandonChurch93/VR-Poker/blob/dd792ae8232a087e68b3530e01d95ac39012338e/deliver/looks/B14793/README.md#L29-L44). The two passing unpaid-ante cases record Vince's C14.07 for 112 ticks each (mouse 2443–2555, scripted 2000–2112). A stopped at 71/112. Two open-turn cases also spoke but failed the physical guard check. Those remain failures, not silent dialogue.
- **Observed non-start:** [B14867 strict negative](https://github.com/BrandonChurch93/VR-Poker/blob/b59a5903b8112f4b0f10e23f3b4fc3198c4e8a04/deliver/looks/B14867/README.md#L17-L22) reported 35/36 planned starts with semantic shop inputs, not the hands pair above. Play 6021, Stop 6501, no G3.m17, Stop replies G3.22/.23. [BA tape rule](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/src/talk/engine.ts#L1072-L1086) deliberately removes stale Play replies. Consistent with cancellation, not a proven cause or lost input. Keep the strict red.
- **Intentional branch difference:** scripted stake at 14820 precedes the end of Sal's B12.05 at 14910; mouse stakes at 14976 after Donnie starts B12.06 at 14922. [Before-stake filter](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/src/talk/triggers.ts#L339-L347) explains why the scripted case goes straight to .07. Both complete .09 and .10. Do not change the speaker clock or infer a paired bust, win or kept-keys ending from A.
- **Incomplete sampling, not missing playback:** A's C6.04 had a play request but only 176/215 mouse and 61/215 scripted ticks. Scripted C6.07 had 61/155. The recordings end there with no cut recorded. A's whiskey negative control expected the two player tumblers to clink at 2018, observed 2022 (`tests/hands.qa5-whiskey.test.ts:245`); no C3 was expected in that case. Neither the positive toasts nor any other receipt clears it.

## Next decision

**Evidence gap, not a demonstrated implementation defect:** A's B7.11 played 184/184 ticks on each path (mouse 1988–2172, scripted 1760–1944). The [exposure test](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/tests/hands.qa5-expose.test.ts#L183-L196) checks an opening bet versus a private check, not a response to a bet. [Vince's decision](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/src/game/men.ts#L89-L96) and [speech routing](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/src/talk/triggers.ts#L151-L157) implement B7.16 on a fold and B7.17 on a raise. [Natural-night hook tests](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/tests/talk.exposure-moves.test.ts#L8-L24) name seed 9 hand 18 and seed 12 hand 9, but are not dual-input physical receipts. No such pair was identified in the inspected evidence. A gap is not evidence of unused attempts.

The [existing report index](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/tools/lib/qa-rows.mjs#L32) lists three generic tests for this row. Preserve it and the red results. For a future evidence index, distinguish a representative line from a verified consequence: require visibility, actual reader at exposure, Vince facing a bet, his reason and move, and the matching started line and play request on the same hand. Search existing records first; do not turn the hook's seed into an assumed physical route. No gameplay edit, repeat allowance, signoff or permission to launch follows from this review.
