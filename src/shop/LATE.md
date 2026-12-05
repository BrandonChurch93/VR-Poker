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

Written and not yet run on this branch (Dec 5, 02:31 sandbox UTC); it is the commit after the talk's.

- The field: `world.game.happenings`, a happening `{ kind: "thing_done", name, man, tick, hand }`. `name` is the
  event's name in `script/shop_events.json` (`use.lighter.flame.sal`, `hands.slap.vince`, `buy.flare`), `man` the
  man it was done to, or null.
- The tick: an event the shop raises on tick N (the tick of the press, or of the use read by the shop's step) is
  in `world.game.happenings` on tick N + 1. The men's scenes step after the game (`SYSTEM_ORDER`: inputs, hands,
  things, moves, game, men, room, shop, talk, sound, ui), so a man's scene reads it in its own step of tick N + 1,
  16.7 ms after the use at 60 ticks a second. The talk hears it on the same tick through the night's hook.
- The way: the shop's system `gives` (slot "moves", after the move reader) puts `{ do: "thing", name, man }` on
  `world.hands.moves`; the game takes that list in its step and says `thing_done`. The shop calls no code of the
  game and tells the talk nothing itself. Nothing new is in `world.shop`.
- STATED by the code of `src/scenes/sal/puppet/respond.ts` (line 102, not run here for this): Sal's scene answers
  a `thing_done` whose man is Sal or nobody with a look at the player. Whether Vince's and Donnie's scenes read
  it is UNKNOWN to this builder.
