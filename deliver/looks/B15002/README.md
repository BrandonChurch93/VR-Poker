# VR Poker | B15002 | A night through the hand reader

MEASURED on clean L, commit `f61b14f98e931ae7ce7a3dabcb382cad50e67450`, tree `e38c737f6088b6706aa1483d73efe4b5dab0c2c3`. Seed 2 finished 13 hands, all the way from the first ante to losing the keys. This was scripted hand input, **not** a person, browser, render, desktop or headset run. It does not certify a build, the physical positions of cash, audio playback, other seeds, or all the night gates.

## How to read the proof

- `ticks.json`: every game event paired with the post-step world tick, every nonempty reader tick, the system list, counts, memory, balances, stop conditions and the no-input return. Events use the engine's own tick, one below the post-step tick used below. Spoken line IDs retained; dialogue words and line explanations omitted.
- `ledger.json`: hand 0 is the introduction. Each subsequent row includes the opening four balances, event counts, reader inputs at each accepted player decision, net payments, pot, payout shares, recomputed balances and engine closing balances.
- Method: Node 20.20.2, tsx, one process. Await `src/sound/testing/listread.ts:readTheList()` (772 items, 635/657 lines timed, 597 word-time sets retained), then `src/capture/worldtake.ts:startNight({seed:2,preset:"night.first",mode:"capture",autoplay:true,byHands:true,memory})` with fresh memory. No preset seek, input override, named script, new deck or balance edit. Advance `engine.step(1)` until game.over, keeping the stock gate's 432,000 ceiling and 7,200 quiet-tick limit. Longest quiet stretch 779 ticks. The hand planner in `src/hands/player-script.ts` sets the input; `src/core/systems.ts` omits madeUpPlayerByName in this mode. The game gets player:null in `src/game/system.ts`. The registered standIns list was empty. This is not the stock named-move capture.

## Money and decisions

MEASURED 1,056 happenings, 86,950 ticks, exactly 52 distinct rank/suit cards on each tick by the stock cardsFault check and deck presence. Each tick the four seats plus pot equaled configured starting money plus top-ups; no negative bank or pot. No spending. For each hand, debit accepted antes, moves and keys matches, credit returns and top-ups, check contributions against putInStacks and potDollars, credit shares at pot_pushed and check remainder and hand_ended.dollarsAfter. Zero discrepancies. One $200 top-up by Donnie on hand 8 at 56,226. No leftover pot on any hand. All amounts below in dollars.

| Hand | Events | Reader inputs | Pot | Winner | You | Sal | Vince | Donnie | Total |
|---:|---:|---:|---:|:---|---:|---:|---:|---:|---:|
| 1 | 85 | 8 | 70 | Sal | 180 | 250 | 190 | 180 | 800 |
| 2 | 89 | 3 | 250 | Vince | 170 | 210 | 340 | 80 | 800 |
| 3 | 86 | 9 | 140 | Donnie | 130 | 190 | 300 | 180 | 800 |
| 4 | 109 | 19 | 80 | Vince | 120 | 160 | 350 | 170 | 800 |
| 5 | 69 | 2 | 190 | Sal | 110 | 290 | 290 | 110 | 800 |
| 6 | 99 | 6 | 180 | You | 230 | 250 | 250 | 70 | 800 |
| 7 | 79 | 3 | 150 | Sal | 210 | 350 | 200 | 40 | 800 |
| 8 | 81 | 8 | 190 | Donnie | 150 | 290 | 190 | 370 | 1000 |
| 9 | 53 | 2 | 100 | Vince | 140 | 280 | 250 | 330 | 1000 |
| 10 | 83 | 10 | 220 | Sal | 70 | 430 | 240 | 260 | 1000 |
| 11 | 92 | 9 | 140 | Donnie | 10 | 420 | 230 | 340 | 1000 |
| 12 | 55 | 6 | 40 | Donnie | 0 | 410 | 220 | 370 | 1000 |
| 13 | 62 | 6 | 150 | Vince | 0 | 360 | 320 | 320 | 1000 |

First ante called 2,078 and paid by player 3,887. Of 91 inputs across 90 ticks, 55 matched accepted player actions on the same tick: 12 antes, 3 bets, 5 checks, 5 folds, 11 calls, 2 raises, 9 draws, 7 shows and 1 stake. Checked action type, stack amounts including slides back, and card counts. No move: presses. The rest were 28 thing inputs, 7 show_cards_to and one rejected knock. This checks correspondence, not physical contact or human intent.

Negatives retained: 21 nudges. Hand 3 knock at 17,888 refused facing a bet, then $10 call at 18,435. Hand 11 pushed five stacks at 72,873 but only two counted toward the raise; the game reports three slid back. Last $10 ante at 77,523, all in, not prematurely terminated. Keys offered at 81,477 and staked at 81,984, $50 match from each man, no betting. Vince's three of a kind took $150. Keys lost 86,227, night_ended at 86,950.

## Return and limits

MEASURED using the actual `src/capture/remember.ts` nightKeeper in live mode with a Map-backed store, explicitly bridging the completed capture world to that keeper. Capture itself does not persist. The stepped lobby predicate and startsAgain returned true; first keep true, second false. The keeper's next start restored exactly one prior night, bust true and all ten heard entries. The second start used the same preset and seed, that returned memory, mode live, byHands true, autoplay false, no player input. Sal's B12.22 started at 13, ante called at 138. At 3,738, after 3,600 additional ticks (60 simulated seconds), the three men had paid $30 total and two reminders had occurred. Zero reader moves, player still $200, pending You/ante, no deal. All 3,738 ticks balanced and had 52 unique cards. UNKNOWN: actual lobby clicks, browser storage and reopening, leave or keeping/winning keys, and whether the remaining live decisions wait correctly outside this sample.

## Run record

Dec 20, 2026 MT, fresh sparse checkout, main journal status 1083. Lead handled references separately. Preparation estimate/cap 4/8 min, npm ci --ignore-scripts --no-audit --no-fund 60/120 s (5.609 s, 18 GiB available). Two pregame launch failures: sparse sal.json missing (1.321 s), then ignored observer pruned by sparse refresh (0.204 s). Import-only preflight under 15 s. Third launch 5:25:18 PM, 17 GiB available, estimate/cap 180/360 s, 129.371 s exit 0. One actual night, no replay. Accounting and evidence checks 10/20 s each, both under a second, proof preparation 4/8 min. Ignored scratch only; no test, fixture, pin, script, config or product changes in the commit.
