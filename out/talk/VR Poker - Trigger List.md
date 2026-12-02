# VR Poker: the trigger list

Every moment of `script/moments.json`, what sets it off in plain words, and its conditions. Printed by `src/talk/list.ts` from the rows of `src/talk/triggers.ts`, the same rows the talk engine runs. Do not edit by hand.

279 rows for 279 moments.

How to read it:

- Set off by: the name of the happening the game tells the talk, and what it means. A name that begins `buy.`, `use.`, `hands.` or `temper.` is an event of `script/shop_events.json`. A name that begins `talk.` is the engine's own: a timer of its own or the state of the table.
- Test: what has to be true of that happening for this moment, in plain words.
- Starting rule: the rule of `kit/11-TALK.md`, section 4, where the kit gives one. Where the cell is empty the moment is set off by its When as written.
- Conditions: the `needs` of the moment and of its lines, in the words of the data.
- Measure: for a moment set off by where the player's head, hands or things are, the distance, angle or time. Each is a starting number of the build's, kept in `src/talk/tuning.ts`.

## A1 Ante

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1.m01 | New hand | 1 | `hand.start` (a hand starts, and the ante is due) | Every hand but the first hand of the first night and the hand played for the keys |  |  |  |
| A1.m02 | You have not paid after 6 seconds | 1 | `talk.ante_nudge` (the engine's own timer: game.anteNudgeSeconds after the hand started, while the ante is unpaid) | The first time of game.anteNudgeSeconds has passed since the ante was called, and the player has not paid |  |  |  |
| A1.m03 | Still not paid after 15 seconds | 1 | `talk.ante_nudge` (the engine's own timer: game.anteNudgeSeconds after the hand started, while the ante is unpaid) | The second time of game.anteNudgeSeconds has passed, and the player has still not paid |  |  |  |

## A2 Shuffle and deal

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A2.m01 | Dealing | 1 | `shuffle.start` (Sal starts to shuffle) | A draw of the seeded generator with talk.chances.shuffleLine. Not on the hand where line G5.15 is said in its place | Sal starts to shuffle, on `talk.chances.shuffleLine` of the hands |  |  |

## A3 Your turn

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A3.m01 | No bet yet | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs nothing to call. Not the first such turn of a first night, when E2.02 is said in its place |  |  |  |
| A3.m02 | $10 to you | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs $10 to call. Not the first such turn before the draw on a first night, when E2.03 is said in its place |  |  |  |
| A3.m03 | $20 to you | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs $20 to call |  |  |  |
| A3.m04 | $30 to you | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs $30 to call |  |  |  |
| A3.m05 | $40 to you | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs $40 to call |  |  |  |
| A3.m06 | $60 to you | 1 | `turn.start` (a turn starts) | It is the player's turn and it costs $60 to call |  |  |  |

## A4 Their turns

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A4.m01 | Nudging Donnie | 1 | `talk.turn_waits` (the game asks whether a man may move, and he is saying a line of level 3 or 4) | The game wants Donnie to move and he is saying a line of level 3 or 4. Left out while line A4.03 was last said less than talk.lockoutSeconds ago (the manager's calls M8 and M9, kit/addenda/003): nothing is said in its place, no silence stands for it, Donnie's line is not stopped, and he moves when that entry has ended; the exchange or story he is in is not dropped | It is Donnie's turn and he is saying a line of level 3 or 4. A man does not move while he is saying a line: his turn waits for the end of that entry. Sal's nudge is said by the rule of Interruption, and then Donnie moves |  |  |
| A4.m02 | Nudging Sal, who is busy talking | 1 | `talk.turn_waits` (the game asks whether a man may move, and he is saying a line of level 3 or 4) | The game wants Sal to move and he is saying a line of level 3 or 4. Sal's answer A4.09 follows once a night. Left out, with no answer, while line A4.07 was last said less than talk.lockoutSeconds ago (the manager's calls M8 and M9, kit/addenda/003): nothing is said in its place, no silence stands for it, Sal's line is not stopped, and he moves when that entry has ended; the exchange or story he is in is not dropped | It is Sal's turn and he is saying a line of level 3 or 4. Vince cuts in, and Sal answers once a night |  |  |
| A4.m03 | Sal answers | 1 | `talk.reply` (a line of another moment that this moment answers has been chosen) | Line A4.07 has just been chosen | It is Sal's turn and he is saying a line of level 3 or 4. Vince cuts in, and Sal answers once a night |  |  |

## A5 The draw

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A5.m01 | Sal asks | 1 | `draw.start` (the draw starts); `draw.turn` (the draw comes round to a seat) | The draw starts (A5.01), or the draw comes round to the player (A5.05). Not the player's first draw of a first night, when E2.04 is said in place of A5.05 |  | A5.01 needs `draw=opens`: the draw is starting; nobody has been asked yet; A5.05 needs `draw=your_turn`: the draw has come round to the player |  |
| A5.m02 | Vince answers | 1 | `draw.swap` (a seat has swapped cards or stands pat) | Vince has swapped, or stands pat |  | A5.07 needs `swap=1`: he swaps one card; A5.08 needs `swap=2`: he swaps two cards; A5.09 needs `swap=3`: he swaps three cards; A5.11 needs `swap=0`: the one whose cards these are keeps all five |  |
| A5.m03 | Donnie answers | 1 | `draw.swap` (a seat has swapped cards or stands pat) | Donnie has swapped, or stands pat |  | A5.13 needs `swap=1`: he swaps one card; A5.14 needs `swap=2`: he swaps two cards; A5.15 needs `swap=3`: he swaps three cards; A5.16 needs `swap=3`: he swaps three cards; A5.18 needs `swap=0`: the one whose cards these are keeps all five |  |
| A5.m04 | Sal's own cards | 1 | `draw.swap` (a seat has swapped cards or stands pat) | Sal has swapped, or stands pat |  | A5.20 needs `swap=1`: he swaps one card; A5.21 needs `swap=2`: he swaps two cards; A5.22 needs `swap=3`: he swaps three cards; A5.24 needs `swap=0`: the one whose cards these are keeps all five |  |
| A5.m05 | Your cards | 1 | `draw.swap` (a seat has swapped cards or stands pat) | The player has swapped, or stands pat |  | A5.26 needs `swap=1`: he swaps one card; A5.27 needs `swap=2`: he swaps two cards; A5.28 needs `swap=3`: he swaps three cards; A5.31 needs `swap=0`: the one whose cards these are keeps all five |  |
| A5.m06 | You slide over more than three | 1 | `draw.too_many` (the player slides over too many cards) | The player slides over more cards than game.maxSwap |  |  |  |
| A5.m07 | Second round begins | 1 | `round.start` (a betting round starts) | The betting round after the draw starts. Not the first time on a first night with the player still in, when E2.05 is said in its place |  |  |  |

## A6 Their moves

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A6.m01 | Check | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man checks |  |  |  |
| A6.m02 | Bet | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man bets |  | A6.15 needs `round=before_draw`: the betting round before the draw; A6.16 needs `round=after_draw`: the betting round after the draw |  |
| A6.m03 | Call | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man calls |  |  |  |
| A6.m04 | Raise | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man raises, and it is not the last raise the round allows; or Donnie makes the last raise while he is bluffing (he says A6.54) |  | A6.53 needs `last_bet_by=Donnie`: the bet being raised was made by Donnie |  |
| A6.m05 | Raise again (the limit) | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man makes the last raise the round allows (game.maxRaisesPerRound) |  |  |  |
| A6.m06 | Fold | 1 | `move` (a seat moves: check, bet, call, raise or fold) | A man folds |  |  |  |

## A7 Showdown

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A7.m01 | Cards up | 1 | `showdown.start` (Sal calls for the cards) | Sal calls for the cards |  |  |  |
| A7.m02 | Donnie wins, at the showdown or when everybody folds to him | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Donnie alone wins the pot |  |  |  |
| A7.m03 | Vince wins, at the showdown or when everybody folds to him | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Vince alone wins the pot |  | A7.09 needs `vince_has_won_tonight`: Vince has already won a pot tonight |  |
| A7.m04 | You win | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player alone wins the pot at the showdown |  |  |  |
| A7.m05 | Sal wins, at the showdown or when everybody folds to him | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Sal alone wins the pot, and an even draw of the seeded generator gives his A7 line and not his A10 line |  |  |  |
| A7.m06 | Everybody folded to you | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Everybody folded to the player |  |  |  |
| A7.m07 | Close call | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The pot ends at the showdown on a close call (a tie on the high card, or a split pot). Said in place of Sal's call of the winner |  | A7.19 needs `tie=high_card`: two hands of the same rank, settled by the high card and not by a bigger pair; A7.21 needs `tie=exact`: the two best hands are exactly equal and the pot is split |  |

## A8 Sal reads your hand

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A8.m01 | Nothing | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (nothing) |  |  |  |
| A8.m02 | Pair | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (pair) |  |  |  |
| A8.m03 | Two pair | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (two pair) |  |  |  |
| A8.m04 | Three of a kind | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (three of a kind) |  |  |  |
| A8.m05 | Straight | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (straight) |  |  |  |
| A8.m06 | Flush | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (flush) |  |  |  |
| A8.m07 | Full house | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (full house) |  |  |  |
| A8.m08 | Four of a kind | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (four of a kind) |  |  |  |
| A8.m09 | Straight flush | 1 | `hand.shown` (a seat shows his cards) | The player shows his cards and they make this hand (straight flush) |  |  |  |

## A9 The men show their hands

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A9.m01 | Nothing | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (nothing). The line is his. Not when A11.m03 is said in its place |  |  |  |
| A9.m02 | Pair | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (pair). The line is his. |  |  |  |
| A9.m03 | Two pair | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (two pair). The line is his. |  |  |  |
| A9.m04 | Three of a kind | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (three of a kind). The line is his. |  |  |  |
| A9.m05 | Straight | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (straight). The line is his. |  |  |  |
| A9.m06 | Flush | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (flush). The line is his. |  |  |  |
| A9.m07 | Full house | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (full house). The line is his. |  |  |  |
| A9.m08 | Four of a kind or better | 1 | `hand.shown` (a seat shows his cards) | A man shows his cards and they make this hand (four of a kind or better). The line is his. |  |  |  |

## A10 Winning and losing

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A10.m01 | Wins a small pot | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | A man alone wins a pot under game.smallPotUnder. The line is his. Not when A11.m01 or A11.m02 is said in its place, and not Sal's when he says his A7 line |  |  |  |
| A10.m02 | Wins a big pot | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | A man alone wins a pot of game.smallPotUnder or more. The line is his. The same exceptions as A10.m01 |  |  |  |
| A10.m03 | Vince answers "next week" | 1 | `talk.reply` (a line of another moment that this moment answers has been chosen) | Line A10.22 has just been chosen |  |  |  |
| A10.m04 | Loses a small pot | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | A man lost a pot under game.smallPotUnder. The line is the biggest loser's, on a draw with talk.chances.sometimes. Not Sal's on a pot where he says A13.m01 or A13.m03 | A pot ends with a man in it who lost. The line is the biggest loser's (section 3, `who`), on `talk.chances.sometimes` of the pots. Sal does not say it on a pot where he says A13.m01 |  |  |
| A10.m05 | Loses a big pot | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | A man lost a pot of game.smallPotUnder or more. The same rule as A10.m04 | A pot ends with a man in it who lost. The line is the biggest loser's (section 3, `who`), on `talk.chances.sometimes` of the pots. Sal does not say it on a pot where he says A13.m01 |  |  |

## A11 Bluffs

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A11.m01 | Won without a call, shows he had nothing | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Sal or Donnie wins because everybody folded, while he is bluffing, on a draw with talk.chances.sometimes. Said in place of his A10 line (and of Sal's A7 line) | Sal or Donnie wins without a call while he is bluffing. On `talk.chances.sometimes` of those wins he turns his cards up and says it |  |  |
| A11.m02 | Won without a call, keeps them hidden | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Vince wins because everybody folded, for the first time tonight. Said in place of his A10 line | Vince wins without a call, the first time tonight |  |  |
| A11.m03 | Called, and has nothing | 1 | `hand.shown` (a seat shows his cards) | Sal or Donnie made the last bet or raise, was called, and shows less than a pair. Said in place of his A9 line | Sal or Donnie made the last bet or raise, is called, and shows less than a pair |  |  |

## A12 More cash

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A12.m01 | Out of money | 1 | `top_up` (a man pulls out more money) | A man pulls out more money. The line is his | The man tops up (`kit/02-SUBJECT.md`, How the men play) |  |  |
| A12.m02 | After Donnie asks Vince | 1 | `talk.reply` (a line of another moment that this moment answers has been chosen) | Line A12.09 has just been chosen. On the chance the data gives it |  | A12.10 on a chance of 0.5 |  |

## A13 "Who dealt this?"

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A13.m01 | Sal loses and complains | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Sal was in to the end and lost, and the joke is not closed. Said in place of his A10 line | Sal loses a pot he was in to the end. Said in place of his A10 line. A13.m02 is the answer |  |  |
| A13.m02 | The answer | 1 | `talk.reply` (a line of another moment that this moment answers has been chosen) | Line A13.01 has just been chosen | Sal loses a pot he was in to the end. Said in place of his A10 line. A13.m02 is the answer | A13.06 needs `not_first_answer_tonight`: 'Who dealt this?' has already been answered once tonight |  |
| A13.m03 | Sal asks for the dealer | 1 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | Sal was in to the end and lost, and each of the three answers of A13.m02 has been said tonight. Once a night; after it the joke is closed | Sal loses that way again after each of the three answers of A13.m02 has been said tonight. Said in place of A13.m01, once a night. After it the joke is closed for the night |  |  |

## B1 Sal calls your moves

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1.m01 | You knock | 1 | `move` (a seat moves: check, bet, call, raise or fold) | The player knocks (checks) |  |  |  |
| B1.m02 | You bet | 1 | `move` (a seat moves: check, bet, call, raise or fold) | The player bets |  |  |  |
| B1.m03 | You call | 1 | `move` (a seat moves: check, bet, call, raise or fold) | The player calls |  |  |  |
| B1.m04 | You raise | 1 | `move` (a seat moves: check, bet, call, raise or fold) | The player raises |  |  |  |
| B1.m05 | You fold | 1 | `move` (a seat moves: check, bet, call, raise or fold) | The player folds |  |  |  |

## B2 You win

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B2.m01 | Your first win of the night | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player wins a pot for the first time tonight |  |  |  |
| B2.m02 | A small pot | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player wins a pot under game.smallPotUnder. Not his first win of the night and not his third in a row | The player wins a pot under `game.smallPotUnder`, or one that is not. Not on his first win of the night, which is B2.m01 |  |  |
| B2.m03 | A big pot | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player wins a pot of game.smallPotUnder or more. Not his first win of the night and not his third in a row | The player wins a pot under `game.smallPotUnder`, or one that is not. Not on his first win of the night, which is B2.m01 |  |  |
| B2.m04 | Three wins in a row | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player's win is his third in a row (game.triggers.winsInARow). Said in place of B2.m02 or B2.m03 |  |  |  |

## B3 You lose

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B3.m01 | A small pot | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player loses at the showdown a pot under game.smallPotUnder, and it is not his third loss in a row | The player loses at the showdown a pot under `game.smallPotUnder`, or one that is not |  |  |
| B3.m02 | A big pot | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The player loses at the showdown a pot of game.smallPotUnder or more, and it is not his third loss in a row | The player loses at the showdown a pot under `game.smallPotUnder`, or one that is not |  |  |
| B3.m03 | Three losses in a row | 2 | `pot.end` (the pot ends: at the showdown, or because everybody folded to one seat) | The pot is the third in a row the player did not win (game.triggers.lossesInARow). Said in place of B3.m01 or B3.m02 |  |  |  |

## B4 You keep folding

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B4.m01 | Five folds in a row | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player's fold is his fifth in a row (game.triggers.foldsInARow) |  |  |  |
| B4.m02 | Eight in a row | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player's fold is his eighth in a row (game.triggers.foldsInARow) |  |  |  |
| B4.m03 | You fold when you could have knocked for free | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player folds when he could have knocked for free |  |  |  |

## B5 You bet big

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B5.m01 | You push in more than the bet | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player pushed in more than the bet |  | B5.01 needs `round=before_draw`: the betting round before the draw; B5.02 needs `round=after_draw`: the betting round after the draw |  |
| B5.m02 | You make the last raise | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player's raise is the last one the round allows | The player's raise is the last one the round allows (`game.maxRaisesPerRound`) |  |  |
| B5.m03 | You are in for everything you have left | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player's bet, call or raise leaves him all in | A bet, a call or a raise of the player's leaves him all in (`kit/02-SUBJECT.md`, The game, All in) |  |  |
| B5.m04 | You raise Sal | 2 | `move` (a seat moves: check, bet, call, raise or fold) | The player raises a bet or a raise that Sal made | The player raises a bet or a raise that Sal made |  |  |

## B6 You take your time

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B6.m01 | About 12 seconds | 2 | `talk.turn_nudge` (the engine's own timer: game.turnNudgeSeconds into the player's turn, while he has not moved) | The first time of game.turnNudgeSeconds has passed in the player's turn and he has not moved |  |  |  |
| B6.m02 | About 25 seconds | 2 | `talk.turn_nudge` (the engine's own timer: game.turnNudgeSeconds into the player's turn, while he has not moved) | The second time of game.turnNudgeSeconds has passed |  |  |  |
| B6.m03 | About 45 seconds | 2 | `talk.turn_nudge` (the engine's own timer: game.turnNudgeSeconds into the player's turn, while he has not moved) | The third time of game.turnNudgeSeconds has passed |  |  |  |

## B7 Your cards are showing

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B7.m01 | They face Vince | 2 | `cards.seen` (the faces of the player's cards were turned to a man's eyes for more than game.cardsSeenSeconds) | Only Vince saw the player's cards | The faces of the player's cards are turned to the man's eyes for more than `game.cardsSeenSeconds`, with nothing between. Turned to two men or more, it is B7.m03 | B7.02 needs `you_hold=less_than_pair`: the player's five cards make less than a pair; B7.03 needs `you_hold=one_pair`: the player's five cards make exactly one pair; B7.01 is for time 1 tonight |  |
| B7.m02 | They face Donnie | 2 | `cards.seen` (the faces of the player's cards were turned to a man's eyes for more than game.cardsSeenSeconds) | Only Donnie saw the player's cards | The faces of the player's cards are turned to the man's eyes for more than `game.cardsSeenSeconds`, with nothing between. Turned to two men or more, it is B7.m03 |  |  |
| B7.m03 | They face Sal, or the whole table | 2 | `cards.seen` (the faces of the player's cards were turned to a man's eyes for more than game.cardsSeenSeconds) | Sal saw the player's cards, or two men or more did | The faces of the player's cards are turned to the man's eyes for more than `game.cardsSeenSeconds`, with nothing between. Turned to two men or more, it is B7.m03 |  |  |
| B7.m04 | What Vince does with it | 2 | `move` (a seat moves: check, bet, call, raise or fold) | Vince folds or raises because of the player's cards he saw this hand. Said in place of his own call of the move | Vince's next turn in the same hand after B7.m01. Having seen a strong hand that beats his own, he folds. Having seen a weak hand, he raises where a raise is open to him | B7.16 needs `vince_saw=strong`: Vince saw the player's cards this hand, they are strong, and he is folding because of it; B7.17 needs `vince_saw=weak`: Vince saw the player's cards this hand, they are weak, and he is raising because of it |  |

## B8 You peek

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B8.m01 | You lean toward Vince's cards | 2 | `lean.cards` (the player leans toward a neighbour's cards); `hands.grab.cards.vince` (The player takes hold of Vince's cards) | The player leans toward Vince's cards, or takes hold of them |  |  | the player's head is within 0.45 m of the neighbour's cards and turned to them within 25 degrees, for 0.5 s |
| B8.m02 | You lean toward Donnie's cards | 2 | `lean.cards` (the player leans toward a neighbour's cards); `hands.grab.cards.donnie` (The player takes hold of Donnie's cards) | The player leans toward Donnie's cards, or takes hold of them |  |  | the player's head is within 0.45 m of the neighbour's cards and turned to them within 25 degrees, for 0.5 s |
| B8.m03 | Sal sees you do it | 2 | `lean.cards` (the player leans toward a neighbour's cards); `hands.grab.cards.vince` (The player takes hold of Vince's cards); `hands.grab.cards.donnie` (The player takes hold of Donnie's cards) | The first and the second time tonight the player leans toward a neighbour's cards. It follows the neighbour's line | Sal's line follows the neighbour's (B8.m01 or B8.m02) the first and the second time tonight that the player leans toward a neighbour's cards | B8.10 is for time 1 tonight; B8.11 is for time 2 tonight | the player's head is within 0.45 m of the neighbour's cards and turned to them within 25 degrees, for 0.5 s |

## B9 Hands off the money

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B9.m01 | You take money out of the pot | 2 | `money.take.pot` (the player takes money out of the pot) | The player takes money out of the pot: the first, second and third time tonight |  | B9.01 is for time 1 tonight; B9.04 is for time 2 tonight; B9.05 is for time 3 tonight |  |
| B9.m02 | You take money from Vince's pile | 2 | `hands.grab.money.vince` (The player takes hold of money in Vince's pile) | The player takes hold of money in Vince's pile |  |  |  |
| B9.m03 | You take money from Sal's pile | 2 | `hands.grab.money.sal` (The player takes hold of money in Sal's pile) | The player takes hold of money in Sal's pile |  |  |  |
| B9.m04 | You take money from Donnie's pile | 2 | `hands.grab.money.donnie` (The player takes hold of money in Donnie's pile) | The player takes hold of money in Donnie's pile |  |  |  |

## B10 Out of turn

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B10.m01 | You move before it is your turn | 2 | `move.out_of_turn` (the player moves before his turn) | The player moves before it is his turn |  |  |  |

## B11 The ranking card and your watch

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B11.m01 | You pick up the hand-ranking card | 2 | `ranking_card.pickup` (the player picks up the hand-ranking card) | The player picks up the hand-ranking card |  |  |  |
| B11.m02 | You open the help on your wrist | 2 | `watch.help` (the player opens the help on his wrist) | The player opens the help on his wrist |  |  |  |

## B12 Running low, the car keys and going bust

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B12.m01 | You are out of money | 2 | `player.broke` (the player cannot pay the ante) | The player cannot pay the ante |  |  |  |
| B12.m02 | You put the keys in | 2 | `keys.in` (the player puts the keys past the line) | The player puts the keys past the line |  |  |  |
| B12.m03 | You win the keys hand | 2 | `keys.won` (the player wins the hand for the keys) | The player wins the hand played for the keys |  |  |  |
| B12.m04 | You lose it, and the game is over | 2 | `keys.lost` (the player loses the hand for the keys) | The player loses the hand played for the keys |  |  |  |
| B12.m05 | You keep the keys for 20 seconds | 2 | `talk.keys_hold` (the engine's own timer: game.keysHoldSeconds after Sal's offer, while the keys are not in); `keys.kept` (the game says the hold is over and the keys were kept) | game.keysHoldSeconds have passed since Sal offered the hand for the keys, and the keys are not in. Once a night |  |  |  |
| B12.m06 | You start again | 2 | `night.start` (the night starts: the player sits down) | It is a later night, and the last one ended with the player out of money | The player sits down on the night after a bust. Said in place of E3.m01 |  |  |

## B13 Your bluffs

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B13.m01 | You win without a call and show nothing | 2 | `player.shows` (the player turns his cards up after everybody folded to him) | Everyone folded to the player and he turns up less than a pair | Everyone has folded to the player and he turns up less than a pair |  |  |
| B13.m02 | You are called and have nothing | 2 | `hand.shown` (a seat shows his cards) | The player made the last bet or raise, was called, and shows less than a pair | The player made the last bet or raise, is called, and shows less than a pair | B13.05 needs `caller=Sal`: Sal is the man who called the player's bet |  |

## C1 Your whiskey

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1.m01 | Your first sip | 2 | `sip` (the player sips his whiskey) | The player's first sip of whiskey tonight |  |  |  |
| C1.m02 | Four sips in a minute | 2 | `sip` (the player sips his whiskey) | The sip is the fourth within a minute (game.triggers.sipsInAMinute) |  |  |  |
| C1.m03 | You drink straight from the bottle | 2 | `drink.bottle` (the player drinks from the bottle) | The player drinks straight from the bottle |  |  |  |

## C2 Pouring

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C2.m01 | You pour your own | 2 | `pour.own` (the player pours his own) | The player pours his own |  |  |  |
| C2.m02 | You overfill it | 2 | `pour.overfill` (the player overfills a glass) | The player overfills a glass |  | C2.03 is for time 1 tonight |  |
| C2.m03 | You pour for Sal | 2 | `pour.for` (the player pours for a man) | The player pours for Sal |  |  |  |
| C2.m04 | You pour for Vince | 2 | `pour.for` (the player pours for a man) | The player pours for Vince |  |  |  |
| C2.m05 | You pour for Donnie | 2 | `pour.for` (the player pours for a man) | The player pours for Donnie |  |  |  |

## C3 Glasses up

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C3.m01 | Toward Vince | 2 | `glass.up` (the player holds his glass up) | The player holds his glass up toward Vince |  |  | the player's glass is held above 0.25 m over the felt and within 0.5 m of the man's glass, for 0.5 s |
| C3.m02 | Held up over the middle of the table | 2 | `glass.up` (the player holds his glass up) | The player holds his glass up over the middle of the table |  |  | the player's glass is held above 0.25 m over the felt and within 0.25 m of the middle of the table, for 0.5 s |

## C4 Beer

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C4.m01 | You take a beer from the case | 2 | `beer.take` (the player takes a beer) | The player takes a beer from the case |  |  |  |
| C4.m02 | You struggle with the cap | 2 | `beer.struggle` (the player struggles with the cap) | The player struggles with the cap |  |  | the player has held the beer by its cap for 4 s without the cap coming off |
| C4.m03 | The cap pops | 2 | `beer.pop` (the cap pops) | The cap pops |  |  |  |

## C5 A glass goes over

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C5.m01 | Yours | 2 | `glass.over` (a glass is knocked over) | The player's own glass is knocked over | A glass is knocked over. Whose glass it is picks the moment |  |  |
| C5.m02 | Sal's | 2 | `glass.over` (a glass is knocked over) | Sal's glass is knocked over | A glass is knocked over. Whose glass it is picks the moment |  |  |
| C5.m03 | Vince's | 2 | `glass.over` (a glass is knocked over) | Vince's glass is knocked over | A glass is knocked over. Whose glass it is picks the moment |  |  |
| C5.m04 | Donnie's | 2 | `glass.over` (a glass is knocked over) | Donnie's glass is knocked over | A glass is knocked over. Whose glass it is picks the moment |  |  |

## C6 Peanuts

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C6.m01 | You eat one | 2 | `peanut.eat` (the player eats a peanut) | The player eats a peanut |  |  |  |
| C6.m02 | You hit Sal | 2 | `hands.peanut.sal` (A peanut the player threw hits Sal) | A peanut the player threw hits Sal |  | C6.03 is for time 1 tonight |  |
| C6.m03 | You hit Vince | 2 | `hands.peanut.vince` (A peanut the player threw hits Vince) | A peanut the player threw hits Vince: the first, second and third time tonight |  | C6.07 is for time 1 tonight; C6.09 is for time 2 tonight; C6.10 is for time 3 tonight |  |
| C6.m04 | You hit Donnie | 2 | `hands.peanut.donnie` (A peanut the player threw hits Donnie) | A peanut the player threw hits Donnie |  | C6.11 is for time 1 tonight |  |
| C6.m05 | It lands in Sal's glass | 2 | `peanut.in_glass` (a peanut lands in Sal's glass) | A peanut lands in Sal's glass |  |  |  |

