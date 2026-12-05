# How late an answer to a thing of the shop starts, and a way to make it start sooner

For the lead to rule on (the ruling of Dec 4, 2026, 4:27 PM MT, point 5, and B359, point 6). Nothing outside
`src/shop` is changed by this note. Labels: MEASURED (run here and read), STATED (something says so), ESTIMATE
(worked out from measured numbers, not run), UNKNOWN.

## What happens now

MEASURED by `pipeline/look/bench/shop_tools/late.ts` (the 98 events of `script/shop_events.json` that have a moment,
each played by its gag in a night of its own; the table is in the newest `pipeline/look/bench/shop_pass*/late.md`):

- From the use to the first line of the event's own moment: median 3.52 s, longest 18.4 s; 29 of 98 within 2 s,
  56 within 5 s, 13 over 10 s.
- In 97 of the 98 nights a line of another moment was on the floor between the use and the answer. The answer
  started 0 to 0.3 s after the last of them ended, in every one of the 13 late nights. So the wait is the floor,
  not the answer's own pause.
- What held the floor in the 13 late nights (every line, with its times, is in `late.md`):
  - `use.hairspray.fire.sal`, `.vince`, `.donnie` (18.4 s): G1.01 (Sal, the house card), G4.01 and G4.02 (the
    words on buying the hairspray), A1.01 and A1.10 (Sal's calls of the hand, level 1), and G4.05, G4.06, G4.07
    (the three lines of `use.hairspray.fire`, raised by the same press).
  - `buy.short` (17.0 s): A1.10, A1.11 (level 1) and B12.04 to B12.08 (the keys, level 2).
  - `use.tonic.grow.donnie` (12.9 s): G5.10 (the tonic bought), A1.10, A1.11, and G5.03, G5.r01, G5.04 (an older
    use's exchange, the mullet).
  - `use.clippers.newhair.sal` (12.5 s): G5.02, A1.10, and G5.13, G5.r02, G5.14 (the hair that grew).
  - `use.bottle_rocket.spent` (11.3 s): G4.15 (the rocket bought), A1.01, and G4.18, G4.19 (the rocket's run).
  - `use.clippers.mullet.donnie`, `.mustache.donnie`, `.hair.vince`, `.sides.sal`, `.bald.sal` (10.4 s each):
    G1.01, G5.01 and G5.02 (the words on buying the clippers), A1.01.
  - `use.boombox.stop` (10.2 s): G3.18, A1.10, and G3.19, G3.20, G3.21 (the tape started).

Why, read in `src/talk/engine.ts` (`tryStart`, line 805; `dueOf`, line 741): every event of the shop is a moment
of level 2. The waiting moments are taken by level, then those marked `ahead`, then the oldest first. So every
line of every older level 2 moment is said before the answer's first line, and a line of level 1 goes before
both.

One thing differs from `kit/11-TALK.md` as written (section 4, Interruption, last point): a line that "cuts in"
as a moment's first entry, "where a line of its own level or a higher one is being said, starts as that line
ends". MEASURED: `use.clippers.mullet.donnie` lands "cuts in"; the line being said at the use (G5.01) ended 4.65 s
after it, and the answer started at 10.42 s, after one more line of the older exchange (G5.02). 30 of the 98
first lines land "cuts in".

## The way proposed

1. An answer to a use goes ahead. The trigger rows of the events `use.*` and `hands.*` (`shopRows` in
   `src/talk/triggers.ts`) fire with `ahead: true`. The engine already has it ("goes ahead of the other waiting
   moments of its level"), so `src/talk/engine.ts` needs no new rule. Two answers that both go ahead keep the
   order they were raised in, so the general exchange of a use still comes before the man's own.
2. What may give way: only a line that has not started. The lines not yet said of an older level 2 moment of
   the shop wait until the answer is over. Two ways to treat them; the lead chooses:
   - (a) they are said afterwards, as now but later; or
   - (b) the rest of a `buy.*` exchange that an answer went ahead of is dropped for that night, by the rule
     kit/11 already has for an exchange that is cut ("dropped for the night"). This is the one proposed: Sal's
     reply about the hairspray, said after the flamethrower's exchange, answers a line that was said long before.
3. What is kept, unchanged: a line of level 1 is never cut and goes first; a line of level 2 that is being said
   is never stopped, so an answer starts at the end of the line being said at the earliest; one voice at a
   time; `talk.lockoutSeconds` (150 s) and `talk.betweenCausesSeconds` (1.5 s) as they are; every `lands` as
   written in the script.

ESTIMATE of the result, from the measured takes (the answer starts when the line being said at the use ends,
after any level 1 line that starts then, and not before its own `lands`): median 2.0 s, longest 3.8 s; 70 of
98 within 2 s, 76 within 3 s, 98 within 5 s. What is left over 2 s is the end of the line being said at the
use (G1.01 is 6.1 s long) and the game's level 1 calls. It is not run: it needs the change in `src/talk`.

In the gags the use is pressed at once after the serve, with no hand taking the thing up. In play by hands
the thing has to be taken up first, so the house card's line and the first words on the buy will more often
be over. How much sooner: UNKNOWN until a thing can be taken in the hand.

## The lines of parts G and H this would cut, shorten or re-time

- Cut: none. Shortened: none. No `lands` is changed.
- Said later, or under (b) not said on a night when a use comes before them: the second lines of the five
  `buy.*` exchanges that have two lines: G2.05 (Sal, the beer), G2.08 (Sal, the peanuts), G3.18 (Sal, the
  boombox), G4.02 (Sal, the hairspray), G5.02 (Donnie, the clippers). Each is still said on a night when the
  thing is not used before it, so each still needs its voice, once.
- Under (a) or (b) the later lines of an older use's exchange (for example G5.03, G5.r01, G5.04 when the tonic is
  poured during the mullet's exchange) are said after the newer answer. None is changed.

## What it touches outside the shop

`src/talk/triggers.ts` (the `ahead` mark on the rows of `use.*` and `hands.*`), and for (b) `src/talk/engine.ts`
(drop the rest of a passed `buy.*` exchange), with a test in the talk's files. Not done; the lead rules first.

## Ruled: B369 (the lead, Dec 4, 2026, about 6:14 PM MT)

- Step 1 is accepted: the rows of `use.*` and `hands.*` fire with `ahead: true`.
- Of the two ways, (b): the unsaid rest of a `buy.*` exchange that an answer went ahead of is dropped for that
  night. A remark overtaken by what the player did is not said afterwards.
- Kept: a line of level 1 is never cut and goes first; a line of level 2 that is being said is never stopped; one
  voice at a time; `talk.lockoutSeconds` 150; `talk.betweenCausesSeconds` 1.5; every `lands`.
- No spoken line is stopped for an answer. What answers a use at once is the man's body and face, not words.
- The change is in a commit of its own on `agent/shop-unit`, with its tests in `tests/talk.ahead.test.ts`. The
  measured numbers after it replace the estimate above once `late.ts` has been run from that commit; until then
  the estimate stands as an ESTIMATE.

## What a man's scene reads to start his body's answer to a use

Owed by the men's scenes, not by the shop (the lead, B369, point 4). What is there to read, MEASURED in the code
on Dec 4, 2026:

- The systems step in the order inputs, hands, things, moves, game, men, room, shop, talk, sound, ui
  (`SYSTEM_ORDER`, `src/core/world.ts`). The men step before the shop. So what the shop writes on tick N a man's
  scene reads on tick N + 1, one tick (1/60 s) after the use.
- No field of the world names the event of a use on the tick it happens. The shop tells each event of
  `script/shop_events.json` to the night's talk directly (`src/shop/system.ts`, `dispatchNewEvents`), and not
  through the game, so it is not among `world.game.happenings` (kind `thing_done`, `name`, `man`), which is where
  a man's scene reads what the player did (`src/scenes/sal/puppet/system.ts:288`; `respond.ts:102` answers a
  `thing_done` with a look at the player). The words reach the man only as the line in `world.talk`, with its
  `act`, on the tick the line starts: that is the late one.
- What `world.shop` does say on the tick of a use, each readable by a man's scene on the tick after: `blast.since`
  (the extinguisher's handle squeezed), `flashTick` (the camera), `bangTick` (a cracker or the rocket),
  `flare.since` (the flare struck), `lighterLit`, `marks.<man>.frostUntil`, `.sootUntil`, `.wetUntil` (the tick it
  lasts until; set on the tick the man is hit), `hair.*` (the clippers and the tonic), `temper.<man>`,
  `vinceDodging`, `boomboxPlaying`. These cover the uses that leave a mark, a light or a sound. They do not say
  that a ball, a dart, a peanut, a coin, a card or a hand reached a man: for those nothing is in the world.
- What is missing, for the lead to rule (nothing is changed for it): one list, for one tick, of the events the
  shop raised, each with its name of `script/shop_events.json` and its man. Two ways. (1) The shop gives each
  event to the game as the player's `thing` (`src/game/game.ts`, `playerDoes`), so it is in
  `world.game.happenings` as `thing_done` on tick N + 1, the men's scenes read it there as they read every other
  happening, and the talk hears it through its own adapter on that tick, one tick later than today. (2) A field
  `world.shop.did: { event, man }[]`, emptied every tick in the pattern of `gone` and `made`, read by a man's
  scene on tick N + 1. Either is an edit outside the shop's folders (`src/game` or `src/core/world.ts` and
  `src/core/CONTRACT.md`).
- RULED (the lead, B381, point 3): way (1), no new field. Not done yet; it is the commit after the talk's.
- The talk's change (B369), not yet committed (Dec 4, 2026, 02:02 sandbox UTC): written with its test file
  (14 tests, 8 breaks on purpose, each failing its tests: MEASURED). A run of the talk's and the shop's test
  files with it had 2 failed of 465 (MEASURED): `tests/talk-moments.test.ts` (the moment `D3.m05` came up only by
  chance in one of the twenty-four paper nights, seed 19, once; those nights hold events of the shop and are now
  said in another order; set off on purpose in a night with no event of the shop it is still said, for Sal and
  for Donnie: MEASURED) and `tests/shop.wiring.test.ts` (after eighteen uses two ticks apart no line of part G
  started in 600 ticks; the four lines that started were of C9, H1, A9, A7; the cause is being read). Neither test
  is changed in a pushed commit yet.

## What a man's scene reads to answer a use with his body and face (B369, point 4; B381, point 3)

In the commit `5c8bb3ab37926051700767ecdf2d5d216e82eaad`. MEASURED on it by `tests/shop.through-game.test.ts`
(99 tests): each of the 98 events with a moment, played by its gag, is one `thing_done` in
`world.game.happenings` on the tick after the shop's step took it up, is in the night's transcript, and is told
to the talk exactly once; a line of its moment starts. Broken on purpose once (the shop's own telling left on
beside the game's): 98 of 99 failed. The talk's and the shop's test files on it: 44 files, 564 tests, 0 failed.

- The field: `world.game.happenings`, a happening `{ kind: "thing_done", name, man, tick, hand }`. `name` is the
  event's name in `script/shop_events.json` (`use.lighter.flame.sal`, `hands.slap.vince`, `buy.flare`), `man` the
  man it was done to, or null.
- The tick: an event the shop raises on tick N (the tick of the press, or of the use read by the shop's step) is
  in `world.game.happenings` on tick N + 1. The men's scenes step after the game (`SYSTEM_ORDER`: inputs, hands,
  things, moves, game, men, room, shop, talk, sound, ui), so a man's scene reads it in its own step of tick N + 1,
  16.7 ms after the use at 60 ticks a second. The talk hears it on the same tick through the night's hook.
- The way: the shop's system `gives` (slot "game", listed before the game, so after the move reader and the made-up player) puts `{ do: "thing", name, man }` on
  `world.hands.moves`; the game takes that list in its step and says `thing_done`. The shop calls no code of the
  game and tells the talk nothing itself. Nothing new is in `world.shop`.
- STATED by the code of `src/scenes/sal/puppet/respond.ts` (line 102, not run here for this): Sal's scene answers
  a `thing_done` whose man is Sal or nobody with a look at the player. Whether Vince's and Donnie's scenes read
  it is UNKNOWN to this builder.

## MEASURED after the talk's change (B369), beside the estimate

From the clean commit `f4a8ab126860b8490facfa8cf3b28b272de6686c` (0 changed files), by
`pipeline/look/bench/shop_tools/late.ts`; the table of all 98 is `pipeline/look/bench/shop_pass36/late.md`.
"To the answer" is from the use to the first line of the event's OWN moment.

| | before (`25ece6b6`, MEASURED) | ESTIMATE | after (`f4a8ab12`, MEASURED) |
|---|---|---|---|
| median | 3.52 s | 2.0 s | 2.00 s |
| longest | 18.4 s | 3.8 s | 17.02 s |
| within 2 s | 29 of 98 | 70 | 62 |
| within 5 s | 56 | 98 | 91 |
| over 10 s | 13 | 0 | 4 |

By the kind of event (MEASURED after): `hands.*` 32 events, median 0.70 s, longest 3.35 s, 28 within 2 s, 32 within
5 s. `use.*` 40 events, median 2.00 s, longest 15.20 s, 29 within 2 s, 35 within 5 s. `buy.*` 20 events, median
3.52 s, longest 17.02 s, 1 within 2 s, 19 within 5 s. `temper.*` 6 events, median 2.00 s, longest 7.27 s, 4 within
2 s, 5 within 5 s. The 72 `use.*` and `hands.*` together: median 2.00 s, longest 15.20 s, 57 within 2 s, 67 within
5 s, 3 over 10 s.

Where the estimate was wrong: it took every one of the 98 to go ahead, and it took the answer to start when the
line being said ends. The 26 events `buy.*` and `temper.*` do not go ahead (the ruling names `use.*` and
`hands.*`), and two answers that both go ahead keep their order, so a man's own answer waits for the whole
exchange of the use that was raised before it.

What stays over 2 s: 36 of 98 (11 `use.*`, 4 `hands.*`, 19 `buy.*`, 2 `temper.*`), by cause. A row can have more
than one cause; every line with its times is in `late.md`.

- The line being said at the use had not ended (34 of the 36). Alone, it is the whole wait in 21: the 18 buys of a
  thing and `buy.again` (G1.01 or G2.01, Sal's line on the card, ends 3.52 s and 3.75 s after the buy), and
  `use.quarters.hit.donnie` (G3.11, the line on buying the roll, 2.58 s).
- A line of level 1 started in front of the answer (14 of the 36): Sal's calls A1.01, A1.10, A1.11, 1.2 to 2.6 s
  each. With the line being said it is the whole wait in 9: `use.tonic.grow.donnie` (5.30 s), `temper.sal.3`
  (2.87 s), `hands.slap.sal`, `hands.slap.vince`, `hands.head.sal` (2.50 s each), `use.extinguisher.blast.sal`,
  `.vince` and `use.clippers.hair.vince` (2.48 s each).
- An older answer that also goes ahead was said first, whole (8 of the 36):
  - `use.hairspray.fire.sal`, `.vince`, `.donnie` (15.20 s each): the same press raises `use.hairspray.fire`
    first, and its three lines G4.05, G4.06, G4.07 are said from 0.98 s to 12.70 s after the use, with A1.01 and
    A1.10 (level 1) between and after. The first word after the use is G4.05 at 0.98 s; the man's own line is
    the one at 15.20 s.
  - `use.bottle_rocket.spent` (8.02 s): G4.18 and G4.19, the two lines on the rocket's run, and A1.01.
  - `temper.vince.3` (7.27 s): G3.15 (the camera's answer), A1.10, and H2.04 (the temper's step before it).
  - `hands.hair.sal` (3.35 s) and `use.clippers.newhair.sal` (2.33 s): G5.14, the last line on the hair that grew.
  - `use.boombox.stop` (2.07 s): G3.21, the last line on the tape starting, then the answer's own 0.3 s.
- An older moment of level 2 that does not go ahead was said first (2 of the 36): `buy.short` (17.02 s; B12.04 to
  B12.08, the keys, five lines, with A1.10 and A1.11), and `temper.vince.3` (H2.04, above).
- No row over 2 s waits on the rest of an exchange on a buy: MEASURED, no line of a second entry of G2.m04,
  G2.m06, G3.m16, G4.m01 or G5.m01 is on the floor in front of any answer in the table.

Not ruled, and not changed by this builder: whether `buy.short` and the `temper.*` events go ahead, and whether a
man's own answer may start before the rest of the general exchange of the same use.

## MEASURED after the shop's events went through the game (B381, point 3; B407): what moved

From the clean commit `7511cb53a53ba9d6ba34844601a983fc3bf4c8f3` (0 changed files), by the same tool; the table of
all 98 is `pipeline/look/bench/shop_pass37/late.md`. Beside `f4a8ab12` (`shop_pass36`), row by row:

| | `f4a8ab12` | `7511cb53` |
|---|---|---|
| answered | 98 of 98 | 98 of 98 |
| median | 2.00 s | 2.00 s |
| longest | 17.02 s | 17.02 s |
| within 2 s | 62 | 58 |
| within 5 s | 91 | 91 |
| over 10 s | 4 | 4 |

- The tick the shop raises each event on: the same in all 98.
- 86 answers start on the same tick as before.
- 9 start one tick later (0.02 s, or 0.01 s as rounded): `use.tonic.grow.vince`, `hands.pat.vince`,
  `hands.hair.vince`, `hands.cards.sal`, `hands.cards.vince`, `hands.cards.donnie`, `temper.sal.2`,
  `temper.vince.2`, `temper.sal.3`. The talk hears the event one tick after the press. `temper.vince.2` goes
  from 2.00 s to 2.02 s and so leaves the count "within 2 s".
- 3 start 90 ticks (1.50 s) later, 2.00 s to 3.50 s: `hands.drink.sal`, `hands.drink.vince`,
  `hands.peanut.vince`. In each, G1.01 (Sal's line on the card, level 2) is being said until tick 470; before, the
  answer started on tick 470; now Sal's call A1.01 (level 1) starts on tick 470 and is said to tick 542, and the
  answer starts at tick 560. The cause, traced tick by tick on both commits (MEASURED, B421, point 2):

  | event | line | tick of the event | tick the talk sets the moment off | first sound, `f4a8ab12` | first sound, `7511cb53` |
  |---|---|---|---|---|---|
  | `hands.drink.sal` | H1.10 (H1.m10) | 350 | 350 before, 351 after | 470 | 560 |
  | `hands.drink.vince` | H1.11 (H1.m11) | 350 | 350 before, 351 after | 470 | 560 |
  | `hands.peanut.vince` | C6.07 (C6.m03) | 350 | 350 before, 351 after | 470 | 560 |

  Each of the three first lines lands "long pause": it is due 2.0 s (120 ticks) after the tick the talk sets its
  moment off (`src/talk/engine.ts`, `p.raised + item.gap`). Set off on tick 350 it was due on tick 470, the very
  tick G1.01 ends, and started there. Set off on tick 351 it is due on tick 471; on tick 470 the floor is free
  and Sal is saying nothing, so the game lets Sal start the hand (`hand_started`, `ante_called`), his call A1.01
  (level 1) takes the floor from tick 470 to 542, and the answer, of another cause, starts
  `talk.betweenCausesSeconds` (1.5 s, 90 ticks) after the call's start: tick 560. Before, the hand started at
  tick 902, after the answer and the words on the glass. It is the one tick, not the giver's place among the
  systems of its slot: `5c8bb3ab` had the same tick.
- No answer's first line changed, and no answer starts earlier.

## The order of what is said, as the engine keeps it (B394, points 2 and 3; B407, point 3)

Kept by `src/talk/engine.ts` and `src/talk/triggers.ts`, with a test for each in `tests/talk.cutsin.test.ts` and
`tests/talk.ahead.test.ts`. A line of level 1 goes first and is never cut; no line of level 1 or 2 that is being
said is ever stopped; one voice at a time; `talk.betweenCausesSeconds` holds between two causes. Within level 2
the next line to start is, in this order: (1) the first line of a moment whose first entry lands "cuts in" and
has not started, so it starts as the line being said ends, before the next entry of the exchange being said and
before every other waiting moment of level 2, whether that one goes ahead or not; two such keep the order they
were set off in; (2) an answer that goes ahead (`use.*`, `hands.*`, `buy.short`, `temper.*`); (3) the rest. Within (2) and
within (3) the order is the order set off, but an exchange whose first line cut in and has been said is finished
before another of its place starts; of two such, the one that started a line last. When the first line of a moment that cut in starts, what is unsaid of the
level 2 exchange whose line was said last is dropped for the night ("not finished and not started again that
night", kit/11) in every case but two, in which it is said afterwards: a story, which pauses and resumes by
rule 9; and the exchange on a use that a man's own answer to that same use cut into (Donnie's G4.m07 into
G4.m04: G4.05, G4.10, G4.11, G4.06, G4.07). Sal's and Vince's own answers to the hairspray's fire (G4.m05,
G4.m06) do not land "cuts in": they wait for G4.m04 to end, late by the writing. The words on a buy
(`buy.<thing>`): once started, what is unsaid of them is dropped for the night by any answer to a `use.*` or
`hands.*`; not yet started, they are dropped unsaid for the night only by an answer to a `use.*` of the same
thing, and are said whole after any other answer. `buy.again`, `buy.short` and `buy.card` name no thing and are
never dropped so. `buy.short` goes ahead, drops nothing and stops nothing. A `temper.*` goes ahead and is said
after the answer to the event that raised it. Level 1 and level 3 are as they were: the cut-in place is level 2
only. Lines of level 3 and 4 are stopped as before.

One more case, kept by `usedFirst` in `tryStart`: where an answer to a use of the very thing bought is waiting,
the unstarted words on that buy that land "cuts in" do not take the cut-in place in front of it; the answer to
the use goes first and, by the rule above, those words are then dropped unsaid for the night (the boombox:
`use.boombox.stop` before `buy.boombox`).

What moved Sal's G3.13 (the words on the camera) from tick 650 to 772 in the night of `temper.vince.3`: MEASURED
by a list of every line of that night on `7511cb53` and on this commit. `temper.vince.2` is raised at tick 561
with the second slap. Before, its line H2.04 ("Last time.") waited behind G3.13, G3.15 and A1.10 and started at
1148; now a `temper.*` goes ahead, so H2.04 is said at 682 to 754 and G3.13 starts at 772, after it. Nothing
else in that night moved it.

The wait before a moment's first line ("a beat" 0.75 s, "long pause" 2.0 s, "right away") counts from the tick
the thing happened on, not from the tick the talk hears of it (B421, point 2; B429, point 2). The shop gives the
game a use one tick after it happened; the tick of the use travels with it (`happenedTick` on what the shop hands
the game, on the game's `thing_done`, on the talk's happening) and nothing takes one off anywhere. A happening
that carries no tick counts from the tick it is told on; a tick still to come is not believed. `Said.setOffTick`
names the tick the thing happened on. Held by `tests/talk.cutsin.test.ts` (its last four tests) and
`tests/shop.usetick.test.ts`.

## MEASURED after the second talk commit and after the mend, each alone (B429, point 2b)

`late.ts` from each clean commit, seed 1987, the 98 events of the shop that name a moment, each in its gag's
night. Seconds are from the tick the thing happened (what the player did) to the start of the first line of
the answer.

| | events through the game `7511cb53` | second talk commit `a4445e85` | the mend `4e648464` |
|---|---|---|---|
| answered | 98 of 98 | 98 of 98 | 98 of 98 |
| within 2 s | 58 | 61 | 65 |
| within 5 s | 91 | 92 | 92 |
| over 10 s | 4 | 2 | 2 |
| median | 2.00 s | 2.00 s | 2.00 s |
| longest | 17.02 s | 15.20 s | 15.20 s |
| `buy.*` within 2 s (of 20) | 1 | 2 | 2 |
| `use.*` within 2 s (of 40) | 29 | 31 | 31 |
| `hands.*` within 2 s (of 32) | 25 | 25 | 28 |
| `temper.*` within 2 s (of 6) | 3 | 3 | 4 |

The first column is read from `pipeline/look/bench/shop_pass37/late.json`, the other two from
`pipeline/look/bench/shop_pass38/`.

The four that came inside 2 s with the mend, by name: `hands.drink.sal` (H1.m10), `hands.drink.vince` (H1.m11)
and `hands.peanut.vince` (C6.m03), each 3.50 s before and 2.00 s now; `temper.vince.2` (H2.m03), 2.02 s before
and 2.00 s now. The three `hands.*` land "long pause" and were done at tick 350 while Sal's G1.01 was being
said (it ends at tick 470). Counted from tick 351 the answer was ready at 471, one tick after G1.01 ended, so
Sal's call A1.01 (level 1) took the floor from 470 to 542 and the answer started at 560. Counted from 350 it is
ready at 470 and starts as G1.01 ends; A1.01 is said after it. Nine more answers start 0.02 s sooner and one
0.01 s sooner, none across 2 s or 5 s; 85 did not move.

Still over 5 s after the mend, each with what held the floor (every line with its ticks is in `late.md`):

- `use.hairspray.fire.sal` (G4.m05) and `use.hairspray.fire.vince` (G4.m06), 15.20 s each: the two over 10 s.
  Their first entries land "long pause", not "cuts in", so they wait for the exchange on the fire itself
  (G4.m04) to end: Sal's G1.01 until 0.98 s, Donnie's G4.05 0.98 to 4.98 s, Sal's call A1.01 (level 1) 4.98 to
  6.18 s, Sal's G4.06 6.48 to 10.75 s, Vince's G4.07 11.50 to 12.70 s, Sal's call A1.10 (level 1) 13.00 to
  15.20 s. Late by the writing (`script/moments.json`), not by the engine.
- `use.bottle_rocket.spent` (G4.m12), 8.02 s: lands "a beat"; behind the exchange on the rocket's flight
  (G4.m11: G4.18 until 1.92 s, G4.19 3.42 to 8.02 s) and Sal's call A1.01 between them.
- `temper.vince.3` (H2.m04), 7.68 s: said after the answer to the event that raised it (rule (2b)): G3.13 until
  4.10 s, Sal's call A1.10 to 6.30 s, Vince's G3.15 to 7.68 s.
- `use.hairspray.fire.donnie` (G4.m07), 6.48 s: cuts in; Donnie's own G4.05 until 4.98 s, then Sal's call A1.01
  (level 1) to 6.18 s, then 0.3 s.
- `use.tonic.grow.donnie` (G5.m09), 5.30 s: cuts in; Sal's G5.10 until 3.10 s, then Sal's call A1.10 (level 1)
  to 5.30 s.

## How often the words on a buy are dropped unsaid (B429, point 4): MEASURED

Which nights "the ten played nights" are is UNKNOWN to the shop's builder (no ten nights are named so in the
repo). Counted instead, on `4e648464`: (a) the 98 gag nights of `late.ts`, in which a thing is used as soon as
the shop lets it be; (b) the twelve paper nights of the rules test (`playRulesNights`, seeds 1 to 12, twenty
hands each), where buys and uses come at random.

(b) Twelve paper nights: 48 `buy.<thing>` told; the engine's note "the thing was used before the words on buying
it were said" 0 times.

(a) 98 gag nights, the first buy of each thing in each night (69 in all): the words were said whole 30 times,
not said at all 37 times (in each of those an answer to a use of the same thing was said), cut after their first
line 2 times. By thing, not said / chances, with the lines:

| thing | lines | not said | chances |
|---|---|---|---|
| hairspray | G4.01, G4.02 | 6 | 7 |
| clippers | G5.01 | 6 | 9 |
| clippers | G5.02 | 8 (6 unsaid with G5.01, 2 cut after it) | 9 |
| darts | G3.01 | 4 | 5 |
| ball | G3.07 | 3 | 4 |
| extinguisher | G4.21 | 3 | 4 |
| bottle rocket | G4.15 | 2 | 3 |
| camera | G3.13 | 3 | 5 |
| tonic | G5.10 | 5 | 9 |
| firecrackers | G4.15 | 1 | 2 |
| boombox | G3.17, G3.18 | 2 | 4 |
| lighter | G2.01 | 2 | 4 |
| whiskey bottle, glass, beer, dice, peanuts, quarters | | 0 | 2, 2, 2, 1, 4, 2 |

Dropped in more than half of their chances in these nights: G4.01 and G4.02 (hairspray), G5.01 and G5.02
(clippers), G3.01 (darts), G3.07 (ball), G4.21 (extinguisher), G3.13 (camera), G5.10 (tonic), and G4.15 (3 of
its 5 chances over the bottle rocket and the firecrackers). The cause in every case is the gag: it uses the
thing within the words' own wait or while a line is still being said. How this count was made: a buy's words
count as not said when no line of its moment started after the buy; that a use was answered was read from the
lines said, not from the engine's notes (the notes are not kept by a night played through the world).

## The 13 moments outside the shop whose first line cuts in: which of the two each does (B407): MEASURED

`pipeline/look/bench/shop_tools/cutsin.ts` from the clean commit `4e648464` (seed 1987, silent line lengths).
The event is set off four ticks into a line being said: of a level 2 exchange (C2.m02's C2.03; for C2.m02
itself C8.m01's C8.01) and of a story (D2.m02's D2.29). "Dropped": what was not yet said of the exchange is
dropped for the night. "Said afterwards": it is said on after the moment that cut in.

| moment | level | event | into an exchange | first line after the line being said ended | into a story | first line after the line being said ended |
|---|---|---|---|---|---|---|
| A4.m02 | 1 | `talk.turn_waits` | not the cut-in place (level 1) | | not the cut-in place | |
| B5.m01 | 2 | `move` | said afterwards (C2.04, C2.05) | 2.47 s | said afterwards | 2.47 s |
| B9.m01 | 2 | `money.take.pot` | dropped | 0 s | said afterwards | 0 s |
| B10.m01 | 2 | `move.out_of_turn` | dropped | 0 s | said afterwards | 0 s |
| B12.m03 | 2 | `keys.won` | dropped | 0 s | said afterwards | 0 s |
| B13.m01 | 2 | `player.shows` | dropped | 0 s | said afterwards | 0 s |
| C1.m03 | 2 | `drink.bottle` | dropped | 0 s | said afterwards | 0 s |
| C2.m02 | 2 | `pour.overfill` | dropped (C8.m01) | 0 s | said afterwards | 0 s |
| C5.m02 | 2 | `glass.over` | dropped | 0 s | said afterwards | 0 s |
| C5.m04 | 2 | `glass.over` | dropped | 0 s | said afterwards | 0 s |
| C6.m05 | 2 | `peanut.in_glass` | dropped | 0 s | said afterwards | 0 s |
| C8.m01 | 2 | `lamp.out` | dropped | 0 s | said afterwards | 0 s |
| E5.m02 | 3 | `lamp.reach` | not the cut-in place (level 3); its line was not said | | not the cut-in place; its line was not said | |

Three rows are not one of the two:

- B5.m01 into an exchange: the rest of the exchange is said afterwards, and this is neither a story nor case
  (2c). The same `move` sets off Sal's call B1.06 (B1.m02, level 1), which is said first, as the line being said
  ends; B5.01 starts as B1.06 ends, 2.47 s after the exchange's line. The engine drops "the exchange of its level
  whose line was said last", and the line said last was then of level 1, so nothing is dropped. This DIFFERS from
  B407's "else dropped" and is not changed: it waits for a ruling.
- A4.m02 (level 1): as before the rulings. Set off into a level 3 line of Sal's (D1.56), it stopped that line
  1.38 s after the event and D1.m08 was dropped for the night ("cut by a line of level 1 or 2").
- E5.m02 (level 3): as before the rulings. In a quiet room its line E5.04 started 0.63 s after the event; set
  off into the exchange and into the story it waited, went stale and was dropped (rule 1), and no line of it was
  said.

## A first line that lands "cuts in", outside the shop's moments (B369, point 5): MEASURED, nothing changed

The same is seen outside the shop. One example, with the talk's bench (`createBench`, seed 3, a second night,
silent line lengths), run on `f4a8ab12`:

- 0.00 s: `pour.overfill` sets off C2.m02 (level 2, three lines). Sal's C2.03 is said from 0.00 s to 2.80 s.
- 0.50 s: `drink.bottle` sets off C1.m03 (level 2); its first line, C1.07, lands "cuts in".
- kit/11, section 4: it "starts as that line ends", which is 2.80 s.
- MEASURED: C2.04 is said from 3.55 s to 4.75 s and C2.05 from 4.95 s to 7.28 s, and C1.07 starts at 7.28 s:
  two whole lines and 4.48 s later than the end of the line that was being said.
- Three more pairs gave the same order (the newer moment's first line after every line of the older one):
  `lamp.out` then `drink.bottle` (C1.07 at 7.67 s; the line being said ended at 2.07 s), `pour.overfill` then
  `move.out_of_turn` (B10.01 at 7.28 s; 2.80 s), `cards.floor` then `glass.over` on Donnie (C5.06 at 9.33 s;
  the line being said ended at 2.22 s).
- Of the 279 moments, 43 have a first line that lands "cuts in": 30 are the shop's, 13 are not (A4.m02; B5.m01,
  B9.m01, B10.m01, B12.m03, B13.m01, C1.m03, C2.m02, C5.m02, C5.m04, C6.m05, C8.m01; E5.m02).

## For the sound's owner: the shop's lines by id (B445, point 2)

MEASURED on Dec 5 (sandbox UTC) from `script/shop_events.json`, `script/moments.json`, `script/lines.json` and `public/audio/manifest.json`. No file under `script/` differs between `origin/main` and this branch, and nothing in this proposal or in the commits of the lateness work changed one: no line is cut, shortened, reworded or given another `lands`. So every id below stays as written; none changes and none goes. The letter after an id is the speaker (S Sal, V Vince, D Donnie).

The shop's 95 moments hold 126 entries: 124 lines and 2 cues. 4 lines have a voice file; 120 have none.

| block | entries | ids | has a voice file |
|---|---|---|---|
| B8 | 3 | B8.01 V, B8.03 V, B8.06 D | none |
| B9 | 3 | B9.07 V, B9.09 S, B9.11 D | none |
| C6 | 6 | C6.03 S, C6.04 D, C6.07 V, C6.09 V, C6.10 V, C6.11 D | none |
| C9 | 2 | C9.03 S, C9.04 V | none |
| C10 | 5 | C10.01 S, C10.05 V, C10.06 D, C10.06a V, C10.07 S | none |
| C14 | 5 | C14.01 S, C14.02 D, C14.03 V, C14.04 S, C14.07 V | C14.01, C14.02, C14.03, C14.04 |
| G1 | 3 | G1.01 S, G1.02 S, G1.03 S | none |
| G2 | 8 | G2.01 S, G2.02 S, G2.03 S, G2.04 D, G2.05 S, G2.06 S, G2.07 D, G2.08 S | none |
| G3 | 23 | G3.01 S, G3.02 V, G3.03 D, G3.04 S, G3.05 V, G3.06 D, G3.07 D, G3.08 D, G3.09 S, G3.10 V, G3.11 S, G3.12 D, G3.13 S, G3.14 S, G3.15 V, G3.16 D, G3.17 D, G3.18 S, G3.19 D, G3.20 S, G3.21 V, G3.22 D, G3.23 V | none |
| G4 | 24 | G4.01 D, G4.02 S, G4.03 D, G4.04 S, G4.05 D, G4.06 S, G4.07 V, G4.08 S, G4.09 V, G4.10 D, G4.11 V, G4.12 S, G4.13 D, G4.14 V, G4.15 S, G4.16 D, G4.17 V, G4.18 D, G4.19 S, G4.20 V, G4.21 S, G4.22 S, G4.23 V, G4.24 D | none |
| G5 | 19 | G5.01 S, G5.02 D, G5.03 D, G5.04 S, G5.05 D, G5.06 V, G5.07 S, G5.08 S, G5.09 S, G5.10 S, G5.11 D, G5.12 V, G5.13 S, G5.14 D, G5.15 S, G5.16 D, G5.17 V, G5.r01 S (cue), G5.r02 V (cue) | none |
| H1 | 17 | H1.01 S, H1.02 V, H1.03 D, H1.04 S, H1.05 V, H1.06 D, H1.07 S, H1.08 V, H1.09 D, H1.10 S, H1.11 V, H1.12 D, H1.13 D, H1.14 V, H1.15 S, H1.16 S, H1.17 D | none |
| H2 | 8 | H2.01 S, H2.02 S, H2.03 S, H2.04 V, H2.05 V, H2.06 D, H2.07 D, H2.08 D | none |

Parts G and H: 102 entries, 100 lines and 2 cues (G5.r01 Sal, G5.r02 Vince). All stay as written.

Outside G and H: 24 lines, in six blocks (B8, B9, C6, C9, C10, C14). 4 have a voice file (C14.01 to C14.04), 20 have none. The four blocks B8, B9, C10 and C14 hold 16 of them, 12 without a voice file; C6 and C9 hold the other 8.

By speaker, over the 126: Sal 51, Donnie 40, Vince 35.

What the lateness work changed is how often some of them are said, not the lines: in the 98 gag nights the words on buying a thing are often not said because the gag uses the thing at once (the section above, "How often the words on a buy are dropped unsaid"). Each of those lines is still said in other nights and needs its voice once. The second line of a two-line buy (G2.05, G2.08, G3.18, G4.02, G5.02) is one line each, bought once.
