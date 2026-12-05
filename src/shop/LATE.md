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