## C7 Dice

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C7.m01 | You roll them | 2 | `dice.roll` (the player rolls the dice) | The player rolls the dice |  |  |  |
| C7.m02 | You roll a seven | 2 | `dice.seven` (the dice show a seven) | The dice show a seven |  |  |  |
| C7.m03 | A die leaves the table | 2 | `dice.off_table` (a die leaves the table) | A die leaves the table |  |  |  |

## C8 The lamp

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C8.m01 | Lights out, 1st time | 2 | `lamp.out` (the lamp goes out) | The lamp goes out for the first time tonight | The first time tonight the lamp goes out; the light coming back after that; the second time it goes out |  |  |
| C8.m02 | Lights back on | 2 | `lamp.on` (the lamp comes back on) | The light comes back after the lamp went out for the first time | The first time tonight the lamp goes out; the light coming back after that; the second time it goes out |  |  |
| C8.m03 | 2nd time | 2 | `lamp.out` (the lamp goes out) | The lamp goes out for the second time tonight | The first time tonight the lamp goes out; the light coming back after that; the second time it goes out |  |  |

## C9 The lighter

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C9.m01 | You flick it | 2 | `lighter.flick` (the player flicks the lighter) | The player flicks the lighter |  |  | the lighter is lit in the player's hand |
| C9.m02 | You hold the flame out to Sal's cigar | 2 | `use.lighter.flame.sal` (The player holds the lighter's flame out to Sal's cigar) | The player holds the lighter's flame out to Sal's cigar |  |  | the lit lighter is within 0.3 m of the man's face or cigar for 0.5 s |
| C9.m03 | You hold it toward Vince | 2 | `use.lighter.flame.vince` (The player holds the lighter's flame toward Vince) | The player holds the lighter's flame toward Vince |  |  | the lit lighter is within 0.3 m of the man's face or cigar for 0.5 s |

## C10 Throwing things

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C10.m01 | Cash at Sal | 2 | `hands.cash.sal` (Money the player threw reaches Sal) | Money the player threw reaches Sal |  |  |  |
| C10.m02 | Cash at Vince | 2 | `hands.cash.vince` (Money the player threw reaches Vince) | Money the player threw reaches Vince |  |  |  |
| C10.m03 | Cards at a man, when it is not a fold | 2 | `hands.cards.sal` (Cards the player threw hit Sal, and the throw is not a fold); `hands.cards.vince` (Cards the player threw hit Vince, and the throw is not a fold); `hands.cards.donnie` (Cards the player threw hit Donnie, and the throw is not a fold) | Cards the player threw hit a man, and the throw is not a fold | Cards the player throws hit a man, and the throw is not a fold (`kit/02-SUBJECT.md`, How the player makes a move) |  |  |
| C10.m04 | Cards off the table | 2 | `cards.floor` (a card of the player's lands on the floor) | A card of the player's lands on the floor | A card of the player's lands on the floor |  |  |

## C11 Staring

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C11.m01 | At Sal | 2 | `talk.stare` (the engine's own timer: game.stareSeconds after the player started to stare at the man) | The player has stared at Sal for game.stareSeconds: the first and the second time tonight |  | C11.01 is for time 1 tonight; C11.04 is for time 2 tonight |  |
| C11.m02 | At Vince | 2 | `talk.stare` (the engine's own timer: game.stareSeconds after the player started to stare at the man) | The player has stared at Vince for game.stareSeconds: the first and the second time tonight |  | C11.06 is for time 1 tonight; C11.08 is for time 2 tonight |  |
| C11.m03 | At Donnie | 2 | `talk.stare` (the engine's own timer: game.stareSeconds after the player started to stare at the man) | The player has stared at Donnie for game.stareSeconds: the first time tonight |  | C11.10 is for time 1 tonight |  |
| C11.m04 | At Donnie during a hand, for 10 seconds | 2 | `talk.stare.hand` (the engine's own timer: game.stareDuringHandSeconds after the player started to stare at Donnie) | The player has stared at Donnie for game.stareDuringHandSeconds during a hand, with Donnie still in it |  | C11.13 needs `donnie=bluffing`: Donnie is betting with a weak hand right now; C11.14 needs `donnie=strong`: Donnie holds a strong hand right now |  |

## C12 Looking around

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C12.m01 | You lean back from the table | 2 | `lean.back` (the player leans back) | The player leans back from the table |  |  | the player's head is more than 0.35 m behind its sitting place for 1 s |
| C12.m02 | At the pink light behind the beads | 2 | `look.pink_light` (the player looks at the pink light) | The player looks at the pink light behind the beads |  |  | the pink light behind the beads is within 12 degrees of the middle of the player's view for 2 s |

## C14 Too close

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C14.m01 | You touch Sal's head | 2 | `hands.head.sal` (The player's hand pats or rubs Sal's bald head, before the tonic has grown his new hair) | The player's hand pats or rubs Sal's bald head |  |  | the player's hand touches the top of Sal's head |
| C14.m02 | You touch Vince's jacket | 2 | `hands.jacket.vince` (The player's hand closes on Vince's jacket or rests on it (a pat that lands and leaves is hands.pat.vince)) | The player's hand closes on Vince's jacket or rests on it |  |  | the player's hand touches Vince's jacket |

## C15 The cigar

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C15.m01 | You light it | 2 | `cigar.light` (the player lights a cigar) | The player lights a cigar |  |  |  |

## D1 Short exchanges

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D1.m01 | The debt (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands) |  |
| D1.m02 | The doctor (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands) |  |
| D1.m03 | He doesn't say much (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands) |  |
| D1.m04 | The mustache (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands); the whole moment needs `donnie_mustache=whole`: Donnie's mustache is whole: the clippers have not cut it tonight, or the tonic has grown it back |  |
| D1.m05 | Consulting (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands) |  |
| D1.m06 | Florida (early) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=early`: hands 1 to 4 (config game.phases.earlyHands) |  |
| D1.m07 | Thursday (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m08 | The diet (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m09 | The good bottle (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m10 | Sticky cards (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m11 | The racehorse (before the "Sal's Pride" story) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `before_story=D2.m04`: the story 'Sal's Pride' (moment D2.m04) has not been told tonight |  |
| D1.m12 | She testified (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m13 | The dancer (any time) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle |  |  |
| D1.m14 | Swedish (middle of the night) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=middle`: hands 5 to 12 (config game.phases.middleHands) |  |
| D1.m15 | Sirens (middle of the night; a siren passes outside) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried when Sal starts to shuffle on a hand with no shuffle line, and at the start of a turn of the player's: the table is calm and no exchange or story has started in this hand. Not started twice in a night. Which one is drawn by the seeded generator; ones heard on an earlier night are drawn last | Tried at two points in a hand: when Sal starts to shuffle, on a hand with no shuffle line; and at the start of a turn of the player's. One starts if the table is calm, none has started in this hand, and its `needs` are true. Which one is drawn by the seeded generator from those not said tonight, ones heard on an earlier night last. The first man's turn waits for an exchange that started at the shuffle | the whole moment needs `phase=middle`: hands 5 to 12 (config game.phases.middleHands); the whole moment needs `siren_passing`: the siren outside (sound street.siren_pass) is passing or has just passed |  |

## D2 The longer stories

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D2.m01 | The weather girl (Donnie) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed | the whole moment needs `donnie_not_bluffing`: Donnie is not bluffing right now (rule 12: he only tells stories when he is relaxed) |  |
| D2.m02 | The Velvet Hammer (Donnie) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed | the whole moment needs `donnie_not_bluffing`: Donnie is not bluffing right now (rule 12: he only tells stories when he is relaxed) |  |
| D2.m03 | How I got this bar (Sal) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed |  |  |
| D2.m04 | Sal's Pride (Sal) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed |  |  |
| D2.m05 | The dog (Vince) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed |  |  |
| D2.m06 | The boat (Vince) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done); `talk.try.turn` (the table is calm during a turn of the player's) | Tried in place of an exchange once the gap of talk.storyEveryHands has passed since the last story started (or since the night started). Not told twice in a night. Stories heard on an earlier night are drawn last | Tried at the same two points, in place of an exchange, once the gap of `talk.storyEveryHands` has passed |  |  |

## D3 Keeping a story alive

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D3.m01 | Back to it after a break | 3 | `talk.story.resume` (a paused story goes on) | A paused story goes on at a calm table. The teller says his line the first time tonight | A paused story goes on at the next calm table, in the same hand or the next. The teller says his line the first time and goes on without it after that |  |  |
| D3.m02 | Donnie loses his place, once a night | 3 | `talk.story.resume` (a paused story goes on) | A paused story of Donnie's goes on, on a draw with talk.chances.sometimes, once a night. Said in place of D3.01 | A story of Donnie's goes on after a pause. Said in place of D3.01, on `talk.chances.sometimes` of those times, once a night |  |  |
| D3.m03 | The others want the rest | 3 | `shuffle.start` (Sal starts to shuffle) | A story of Donnie's has been paused since the hand before. It goes ahead of the story | A story of Donnie's has been paused since the hand before. Said at the shuffle, before Donnie goes on |  |  |
| D3.m04 | The story has to wait | 3 | `pot.pushed` (the pot has been pushed to the winner) | The hand is over and a story is paused. It now waits for the next shuffle | A story is paused and the hand ends before it can go on. D3.14 is said only when the teller is Donnie | D3.14 needs `teller=Donnie`: the story being told is Donnie's |  |
| D3.m05 | You look away during a story | 3 | `talk.look_away` (the engine's own timer: game.stareSeconds after the teller left the player's view) | During a story the teller has been out of the player's view for game.stareSeconds. The teller is Sal or Donnie. It goes ahead of the story's next entry | During a story the teller has been out of the player's view for `game.stareSeconds`. Vince has no line for it |  |  |
| D3.m06 | Donnie turns to you, after one of his stories | 3 | `talk.calm` (the table is calm and nothing is waiting) | The last entry of a story of Donnie's has been said: at the next calm table, in the same hand or the next | The last entry of D2.m01 or D2.m02 has been said: at the next calm table |  |  |

## D4 Lou

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D4.m01 | Lou comes up | 3 | `talk.calm` (the table is calm and nothing is waiting) | A line that names Lou or the last guy has been said: at the next calm table, in the same hand or the next | A line that names Lou or the last guy has been said (D1.19 or D1.20, B9.05 or B9.06, C14.03 or C14.04, E1.20 or E1.21): at the next calm table, in the same hand or the next |  |  |

## D5 Filling a quiet moment

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D5.m01 | Nothing is happening | 4 | `talk.quiet` (the table is calm and no line has been said for talk.fillerAfterSeconds) | No line has been said for talk.fillerAfterSeconds and the table is calm. Not from the man who said the last filler line. The answers D5.05a and D5.08a follow on a draw with talk.chances.sometimes | No line has been said for `talk.fillerAfterSeconds` and the table is calm. Not from the man who said the last filler line. The answers D5.05a and D5.08a follow on `talk.chances.sometimes` of the times | D5.05 needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |

## E1 The first time you sit down

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1.m01 | Sitting down | 1 | `night.start` (the night starts: the player sits down) | It is the first night on this device |  |  |  |
| E1.m02 | The house rules | 1 | `hand.start` (a hand starts, and the ante is due) | The first hand of the first night. Its last line, E1.23, is the ante call of that hand |  |  |  |

## E2 Help the first time you need it

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E2.m01 | Your first ante | 1 | `hand.start` (a hand starts, and the ante is due) | The first hand of the first night, after the house rules | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |  |  |
| E2.m02 | Your first turn with no bet | 1 | `turn.start` (a turn starts) | First night: the player's first turn with no bet. Said in place of A3.m01 | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |  |  |
| E2.m03 | The first bet you face | 1 | `turn.start` (a turn starts) | First night: the first time it costs one stack to call before the draw. Said in place of A3.m02 | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |  |  |
| E2.m04 | Your first draw | 1 | `draw.turn` (the draw comes round to a seat) | First night: the player's first draw. Said in place of A5.05 | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |  |  |
| E2.m05 | The first bet after a draw | 1 | `round.start` (a betting round starts) | First night: the first betting round after a draw with the player still in the hand. Said in place of A5.m07 | The first night only: The first night, above. E2.m03 only before the draw, when it costs one stack to call |  |  |

## E3 Welcome back

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E3.m01 | You sit down again | 2 | `night.start` (the night starts: the player sits down) | It is a later night, and the last one did not end with the player out of money. One or two of the three lines, drawn by the seeded generator | The player sits down on any night after his first, but not on the night after a bust. One or two of its three lines are said, in the order of the file, never all three: how many and which are drawn by the seeded generator. The data keeps `sequence` |  |  |

## E4 They warm up to you

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E4.m01 | Middle (hands 5 to 12) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done) | The first shuffle in the middle phase at which the table is calm and nothing has started in this hand. It goes before any exchange or story | The first shuffle in the middle phase at which the table is calm and no exchange has started | the whole moment needs `phase=middle`: hands 5 to 12 (config game.phases.middleHands) |  |
| E4.m02 | Late (hand 13 on) | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done) | A shuffle in the late phase at which the table is calm and nothing has started in this hand: one entry a hand, E4.07 on one and E4.08 with E4.09 on a later one | The same in the late phase. One entry a time: E4.07 on one hand, E4.08 with its answer E4.09 on a later one. At E4.08 Vince slides his bowl over (`kit/13-SHOP.md`, section 5, The peanut bowls) | the whole moment needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |

## E5 They remember

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E5.m01 | You spilled earlier, and pick up the bottle again | 3 | `bottle.pickup` (the player picks up the whiskey bottle) | The player picks up the whiskey bottle after he overfilled a glass or knocked one over earlier tonight | The player overfilled a glass or knocked one over earlier tonight (C2.m02 or a moment of block C5), and picks up the whiskey bottle again |  |  |
| E5.m02 | You pulled the lamp chain earlier, and reach for it again | 3 | `lamp.reach` (the player's hand comes near the lamp's chain) | The player's hand comes near the lamp's chain after he put the lamp out earlier tonight | The player put the lamp out earlier tonight (C8.m01), and his hand comes near the chain again |  | the player's hand is within 0.15 m of the lamp's chain |
| E5.m03 | Vince laughed earlier | 3 | `talk.calm` (the table is calm and nothing is waiting) | Vince laughed earlier tonight (line C6.21 was said): at a calm table in a later hand | Vince laughed earlier tonight (line C6.21 was said): at a calm table in a later hand |  |  |

## E8 Tells, in words

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E8.m01 | Donnie tips you off about Sal (late, whispered) | 3 | `talk.calm` (the table is calm and nothing is waiting) | Late in the night Sal has bet or raised while bluffing: at the next calm table in that hand, in a hand where E8.m03 is not said | Late. Sal has bet or raised while bluffing: at the next calm table in that hand | the whole moment needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |
| E8.m02 | Donnie tips you off about Vince (late, whispered) | 3 | `talk.calm` (the table is calm and nothing is waiting) | Late in the night Vince holds a strong hand and is still in: at the next calm table in that hand | Late. Vince holds a strong hand and is still in: at the next calm table in that hand | the whole moment needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |
| E8.m03 | Vince calls Sal's bluff out loud | 3 | `move` (a seat moves: check, bet, call, raise or fold) | Late in the night Sal bets or raises while bluffing. An even draw of the seeded generator gives this moment or leaves the hand to E8.m01; once one of the two has been said tonight, the other is the one | Late. Sal has just bet or raised while bluffing, in a hand where E8.m01 is not said | the whole moment needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |
| E8.m04 | Nobody can read Vince | 3 | `talk.try.shuffle` (the table is calm after Sal started to shuffle, on a hand with no shuffle line, until the deal is done) | Late in the night, at the shuffle after a hand that Vince won without a call. It goes before any exchange or story | Late. At the shuffle after a hand that Vince won without a call | the whole moment needs `phase=late`: hand 13 on (config game.phases.lateFromHand) |  |

## E9 Leaving

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E9.m01 | You leave while ahead | 1 | `player.leaves` (the player leaves) | The player leaves with more money on the table than game.startMoney | The player leaves with more money on the table than `game.startMoney`. E9.m02 follows it |  |  |
| E9.m02 | You leave | 1 | `player.leaves` (the player leaves) | The player leaves, from the help on his wrist |  |  |  |

## G1 The house card

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G1.m01 | You pick up the house card for the first time | 2 | `buy.card` (The player picks up the house card, or taps it where it lies, for the first time tonight) | The player picks up the house card, or taps it where it lies, for the first time tonight |  |  |  |
| G1.m02 | You tap Buy without the money | 2 | `buy.short` (The player taps Buy on a thing he has too little money for) | The player taps Buy on a thing he has too little money for |  |  |  |
| G1.m03 | You buy the same thing again | 2 | `buy.again` (Sal has slid the thing over, and the player had already bought that thing tonight) | Sal has slid the thing over, and the player had already bought that thing tonight |  |  |  |

## G2 Buy it again

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G2.m01 | You buy a lighter | 2 | `buy.lighter` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G2.m02 | You buy a bottle of whiskey | 2 | `buy.whiskey_bottle` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G2.m03 | You buy a glass | 2 | `buy.glass` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G2.m04 | You buy a beer | 2 | `buy.beer` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G2.m05 | You buy a pair of dice | 2 | `buy.dice` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G2.m06 | You buy a bowl of peanuts | 2 | `buy.peanuts` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |

## G3 Fun and games

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G3.m01 | You buy darts | 2 | `buy.darts` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G3.m02 | A dart in the bullseye | 2 | `use.darts.bull` (A dart the player threw sticks in the bullseye of the dartboard) | A dart the player threw sticks in the bullseye of the dartboard |  |  |  |
| G3.m03 | A dart thrown at Sal | 2 | `use.darts.hit.sal` (A dart the player threw reaches Sal) | A dart the player threw reaches Sal. On a night when line G3.01 has not been said he catches it without a word |  |  |  |
| G3.m04 | A dart thrown at Vince | 2 | `use.darts.hit.vince` (A dart the player threw reaches Vince) | A dart the player threw reaches Vince |  |  |  |
| G3.m05 | A dart thrown at Donnie | 2 | `use.darts.hit.donnie` (A dart the player threw reaches Donnie) | A dart the player threw reaches Donnie |  |  |  |
| G3.m06 | You buy the pink rubber ball | 2 | `buy.ball` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G3.m07 | Donnie catches the ball | 2 | `use.ball.catch.donnie` (Donnie catches the ball) | Donnie catches the ball |  |  |  |
| G3.m08 | The ball bounces off Sal's head | 2 | `use.ball.head.sal` (The ball bounces off Sal's head) | The ball bounces off Sal's head |  |  |  |
| G3.m09 | Vince catches the ball | 2 | `use.ball.catch.vince` (Vince catches the ball) | Vince catches the ball |  |  |  |
| G3.m10 | You buy a roll of quarters | 2 | `buy.quarters` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G3.m11 | Quarters thrown at Donnie | 2 | `use.quarters.hit.donnie` (Quarters the player threw reach Donnie) | Quarters the player threw reach Donnie |  |  |  |
| G3.m12 | You buy the instant camera | 2 | `buy.camera` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G3.m13 | You take Sal's picture | 2 | `use.camera.shot.sal` (The camera flashes with Sal nearest the middle of the picture) | The camera flashes with Sal nearest the middle of the picture |  |  |  |
| G3.m14 | You take Vince's picture | 2 | `use.camera.shot.vince` (The camera flashes with Vince nearest the middle of the picture) | The camera flashes with Vince nearest the middle of the picture |  |  |  |
| G3.m15 | You take Donnie's picture | 2 | `use.camera.shot.donnie` (The camera flashes with Donnie nearest the middle of the picture) | The camera flashes with Donnie nearest the middle of the picture |  |  |  |
| G3.m16 | You buy the boombox | 2 | `buy.boombox` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G3.m17 | You press play | 2 | `use.boombox.play` (The player presses play and the tape starts) | The player presses play and the tape starts |  |  |  |
| G3.m18 | You stop the tape | 2 | `use.boombox.stop` (The player presses stop or eject while the tape is playing) | The player presses stop or eject while the tape is playing |  |  |  |

## G4 Bad ideas

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G4.m01 | You buy a can of hairspray | 2 | `buy.hairspray` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G4.m02 | You spray Donnie | 2 | `use.hairspray.spray.donnie` (Hairspray lands on Donnie) | Hairspray lands on Donnie |  |  |  |
| G4.m03 | You spray Sal | 2 | `use.hairspray.spray.sal` (Hairspray lands on Sal) | Hairspray lands on Sal |  | the whole moment needs `sal=bald`: Sal is bald on top: the tonic has not grown his new hair tonight |  |
| G4.m04 | You spray it through the lighter's flame | 2 | `use.hairspray.fire` (The spray passes through the lighter's flame and makes the ball of fire) | The spray passes through the lighter's flame and makes the ball of fire |  |  |  |
| G4.m05 | The fire reaches Sal | 2 | `use.hairspray.fire.sal` (The ball of fire reaches Sal. Raised after use.hairspray.fire) | The ball of fire reaches Sal. Raised after use.hairspray.fire |  |  |  |
| G4.m06 | The fire reaches Vince | 2 | `use.hairspray.fire.vince` (The ball of fire reaches Vince. Raised after use.hairspray.fire) | The ball of fire reaches Vince. Raised after use.hairspray.fire |  |  |  |
| G4.m07 | The fire reaches Donnie | 2 | `use.hairspray.fire.donnie` (The ball of fire reaches Donnie. Raised after use.hairspray.fire) | The ball of fire reaches Donnie. Raised after use.hairspray.fire |  |  |  |
| G4.m08 | You strike the flare | 2 | `use.flare.strike` (The player strikes the flare and it lights) | The player strikes the flare and it lights |  |  |  |
| G4.m09 | You buy firecrackers or a bottle rocket | 2 | `buy.firecrackers` (Sal has slid the thing over, the first time tonight the player buys it); `buy.bottle_rocket` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G4.m10 | The string goes off | 2 | `use.firecrackers.string` (The lit string of firecrackers goes off) | The lit string of firecrackers goes off |  |  |  |
| G4.m11 | The bottle rocket goes off | 2 | `use.bottle_rocket.launch` (The lit bottle rocket takes off) | The lit bottle rocket takes off |  |  |  |
| G4.m12 | The bottle rocket is spent | 2 | `use.bottle_rocket.spent` (The bottle rocket has popped and come to rest) | The bottle rocket has popped and come to rest |  |  |  |
| G4.m13 | You buy the fire extinguisher | 2 | `buy.extinguisher` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G4.m14 | The fire extinguisher hits Sal | 2 | `use.extinguisher.blast.sal` (The extinguisher's blast reaches Sal) | The extinguisher's blast reaches Sal |  |  |  |
| G4.m15 | The fire extinguisher hits Vince | 2 | `use.extinguisher.blast.vince` (The extinguisher's blast reaches Vince) | The extinguisher's blast reaches Vince |  |  |  |
| G4.m16 | The fire extinguisher hits Donnie | 2 | `use.extinguisher.blast.donnie` (The extinguisher's blast reaches Donnie) | The extinguisher's blast reaches Donnie |  |  |  |

## G5 Hair

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G5.m01 | You buy the electric clippers | 2 | `buy.clippers` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  | the whole moment needs `sal=bald`: Sal is bald on top: the tonic has not grown his new hair tonight |  |
| G5.m02 | You cut Donnie's mullet | 2 | `use.clippers.mullet.donnie` (The clippers cut a strip of the hair on Donnie's head, wherever on it) | The clippers cut a strip of the hair on Donnie's head, wherever on it |  |  |  |
| G5.m03 | You cut Donnie's mustache | 2 | `use.clippers.mustache.donnie` (The clippers cut Donnie's mustache) | The clippers cut Donnie's mustache |  |  |  |
| G5.m04 | You cut Vince's hair | 2 | `use.clippers.hair.vince` (The clippers cut a strip of Vince's hair) | The clippers cut a strip of Vince's hair |  |  |  |
| G5.m05 | You cut the grey at the sides of Sal's head | 2 | `use.clippers.sides.sal` (The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair) | The clippers cut the grey at the sides of Sal's head, before the tonic has grown his new hair |  |  |  |
| G5.m06 | You run the clippers over Sal's bald head | 2 | `use.clippers.bald.sal` (The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair) | The running clippers pass over the bald top of Sal's head, before the tonic has grown his new hair |  |  |  |
| G5.m07 | You cut Sal's new hair | 2 | `use.clippers.newhair.sal` (The clippers cut a strip of the hair the tonic grew on Sal) | The clippers cut a strip of the hair the tonic grew on Sal |  |  |  |
| G5.m08 | You buy the hair tonic | 2 | `buy.tonic` (Sal has slid the thing over, the first time tonight the player buys it) | Sal has slid the thing over, the first time tonight the player buys it |  |  |  |
| G5.m09 | The tonic grows Donnie's hair back | 2 | `use.tonic.grow.donnie` (The tonic lands on Donnie's head while some of his hair or his mustache is cut, and it grows back) | The tonic lands on Donnie's head while some of his hair or his mustache is cut, and it grows back |  |  |  |
| G5.m10 | The tonic grows Vince's hair back | 2 | `use.tonic.grow.vince` (The tonic lands on Vince's head while some of his hair is cut, and it grows back) | The tonic lands on Vince's head while some of his hair is cut, and it grows back |  |  |  |
| G5.m11 | The tonic grows hair on Sal's head | 2 | `use.tonic.grow.sal` (The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it) | The tonic lands on Sal's head and hair grows: his full head of hair the first time tonight, and after that whatever the clippers have cut from it |  |  |  |
| G5.m12 | Sal's first shuffle with his new hair | 2 | `use.tonic.shuffle` (Sal starts to shuffle, for the first time since the tonic grew his hair) | Sal starts to shuffle, for the first time since the tonic grew his hair |  |  |  |
| G5.m13 | Tonic on Donnie's hair when none of it is cut | 2 | `use.tonic.nothing.donnie` (The tonic lands on Donnie's head while none of his hair or his mustache is cut) | The tonic lands on Donnie's head while none of his hair or his mustache is cut |  |  |  |
| G5.m14 | Tonic on Vince's hair when none of it is cut | 2 | `use.tonic.nothing.vince` (The tonic lands on Vince's head while none of his hair is cut) | The tonic lands on Vince's head while none of his hair is cut |  |  |  |

