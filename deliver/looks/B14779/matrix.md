# QA 5: hand responses

MEASURED at 626ba4c19bfdf479abd8af30e520c2fad9c951af via Node, not a hosted page, headset, listening check or QA signoff.
Vitest: 125 passed, 1 failed. The JSON preserves session, title, seed, mode, cause, start, end, ticks, cut and sound request.

Each cell: started IDs / full IDs. YES needs one matching line for a representative action in a passing case, not every variant of a compound row. Full means one such line was observed for its entire speaking interval, uncut, with a non-silent play request; not necessarily a whole conversation. NO means insufficient observation, not necessarily a defect.

- start: mouse 27/28, scripted 27/28, paired 27/28
- full: mouse 26/28, scripted 26/28, paired 26/28

| Block | Kit row | Mouse | Scripted |
| --- | --- | --- | --- |
| B2 | Wins, wins big, wins several in a row | YES B2.01, B2.02, B2.03 / YES B2.01, B2.02, B2.03 | YES B2.01, B2.02, B2.03 / YES B2.01, B2.02, B2.03 |
| B3 | Loses, loses big, loses several in a row | YES B3.01 / YES B3.01 | YES B3.01 / YES B3.01 |
| B4 | Folds again and again (`game.triggers.foldsInARow`) | YES B4.01, B4.04 / YES B4.01, B4.04 | YES B4.01, B4.04 / YES B4.01, B4.04 |
| B5 | Bets big, or everything | YES B5.07 / YES B5.07 | YES B5.07 / YES B5.07 |
| B6 | Takes his time | YES B6.01, B6.04, B6.08 / YES B6.01, B6.04, B6.08 | YES B6.01, B6.04, B6.08 / YES B6.01, B6.04, B6.08 |
| B7 | Holds his cards where a man can see them. Vince uses what he sees: he may fold a losing hand or raise a winning one | YES B7.11 / YES B7.11 | YES B7.11 / YES B7.11 |
| B8 | Leans over to look at a neighbour's cards | YES B8.01, B8.10, B8.06, B8.03 / YES B8.01, B8.10, B8.06, B8.03 | YES B8.01, B8.10, B8.06, B8.03 / YES B8.01, B8.10, B8.06, B8.03 |
| B9 | Takes money from the pot or from a man's pile. The man takes it back | YES B9.01 / YES B9.01 | YES B9.01 / YES B9.01 |
| B11 | Reads the ranking card or his watch | YES B11.02, B11.05 / YES B11.02, B11.05 | YES B11.02, B11.05 / YES B11.02, B11.05 |
| B12 | Runs low, stakes the keys, goes bust | YES B12.09, B12.10 / YES B12.09, B12.10 | YES B12.09, B12.10 / YES B12.09, B12.10 |
| B13 | Shows a bluff after everyone has folded | YES B13.01, B13.02 / YES B13.01, B13.02 | YES B13.01, B13.02 / YES B13.01, B13.02 |
| C1 | Sips his whiskey; too many in a minute (`game.triggers.sipsInAMinute`) | YES C1.01, C1.03 / YES C1.01, C1.03 | YES C1.01, C1.03 / YES C1.01, C1.03 |
| C2 | Pours more, overfills his glass, pours for one of the men | YES C2.01, C2.03, C2.04, C2.05, C2.09, C2.10 / YES C2.01, C2.03, C2.04, C2.05, C2.09, C2.10 | YES C2.12 / YES C2.12 |
| C3 | Raises his glass or clinks it against a man's | YES C3.06, C3.07, C3.08, C3.09 / YES C3.06, C3.07, C3.08, C3.09 | YES C3.07, C3.08, C3.09, C3.06 / YES C3.07, C3.08, C3.09, C3.06 |
| C4 | Opens a beer and drinks it | YES C4.03, C4.05 / YES C4.03, C4.05 | YES C4.03, C4.05 / YES C4.03, C4.05 |
| C5 | Knocks a glass over | YES C5.02 / YES C5.02 | YES C5.04 / YES C5.04 |
| C6 | Eats a peanut, throws a peanut at someone | YES C6.01, C6.02, C6.03, C6.04, C6.07, C6.11 / YES C6.01, C6.02, C6.03, C6.07, C6.11 | YES C6.01, C6.02, C6.03, C6.04, C6.07, C6.11 / YES C6.01, C6.02, C6.03, C6.11 |
| C7 | Rolls the dice | YES C7.02 / YES C7.02 | YES C7.02 / YES C7.02 |
| C8 | Pulls the lamp chain so the light goes out, and again so it comes back | YES C8.01, C8.02, C8.03, C8.04, C8.05 / YES C8.01, C8.02, C8.03, C8.04, C8.05 | YES C8.01, C8.02, C8.03, C8.04, C8.05 / YES C8.01, C8.02, C8.03, C8.04, C8.05 |
| C9 | Flicks the lighter | YES C9.01 / YES C9.01 | YES C9.01 / YES C9.01 |
| C10 | Throws cash, cards or anything else at a man | YES C10.07, C10.05, C10.06, C10.06a, C10.01 / YES C10.07, C10.05, C10.06, C10.06a, C10.01 | YES C10.07, C10.05, C10.06, C10.06a, C10.01 / YES C10.07, C10.05, C10.06, C10.06a, C10.01 |
| C11 | Stares at one man (`game.stareSeconds`, and `game.stareDuringHandSeconds` in a hand) | YES C11.06, C11.01, C11.10 / YES C11.06, C11.01, C11.10 | YES C11.06, C11.01, C11.10 / YES C11.06, C11.01, C11.10 |
| C12 | Looks around the room, leans away from the table, looks at the pink light | YES C12.01, C12.04, C12.05 / YES C12.01, C12.04, C12.05 | YES C12.01, C12.04, C12.05 / YES C12.01, C12.04, C12.05 |
| C14 | Gets too close: touches Sal's head or Vince's jacket | YES C14.01, C14.07 / YES C14.01 | YES C14.01, C14.07 / YES C14.01 |
| C15 | Cuts, lights and smokes a cigar. Built last, after everything else works | NO  / NO  | NO  / NO  |
| D3 | Looks away while a man is telling a story | YES D3.23 / YES D3.23 | YES D3.23 / YES D3.23 |
| shop | Buys something, and uses it | YES G4.16, G4.17 / YES G4.16, G4.17 | YES C9.01 / YES C9.01 |
| hands | Puts his hands on a man | YES H1.09 / NO  | YES H1.09 / NO  |

