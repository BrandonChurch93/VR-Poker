PAPER.B7818.18 (men_builder, 11:49 AM MT, Dec 14): B7818 (4)(iv), does every by the table sends find a giver, for take_back, top_up, pot and a return. BY FILE on de06a74e and a SUM on my own print (seed 1987, rough, a test process: no browser, emulator or headset). No start. NOT TYPED. The table's and the men's files read, not touched. A read by file calls nothing MET. "11:25 AM" is the lead's STATED.

## Misses first
- V3 FELL: Sal's built giver DOES answer pot, take_back and top_up. V4 FELL for Sal's seat and STOOD for Donnie's and Vince's.
- My first rg's words kind: " and "pot" spent 40 of its 60 lines on layout.ts and money.ts; widened twice by pushed forecasts (.16, .17). About 300 lines read of 360 forecast.
- V1, V2, V5, V6, V7 STOOD.
- NOT READ by name: src/scenes/sal/built/played.ts (which clip Sal plays for "take stacks back" and "slide stacks back"); the body of aloneSteps (src/scenes/table/handsteps.ts 456 on) and of the stamp (421-438) beyond what PAPER.B7813.11 read; which giver stands at Sal's seat in a browser (the built one or the men's); src/scenes/men/reach.ts 718 and 1129 beyond their one line; pot and take_back in my print (it printed pushes and top ups only).

## What the table sends, src/scenes/table/index.ts
- 52 byOf(seat, kind): the by's seat is the seat, or the DEALER (Sal) where the seat is the player.
- 108 a man's ante or move: { seat, kind: ante | bet | call | raise }.
- 113 the keys' match: { seat: the man, kind: "call" } (the five of PAPER.B7818.10).
- 109 stacks slid back on a move: byOf(seat, "take_back"). 116 stacks returned: byOf(seat, "take_back"). So "a return" is a take_back: no kind of its own.
- 122 a top up: { seat: the man, kind: "top_up" }.
- 171 a share of the pot, each seat it goes to: byOf(seat, "pot").
- The kinds a move may have: src/scenes/table/handsteps.ts 27 (deal, gather, pot, take_back, ante, bet, call, raise, fold, discard, show, pick_up, lay_down, top_up).

## Who answers, BY FILE
- One giver a seat, a second takes the first's place: handsteps.ts 117-127. Asked once a move: 219-230 (handStepsOf); null where the giver gives null.
- THE MEN'S SIDE, src/scenes/men/reach.ts 58: PUSH_KINDS = ante, bet, call, raise. 1081-1082: any other kind, or another seat's move, gives null. tests/men.reach.test.ts 218 holds that null for top_up; none holds it for take_back or pot.
- SAL'S BUILT SIDE, src/scenes/sal/built/handsteps.ts 316 registers "Sal". 231-240: pot and take_back are answered only while his clip is sal.action.pull-in-the-pot or sal.action.push-the-pot, else null. 277-283: top_up only while his clip is sal.action.top-up-his-money.
- With no steps: src/scenes/table/onmove.ts 38-46: at a seat with a giver the thing may go alone (aloneSteps), else it is drawn where the world has it: it slides with no hand at it.

## The answer, kind by kind
| by | to Donnie or Vince | to Sal | to the player (the by is Sal) |
| take_back (slid back, returned) | NO giver's steps | only in his pull-in or push clip | only in his pull-in or push clip |
| top_up | NO giver's steps | yes, in his top-up clip | (none sent) |
| pot (a share) | NO giver's steps | only in his pull-in clip | only in his push clip |
| a return | is a take_back, as above | | |
- So for Donnie and Vince 0 of 3 kinds find a giver: their top up, a share they win and stacks that come back to them go with no hand of theirs at them.
- SUM, my print: top_up stacks of Donnie 16 of 16 and of Vince 19 of 19 read "no steps: drawn as the world has it"; of Sal 19 of 19 have a giver's steps. Pushes: 167 stacks with a giver's steps, 6 without (Donnie's call 4, Sal's ante 1, Vince's ante 1).
- One more, by reading: the comment at sal/built/handsteps.ts 230 names four actions ("pull in the pot", "push the pot", "take stacks back", "slide stacks back"); line 232 lets two clip names through. Whether the other two actions play one of those clips: NOT READ.

## Whose
- The men's side is src/scenes/men/reach.ts. B7684 (5): the kit names no agent for src/scenes/men, and until then no one types there. So this is FOUND, NOT MENDED: Donnie's and Vince's giver answers ante, bet, call and raise only; a hand for their take_back, top_up and pot is not made, and under B7042 Donnie's top up stays on paper (no pose, no key, no body file).
- Nothing is asked of an owner by me and no row goes into kit/REQUESTS.md.