## H1 What you do to them

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1.m01 | You slap Sal | 2 | `hands.slap.sal` (The player's open hand slaps Sal's cheek) | The player's open hand slaps Sal's cheek |  |  |  |
| H1.m02 | You slap Vince | 2 | `hands.slap.vince` (The player's open hand slaps Vince's cheek) | The player's open hand slaps Vince's cheek |  |  |  |
| H1.m03 | You slap Donnie | 2 | `hands.slap.donnie` (The player's open hand slaps Donnie's cheek) | The player's open hand slaps Donnie's cheek |  |  |  |
| H1.m04 | You swing a fist at Sal | 2 | `hands.fist.sal` (The player swings a fast closed fist at Sal. It does not land) | The player swings a fast closed fist at Sal. It does not land |  |  |  |
| H1.m05 | You swing a fist at Vince | 2 | `hands.fist.vince` (The player swings a fast closed fist at Vince. It does not land) | The player swings a fast closed fist at Vince. It does not land |  |  |  |
| H1.m06 | You swing a fist at Donnie | 2 | `hands.fist.donnie` (The player swings a fast closed fist at Donnie. It does not land) | The player swings a fast closed fist at Donnie. It does not land |  |  |  |
| H1.m07 | You pat Sal | 2 | `hands.pat.sal` (The player pokes or pats Sal's shoulder, chest or arm) | The player pokes or pats Sal's shoulder, chest or arm |  |  |  |
| H1.m08 | You pat Vince | 2 | `hands.pat.vince` (The player pokes or pats Vince's shoulder, chest or arm) | The player pokes or pats Vince's shoulder, chest or arm |  |  |  |
| H1.m09 | You pat Donnie | 2 | `hands.pat.donnie` (The player pokes or pats Donnie's shoulder, chest or arm) | The player pokes or pats Donnie's shoulder, chest or arm |  |  |  |
| H1.m10 | A drink in Sal's face | 2 | `hands.drink.sal` (A drink the player poured or threw lands in Sal's face) | A drink the player poured or threw lands in Sal's face |  |  |  |
| H1.m11 | A drink in Vince's face | 2 | `hands.drink.vince` (A drink the player poured or threw lands in Vince's face) | A drink the player poured or threw lands in Vince's face |  |  |  |
| H1.m12 | A drink in Donnie's face | 2 | `hands.drink.donnie` (A drink the player poured or threw lands in Donnie's face) | A drink the player poured or threw lands in Donnie's face |  |  |  |
| H1.m13 | You mess up Donnie's hair | 2 | `hands.hair.donnie` (The player's hand messes up Donnie's hair) | The player's hand messes up Donnie's hair |  |  |  |
| H1.m14 | You mess up Vince's hair | 2 | `hands.hair.vince` (The player's hand messes up Vince's hair) | The player's hand messes up Vince's hair |  |  |  |
| H1.m15 | You touch Sal's new hair | 2 | `hands.hair.sal` (The player's hand touches the hair the tonic grew on Sal) | The player's hand touches the hair the tonic grew on Sal |  |  |  |
| H1.m16 | You grab Sal's cigar | 2 | `hands.grab.cigar.sal` (The player takes hold of Sal's cigar) | The player takes hold of Sal's cigar |  |  |  |
| H1.m17 | You grab Donnie's chain | 2 | `hands.grab.chain.donnie` (The player takes hold of Donnie's chain) | The player takes hold of Donnie's chain |  |  |  |