## Exercised routes

- B2 mouse: Ante, bet ten, win uncalled (tests/hands.qa5-bet-reply.test.ts).
- B2 scripted: Ante, bet ten, win uncalled (tests/hands.qa5-bet-reply.test.ts).
- B3 mouse: Check, swap one, check, show, lose small pot (tests/hands.qa5-loss-reply.test.ts).
- B3 scripted: Check, swap one, check, show, lose small pot (tests/hands.qa5-loss-reply.test.ts).
- B4 mouse: Ante and fold eight times; fifth and eighth replies (tests/hands.qa5-fold-reply.test.ts).
- B4 scripted: Ante and fold eight times; fifth and eighth replies (tests/hands.qa5-fold-reply.test.ts).
- B5 mouse: Shortcut lead-in; drag final two tens separately to call all in (tests/hands.qa5-all-in.test.ts).
- B5 scripted: Shortcut lead-in; drag final two tens separately to call all in (tests/hands.qa5-all-in.test.ts).
- B6 mouse: Drag one short; wait through all nudges (tests/player-answer-path/mouse-delay.test.ts).
- B6 scripted: Lay one short; wait through all nudges (tests/hands.qa4.test.ts).
- B7 mouse: Turn fan into view; Vince bets vs private control (tests/hands.qa5-expose.test.ts).
- B7 scripted: Turn fan into view; Vince bets vs private control (tests/hands.qa5-expose.test.ts).
- B8 mouse: Lean and aim at neighbour without grabbing (tests/hands.qa5-peek-mouse.test.ts).
- B8 scripted: JSON head track to lean endpoints; no grab (tests/hands.qa5-peek-scripted.test.ts).
- B9 mouse: Take pot money; check it returns (tests/hands.qa5-missing-money.test.ts).
- B9 scripted: Take pot money; check it returns (tests/hands.qa5-missing-money.test.ts).
- B11 mouse: Read ranking card or watch at unpaid ante (tests/hands.qa5-watch-rank.test.ts).
- B11 scripted: Read ranking card or watch at unpaid ante (tests/hands.qa5-watch-rank.test.ts).
- B12 mouse: Two shortcut losses, then hold and release ring past line; no shortcut in offer/stake (tests/responses-matrix/keys.test.ts).
- B12 scripted: Two shortcut losses, then hold and release ring past line; no shortcut in offer/stake (tests/responses-matrix/keys.test.ts).
- B13 mouse: Reveal winning bluff after all fold (tests/hands.qa5-bluff.test.ts).
- B13 scripted: Reveal winning bluff after all fold (tests/hands.qa5-bluff.test.ts).
- C1 mouse: Raise and tip whiskey for four sips (tests/hands.qa5-whiskey.test.ts). Issues: a deliberate two-tumbler clink plays a sound, not C3: failed
- C1 scripted: Raise and tip whiskey for four sips (tests/hands.qa5-scripted-whiskey.test.ts).
- C2 mouse: Tip bottle into own glass to overflow or pour for Sal/Vince (tests/hands.qa5-overfill.test.ts).
- C2 scripted: Scripted grip and wrist tip into Donnie’s glass (tests/responses-matrix/pour.test.ts).
- C3 mouse: Raise for Vince or toast the table (tests/hands.qa5-whiskey.test.ts). Issues: a deliberate two-tumbler clink plays a sound, not C3: failed
- C3 scripted: Raise for Vince or toast the table (tests/hands.qa5-scripted-whiskey.test.ts).
- C4 mouse: Lean to case, use opener, F then T to drink same beer (tests/responses-matrix/beer.test.ts).
- C4 scripted: Finger samples take, open and drink same beer (tests/hands.qa5-scripted-beer.test.ts).
- C5 mouse: Bottle impact tips glass, vs miss control (tests/hands.qa5-glass-over.test.ts).
- C5 scripted: Bottle impact tips glass, vs miss control (tests/hands.qa5-glass-over.test.ts).
- C6 mouse: Eat a peanut or throw at a man (tests/hands.qa5-peanut.test.ts).
- C6 scripted: Eat a peanut or throw at a man (tests/hands.qa5-peanut.test.ts).
- C7 mouse: Roll rather than lay the die (tests/hands.qa5-dice-lighter.test.ts).
- C7 scripted: Roll rather than lay the die (tests/hands.qa5-dice-lighter.test.ts).
- C8 mouse: Reach, pull lamp off and back on (tests/hands.qa5-lamp.test.ts).
- C8 scripted: Reach, pull lamp off and back on (tests/hands.qa5-lamp.test.ts).
- C9 mouse: Flick lighter at first prompt (tests/hands.qa5-dice-lighter.test.ts).
- C9 scripted: Flick lighter at first prompt (tests/hands.qa5-dice-lighter.test.ts).
- C10 mouse: Throw cash or fan at a man (tests/hands.qa5-throw.test.ts).
- C10 scripted: Throw cash or fan at a man (tests/hands.qa5-throw.test.ts).
- C11 mouse: Sustain gaze on a man (tests/hands.qa5-gaze.test.ts).
- C11 scripted: Sustain gaze on a man (tests/hands.qa5-scripted-gaze.test.ts).
- C12 mouse: Lean away or look at pink light (tests/hands.qa5-gaze.test.ts).
- C12 scripted: Lean away or look at pink light (tests/hands.qa5-scripted-gaze.test.ts).
- C14 mouse: Touch Sal’s crown during delivery or Vince’s jacket; live mouse after setup (tests/hands.qa5-land.test.ts).
- C14 scripted: Touch Sal’s crown during delivery or Vince’s jacket; scripted joints compiled from mouse solver after setup (tests/hands.qa5-land.test.ts).
- C15 mouse: Open box, cut, light and draw (tests/cigar-noticed/notice.test.ts). Issues: No matching test
- C15 scripted: Finger samples open box, cut, light and draw (tests/cigar-noticed/notice.test.ts). Issues: No matching test
- D3 mouse: Physical scripted lead-in; look away during Donnie’s story (tests/hands.qa5-story-gaze.test.ts).
- D3 scripted: Physical scripted lead-in; look away during Donnie’s story (tests/hands.qa5-story-gaze.test.ts).
- shop mouse: Buy firecrackers on house card; light string on felt (tests/hands.mouse-string.test.ts).
- shop scripted: Tap felt card, buy lighter, squeeze delivered item (tests/hands.scripted-card.test.ts).
- hands mouse: Pat Donnie; live mouse after setup (tests/hands.qa5-land.test.ts).
- hands scripted: Pat Donnie; scripted joints compiled from mouse solver after setup (tests/hands.qa5-land.test.ts).
