PAPER.B7818.14 (men_builder, 11:46 AM MT, Dec 14): B7818 (4)(iii), src/talk: on what mayMove holds Donnie before the first ante, and whether the same holds a man at the 8 late moves. BY FILE on de06a74e and a SUM on my own print (seed 1987, rough, a test process: no browser, emulator or headset). No start. NOT TYPED. src/talk read, not touched. A read by file calls nothing MET.

## Misses first
- H4 FELL, on the better side: Donnie's A6.79 IS a call of the game's (level 1), so the same clause holds Vince there.
- I read the moments by an awk that kept the nearest level above each id, where FORECAST.B7818.13 said rg; the file and the ids are the forecast's. A miss in the tool, not the read.
- H1, H2, H3 STOOD.
- NOT READ by name: where a play of level 1 is put in the queue and when it leaves (src/talk/engine.ts 529, 807-816 seen by rg only); src/talk/system.ts beyond its lines 207-209; whether a level-1 line may be cut short; the lines' own words.
- Reads: about 155 lines of 240.

## The rule, BY FILE
- src/talk/engine.ts 1536-1546, mayMove(seat, isTurn):
  1537: on his own turn, a man who is speaking a line of level 3 or lower rank is nudged once (waitsFor, 1448-1454: "talk.turn_waits");
  1538: NO while the seat's own man is saying a line that is not under another;
  1539: the player is never held further;
  1541: NO while any play of level 1 is queued or any live voice is of level 1 ("The game's own calls are said before the game goes on");
  1544: NO on the hand's first turn while an exchange begun at the shuffle is not over (not the siren);
  else yes.
- src/talk/adapter.ts 228-233: the gate's ask steps the talk to this tick first, then asks with isTurn = (the turn is this seat's). So an ask writes (the nudge) as PAPER.B7818.3 said.
- src/game/system.ts 81-100 (read before): the talk is asked last, after his own body and the rows gate.

## Each line's level, script/moments.json
| line | moment's block, when | level |
| A1.01, A1.02, A1.06 (Sal) | Ante, "New hand" (50-52) | 1 |
| E2.01 (Sal) | Help the first time you need it, "Your first ante" (9968-9970) | 1 |
| B1.01 (Sal) | Sal calls your moves, "You knock" (3294-3296) | 1 |
| B1.06 (Sal) | Sal calls your moves, "You bet" (3338-3340) | 1 |
| B1.07 (Sal) | Sal calls your moves, "You call" (3382-3384) | 1 |
| B1.15 (Sal) | Sal calls your moves, "You fold" (3470-3472) | 1 |
| E2.05 (Sal) | Help the first time you need it, "The first bet after a draw" (10088-10090) | 1 |
| A4.03 (Sal) | Their turns, "Nudging Donnie" (420-422) | 1 |
| A6.79 (Donnie) | Their moves, "Fold" (1444-1446) | 1 |
All eleven are level 1, none optional.

## The answer
- BEFORE THE FIRST ANTE: Donnie is held by line 1541 alone: Sal's call of the ante is a level-1 line, and no man moves while one is queued or live. 13 of 13 first antes came the count after it ended (PAPER.B7818.3).
- AT THE 8 LATE MOVES: the same line 1541, 8 of 8. SUM on my print, each closed the count after the named line ended:
  Vince 5172 (219 counts): Sal's B1.06, the player's bet called.
  Vince 10516 (296): Sal's B1.15, the player's fold called.
  Vince 22867 (219): Donnie's A6.79, his own fold said.
  Vince 28532 (286): Sal's B1.01, the player's knock called.
  Vince 46042 (298): Sal's B1.07, the player's call called.
  Donnie 6908 (360): Sal's E2.05, the help at the first bet after a draw.
  Donnie 28854 (322) and 46470 (283): Sal's A4.03, "Nudging Donnie"; and before it Donnie's OWN line for 148 and 104 counts (line 1538).
- So 5 of Vince's 5 are the man who sits after the player (or after Donnie's fold) waiting for the call of the move before him to be said: the script's design, not a fault of the gate.
- Donnie's last two are a chain: he is talking on his turn (1538 holds him); the ask nudges (1537); Sal's nudge A4.03 is itself level 1 and holds him to its end (1541). A nudge for being slow adds its own length to the wait. BY FILE that is as written; whether it is wanted is the script's and the lead's, not mine.

## For the wait of over 210 counts (PAPER.B7813.17, C96)
- All 8 moves over 210 counts are held by words of the script at level 1 (and twice by the man's own line), none by his body (0 of 8) and none by the rows gate on the last count.
- The men's words are the script's and are never edited: nothing here is a mend of mine, on paper or otherwise. FOUND, NOT MENDED, as worded.