## H2 When a man has had enough

| Moment | When (the script) | Level | Set off by | Test | Starting rule | Conditions | Measure |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H2.m01 | Sal warns you | 2 | `temper.sal.2` (Sal ends on step 2 of his temper, and the act that took him there got no line of its own) | Sal ends on step 2 of his temper, and the act that took him there got no line of its own |  |  |  |
| H2.m02 | Sal fines you | 2 | `temper.sal.3` (Sal, at the last step, has taken his fine from the money in front of the player) | Sal, at the last step, has taken his fine from the money in front of the player |  | H2.02 is for time 1 tonight; H2.03 is for time 2 tonight |  |
| H2.m03 | Vince warns you | 2 | `temper.vince.2` (Vince ends on step 2 of his temper, and the act that took him there got no line of its own) | Vince ends on step 2 of his temper, and the act that took him there got no line of its own |  |  |  |
| H2.m04 | Vince takes it off you | 2 | `temper.vince.3` (Vince, at the last step, has taken a thing out of the player's hand) | Vince, at the last step, has taken a thing out of the player's hand |  |  |  |
| H2.m05 | Donnie warns you | 2 | `temper.donnie.2` (Donnie ends on step 2 of his temper, and the act that took him there got no line of its own) | Donnie ends on step 2 of his temper, and the act that took him there got no line of its own |  |  |  |
| H2.m06 | Donnie does it back to you | 2 | `temper.donnie.3` (Donnie, at the last step, has done it back to the player) | Donnie, at the last step, has done it back to the player |  | H2.07 is for time 1 tonight; H2.08 is for time 2 tonight |  |
