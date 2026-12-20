# QA 5: original and supplemental observations

Original B14779 (626ba4c19bfdf479abd8af30e520c2fad9c951af): 31 suites, 125 passed, 1 FAILED. Mouse whiskey clink observed 2022, expected 2018 (hands.qa5-whiskey.test.ts:245). Not replayed or waived.
Original raw SHA-256: 48a89d43011d715d35d86172e877f9cc490159881ce4670620a9703bb2fa7b7b

B14789: one separate suite, 2 passed, 0 failed. Supplemental raw SHA-256: 3ee58aeffd27007ff44a7988c1eef2b1bd377d715ccd0c77577bdbe6d51855f3

Original paired starts 28/28; original paired full 27/28 (quoted C15 titles recognized offline). Joined paired full 28/28. The original run remains red.

Each cell: original start / original full / joined full with complete IDs. One representative complete line per driver suffices, not every variant, whole exchange, decoded sound or human play.

| Block | Action | Mouse | Scripted |
| --- | --- | --- | --- |
| B2 | Wins, wins big, wins several in a row | YES / YES / YES B2.01, B2.02, B2.03 | YES / YES / YES B2.01, B2.02, B2.03 |
| B3 | Loses, loses big, loses several in a row | YES / YES / YES B3.01 | YES / YES / YES B3.01 |
| B4 | Folds again and again (`game.triggers.foldsInARow`) | YES / YES / YES B4.01, B4.04 | YES / YES / YES B4.01, B4.04 |
| B5 | Bets big, or everything | YES / YES / YES B5.07 | YES / YES / YES B5.07 |
| B6 | Takes his time | YES / YES / YES B6.01, B6.04, B6.08 | YES / YES / YES B6.01, B6.04, B6.08 |
| B7 | Holds his cards where a man can see them. Vince uses what he sees: he may fold a losing hand or raise a winning one | YES / YES / YES B7.11 | YES / YES / YES B7.11 |
| B8 | Leans over to look at a neighbour's cards | YES / YES / YES B8.01, B8.10, B8.06, B8.03 | YES / YES / YES B8.01, B8.10, B8.06, B8.03 |
| B9 | Takes money from the pot or from a man's pile. The man takes it back | YES / YES / YES B9.01 | YES / YES / YES B9.01 |
| B11 | Reads the ranking card or his watch | YES / YES / YES B11.02, B11.05 | YES / YES / YES B11.02, B11.05 |
| B12 | Runs low, stakes the keys, goes bust | YES / YES / YES B12.09, B12.10 | YES / YES / YES B12.09, B12.10 |
| B13 | Shows a bluff after everyone has folded | YES / YES / YES B13.01, B13.02 | YES / YES / YES B13.01, B13.02 |
| C1 | Sips his whiskey; too many in a minute (`game.triggers.sipsInAMinute`) | YES / YES / YES C1.01, C1.03 | YES / YES / YES C1.01, C1.03 |
| C2 | Pours more, overfills his glass, pours for one of the men | YES / YES / YES C2.01, C2.03, C2.04, C2.05, C2.09, C2.10 | YES / YES / YES C2.12 |
| C3 | Raises his glass or clinks it against a man's | YES / YES / YES C3.06, C3.07, C3.08, C3.09 | YES / YES / YES C3.07, C3.08, C3.09, C3.06 |
| C4 | Opens a beer and drinks it | YES / YES / YES C4.03, C4.05 | YES / YES / YES C4.03, C4.05 |
| C5 | Knocks a glass over | YES / YES / YES C5.02 | YES / YES / YES C5.04 |
| C6 | Eats a peanut, throws a peanut at someone | YES / YES / YES C6.01, C6.02, C6.03, C6.07, C6.11 | YES / YES / YES C6.01, C6.02, C6.03, C6.11 |
| C7 | Rolls the dice | YES / YES / YES C7.02 | YES / YES / YES C7.02 |
| C8 | Pulls the lamp chain so the light goes out, and again so it comes back | YES / YES / YES C8.01, C8.02, C8.03, C8.04, C8.05 | YES / YES / YES C8.01, C8.02, C8.03, C8.04, C8.05 |
| C9 | Flicks the lighter | YES / YES / YES C9.01 | YES / YES / YES C9.01 |
| C10 | Throws cash, cards or anything else at a man | YES / YES / YES C10.07, C10.05, C10.06, C10.06a, C10.01 | YES / YES / YES C10.07, C10.05, C10.06, C10.06a, C10.01 |
| C11 | Stares at one man (`game.stareSeconds`, and `game.stareDuringHandSeconds` in a hand) | YES / YES / YES C11.06, C11.01, C11.10 | YES / YES / YES C11.06, C11.01, C11.10 |
| C12 | Looks around the room, leans away from the table, looks at the pink light | YES / YES / YES C12.01, C12.04, C12.05 | YES / YES / YES C12.01, C12.04, C12.05 |
| C14 | Gets too close: touches Sal's head or Vince's jacket | YES / YES / YES C14.01 | YES / YES / YES C14.01 |
| C15 | Cuts, lights and smokes a cigar. Built last, after everything else works | YES / YES / YES C15.03, C15.04, C15.05 | YES / YES / YES C15.03, C15.04, C15.05 |
| D3 | Looks away while a man is telling a story | YES / YES / YES D3.23 | YES / YES / YES D3.23 |
| shop | Buys something, and uses it | YES / YES / YES G4.16, G4.17 | YES / YES / YES C9.01 |
| hands | Puts his hands on a man | YES / NO / YES H1.09 | YES / NO / YES H1.09 |

Only hands is supplemented. The old cases stopped at 1558 after 70/142 samples. Separate continuous runs observed all 142, not a splice or a projection.

- mouse: hands.pat.donnie 1416, H1.09 1488–1629 inclusive, absent 1630; fan held at 1710, fold 1901, step 11 to 12, Vince next. Four $190 seats and $40 pot unchanged.
- scripted: hands.pat.donnie 1416, H1.09 1488–1629 inclusive, absent 1630; fan held at 1663, fold 1815, step 11 to 12, Vince next. Four $190 seats and $40 pot unchanged.
