PAPER.B7833.71: (vii) each pair of actions the game may ask of one man on one count: what the run gives each and what is cut (B7833 4 (vii)). On paper.
The men's builder. 01:28 PM MT, Dec 14 (TZ=America/Boise date). BY FILE on the joined line 0743e0b4 (git show, git grep; forecasts .24, .68, .69, .70 pushed first). No start; NOT TYPED; nothing is called MET. Tick numbers marked "Dec 11, 12" are from my own prints of those days on scratch builds, not read again.

MISSES, MINE, FIRST
1. Two reads printed 0 lines (.69's third and .70's third): the pace's names are not in config/ under the words I gave. So what P holds, and each action's seconds in ticks, are NOT READ. D8 is NOT JUDGED.
2. .70's ranges missed the lines that would judge D6 and D7 (game.ts 562 to 654, the callers of endRound, and finishNight). Both NOT JUDGED; the pairs they would give are listed below as NOT READ, not as found.
3. C117, a narrowing of my own line in FORECAST .69: I wrote that the dealer's "slide stacks back" is "asked by no line of the game as it is". What the lines show is narrower: stacks_returned is never said for the seat You (game.ts 697 skips You; 702 is the only place it is said). The move's own field stacksSlidBack (game.ts 673) and returnPastLine (711) are NOT READ, so whether Sal slides stacks back by another happening is UNKNOWN.
4. D1 STOOD for what is read (6 pairs of two musts, the top up's among them); it FALLS if the three NOT READ pairs below are real (9).

THE RULE, as the files have it
- One happening gives one man at most one must, save two places: the dealer at deal_done (deal, then a look that waits for the cards) and the dealer at pot_ended (push the pot, then a laugh that is no must) (respond.ts 33 to 110).
- So a pair of musts on one count comes only when the GAME says two happenings in one call. All a man's actions of one count are one run.
- The run lasts the seconds of its LAST action, and no longer (actions.ts 77 to 82, runMostSeconds); each action is squeezed to its share of that (system.ts 734 to 757). Nothing of a run is dropped; every part is shortened, and the first parts lose the most.
- A push squeezed so is drawn as the variant whose let go fits the ticks it got: ante, push a bet and call need 24, 15 or 8 ticks by variant; a raise 23, 47 or 22; if none fits, the picked one is drawn all the same (actions.ts 96 to 114).
- What IS dropped is across counts, not inside one: with the rows' key false for Vince and Donnie (ROWS_WHOLE_MEN is Sal alone), a later must replaces what he is doing and what waited (system.ts 749, 750). That is the top up cut by nothing but its own run, and the pair run cut by a return (the line of B7839 (b)).

THE PAIRS FOUND, two musts, one call of the game
1. TOP UP, then ANTE. Any man. game.ts 451 calls pay, which says man_tops_up at 1208; then ante_paid at 454. The run lasts the ante's seconds; the top up gets its share. Dec 11, 12: the top up had 24 ticks; whole, to its let go, it needs 64 (Vince) or 56 (Donnie). So the top up is drawn to its pocket and no further; the ante is drawn whole in what is left.
2. TOP UP, then MATCH THE KEYS. Any man, on a keys hand. game.ts 460, 1208, 463. The run lasts the match's seconds (0.6 of the pace's manMatchesKeys). Seen in none of the three nights (the six top ups were with a call, an ante or a raise): its ticks NOT READ.
3. TOP UP, then CALL. Dec 11, 12: top up 24 ticks. As 1.
4. TOP UP, then RAISE. Dec 11, 12: top up 28 ticks. The raise's own seconds are 0.95 of the move's pace against the call's 0.9, hence the 4 more.
5. TOP UP, then PUSH A BET. By the same pay; seen in none of the three nights; NOT READ in ticks. The line in manMoves that calls pay is NOT READ today (game.ts 562 to 654).
6. PULL IN THE POT, then TAKE THE KEYS. Sal alone, when he deals, the hand is the keys hand and he wins it (or shares it). game.ts 897 says pot_pushed and 905 says keys_lost in one call. The run lasts the take's 1.2 s (72 ticks); the pull, whose own seconds are 0.9 of the gather's pace, is squeezed into its share of 72. NOT SEEN in a night by me; which hand holds the keys while the other pulls is NOT READ.

A PAIR THAT IS NOT TWO MUSTS
7. PUSH THE POT, then LAUGH. The dealer who wins. The laugh is no must; what the run gives it is NOT READ (the line that treats a no-must beside a must).
8. DEAL, then LOOK AT HIS CARDS. The dealer at deal_done. The look waits for the cards (system.ts 706 to 712): not squeezed, not cut.
9. A TOP UP TWICE, then the payment. The game tops up WHILE he cannot cover (game.ts 1204), so a payment larger than one top up says man_tops_up twice on one count: three in a run. Whether the night's numbers let it happen (the top up's stacks against the largest raise) is NOT READ.

PAIRS THAT MAY BE, NOT READ
10. FOLD, then PUSH THE POT (Sal folds last and the pot is his to push), and TAKE A FOLD, then PUSH THE POT (another's last fold). STATED by the comment at actions.ts 77 to 79; the game's lines that end a hand on a fold are NOT READ.
11. GATHER THE CARDS, then GOOD NIGHT. hand_ended at game.ts 924 and the night's finish at 926 are one call; whether night_ended is said there or on a later count (sayNightEnded, 942) is NOT READ.

NOT PAIRS, each on a step of the game's own (it sets "next" and returns)
- the ante's call and each ante (400, 401); the shuffle and the deal (288 to 294); the call for the cards and each show (771 to 786, 795), so Sal never shows and reads on one count, and at his own show he shows only (respond.ts 81); the pot's end and its push (886); the push and the hand's end (908).
- Whether two such steps can land on one count (a pace of 0 ticks) is NOT READ.
- A return (take stacks back) is said only when YOU go all in (game.ts 684 to 704): it pairs with no must of that man on that count; it lands on what he is still doing from before, and cuts it.

WHAT I WOULD SAY TO BRANDON, in one line: on one count a man is asked for two things only when he tops up and pays (and Sal when he wins the keys hand); both are drawn, in the time of the second alone, so the first is always the one cut short.
NOT DONE, BY NAME: each action's seconds in ticks; P's source; pairs 10 and 11; the no-must beside a must; a top up twice; any pair read in a run today.
STANDING: nothing named, offered, laid or joined; nothing typed; no bar MET; U1 NOT TYPED. Headset: UNKNOWN by name; the emulator is not a headset.
