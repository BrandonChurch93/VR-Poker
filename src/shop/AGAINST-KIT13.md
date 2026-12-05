# The shop against `kit/13-SHOP.md`

Read line by line on Dec 4, 2026, on the branch `agent/shop-unit`. Each line is labelled:

- MEASURED: run or read in this build, with the file or the number.
- STATED: something says so and it was not run here.
- UNKNOWN: not found out.

Nothing here says how a thing looks or sounds. The pictures are in `pipeline/look/bench/shop_pass*/`.

## What is missing or wrong, worst first

1. No use is read from the hand that holds a thing, and on this branch alone no bought thing is in the room. MEASURED: `src/shop` never writes `world.things`. Since ruling B357 the table makes, slides and takes away every bought thing; its reader of `world.shop` is on its branch (STATED by its builder: commit `c9a362d4`), not here, so in a night run from this branch `world.things` holds no bought thing and the shop draws no model. With the reader joined (and in the shop's tests, where `tests/shop.things-helper.ts` stands in for it) the shop draws its model at the thing's `p` and `q`, held or loose, at the size of the kind's row (`src/shop/draw3d.ts`, `syncThings`; `tests/shop.things3d.test.ts`), for 11 of the 18; the other 7 are second copies of the table's own things and the table's model is the one drawn. Every "What you do" of section 5 and every row of the table of section 6 is still reached only by a press (`shop.use:<json>`, `shop.hands:<json>`), which a gag or a test gives. In live play with hands nothing gives those presses. What a use makes is told to the table in `world.shop.made` for one tick (the loose quarters of a cracked roll, a print, one cracker; `tests/shop.made.test.ts`); the table's reader does not read it yet (STATED by its builder).
2. Almost nothing a thing does is drawn. MEASURED: since passes 32 to 34 `world.shop` also carries `serve`, `flare`, `marks` (frost, soot, wet for each man), `hair`, `lighterLit`, `blast`, `flashTick`, `bangTick` and `prints` (`src/core/world.ts`, `ShopSlice`; `tests/shop.serve.test.ts`, `tests/shop.flare.test.ts`, `tests/shop.marks.test.ts`). Drawn by the shop from them: the sliding thing and the flare (a live light, a glare, sparks, a plume, hanging smoke: `src/shop/flare3d.ts`). The flare's red does not reach the walls, floor or table: those take the baked light groups and no matte light from a live light (`src/world/materials.ts`), so it needs a baked group or a term in the room's material, which are the light builder's and the room's. Not drawn at all: the ball of fire, the firecrackers, the rocket's run, the white blast and its cloud, the flash, the prints, the lighter's flame, the loose quarters, the darts in the board. Not drawn because it is the men's: frost, soot, a wet man, cut and grown hair (the world now says each; no man's unit reads it).
3. The men do not act. MEASURED: one line outside the shop reads the shop's state for a man, `src/scenes/sal/puppet/system.ts:294` (`world.shop.temper`). No man's scene reads an event of the shop, `vinceDodging`, or an `act` of a said line. Of the 125 events 98 have a moment and each is said in its gag's take; 51 of the said lines carry an `act` that nothing draws; 27 events have no moment and so no answer at all (they wait on acts). Section 8 asks for the acts first.
4. The serve is half drawn. MEASURED: buying takes the money in stacks, breaks a roll, queues behind Sal's deal and the game's talk, and plays `shop.under` and `shop.slide` (`src/shop/buying.ts`). The world says the serve (`world.shop.serve`: `uid`, `item`, `phase`, `since`). The slide is the table's (ruling B357): the shop draws nothing of its own for a serve and its model is where the table's thing is from the tick the table makes it. Sal does not reach, take the stacks, give change, reach under or push: his unit reads nothing of it.
5. The answers are captions. MEASURED: of 121 distinct lines of the shop, 4 have a voice file; 1 event is voiced whole and 97 are captions only. No voice may be bought by this builder (the lead's rule).
6. An answer can come late. MEASURED by `late.ts` from the clean commit `f4a8ab12` (`pipeline/look/bench/shop_pass36/`): of the 98 answered events 36 start their own first line more than 2 s after the use, 7 more than 5 s, 4 more than 10 s (longest 17.02 s, `buy.short`; 15.20 s, a man's own answer to the hairspray's fire). The men speak one at a time; the causes, row by row, are in `src/shop/LATE.md`. Since ruling B369 an answer to a `use.*` or `hands.*` event goes ahead of level 2 lines not yet started; `buy.*` and `temper.*` do not.
7. The card in the hands. MEASURED (pass 31): the card is read from the player's hands, taken up into the grip or tapped where it lies, by a fingertip coming onto its face (`src/shop/touch.ts`), and three plays show it with the made-up player's hands (`src/shop/cardhands.ts`). Still differing: the grip is the generic `pinch`, not a core grip `house card` (`hands.coreGrips` names it; the hands unit builds grips); an open card that is not held is drawn tilted 2.6 cm over the felt and not where it lies; the mouse's hands and a headset are UNKNOWN.
8. The things' look. MEASURED: each of the eighteen is a model made in code of flat-coloured shapes (`src/shop/props3d.ts`), with no wear and no printed label; section 9 asks for the clay-and-miniature make of the props of picture T. The working sheet of section 9 was not sent by this builder; whether an earlier one was is UNKNOWN. A thing of "Buy it again" stands beside the table's own as a second copy and does not take its place.
9. Where a thing lands. The landing place is the table's to choose (ruling B357; STATED by its builder: a clear place on the felt, or the floor at the player's right for a thing that fits nowhere). The shop's own eighteen places and the tests that measured them are gone (ruling B367, point 2); the promises they held (a landed thing clear of every other thing at rest, no landing place under a resting hand, the slide path through no thing) are the table's reader's to hold, and the shop's test against the table's `orderLandings` is not written yet: that export is not on this branch. MEASURED on the shop's side (`tests/shop.things3d.test.ts`): each model is as long as its kind's longest side and stands on the box's foot; past its kind's box the extinguisher's hose and handle reach 65 mm across and the roll of quarters is 4.4 mm thicker; no other model is past its box by more than 1 mm.
10. The judged views. MEASURED: `kit/07-QUALITY-BAR.md` names `shop.card`, `shop.big`, `shop.things`, `shop.hair`, `shop.clip`; `src/capture/views.ts` has none of them (`shop.things` is named in `src/main.ts`), and no score of the unit exists.
11. The men are blocks in the shop's pictures on both tiers. MEASURED in `pipeline/look/bench/shop_pass29/` (rough and film): heads are balls with bars for eyes, bodies are boxes. They are the men's units' stand-ins in a take's night, not the shop's.

## Ruled on Dec 4, 2026, and what is settled

- The lead's ruling B373 (Dec 4, after 6:33 PM MT), the shop's share of the rough tier: 10 draws and 8,000 triangles for the house card and every bought thing the shop itself draws, both passes counted (the main pass and the lamp's shadow pass). STATED by the lead from the joiner's count (`pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough` on `agent/whole-game` `11940994`): the house card is 12 draws for 24 triangles today, one shape of six materials drawn six times in each pass. Asked: the house card as one draw (one material, one picture for its faces) and no shadow in the lamp's pass; each bought thing one draw in the main pass, and one in the shadow pass only where its shadow would be missed; a report of which of the 18 the shop draws and which the table, with each one's draws and triangles when all the things a player can own at once are out. Not done: it goes in a commit of its own after the talk's commit. Not measured here yet.
- The lead's ruling B369 (about 6:14 PM MT): an answer to a use goes ahead and the unsaid rest of a started exchange on a buy is dropped for the night (`src/shop/LATE.md`). The talk's change is in the commit `f4a8ab126860b8490facfa8cf3b28b272de6686c` (`src/talk/engine.ts`, `src/talk/triggers.ts`, `tests/talk.ahead.test.ts`). MEASURED on it: the talk's and the shop's test files, 43 files, 465 tests, 0 failed. MEASURED, the whole test on it from a clean tree: 225 files passed, 3 skipped; 2268 tests passed, 38 skipped; 0 failed; 1999 s. MEASURED by `late.ts` from it (`pipeline/look/bench/shop_pass36/`): of the 98 answered events, median 2.00 s (3.52 s before), longest 17.02 s (18.4 s), 62 within 2 s (29), 91 within 5 s (56), 4 over 10 s (13); the estimate was median 2.0 s, longest 3.8 s, 70 within 2 s, 98 within 5 s. What stays over 2 s is listed by cause in `src/shop/LATE.md`. A reading of this builder's, for the lead to rule: an exchange on a buy that has not started when the answer starts is not dropped and is said whole after it.
- The lead's ruling B394 (after 7:52 PM MT, Dec 4). Accepted as measured: the talk commit `f4a8ab12` and its two changed tests. Ruled, and not yet in a pushed commit (being written, Dec 5, 03:00 sandbox UTC): (1) the words on a buy that have not started are dropped unsaid only when the answer that starts is to a use of the very thing bought; `buy.again`, `buy.short`, `buy.card` name no thing; (2a) `buy.short` goes ahead and drops nothing; (2b) `temper.*` goes ahead, after the answer to the event that raised it; (2c) a man's own answer and the exchange of the same use go by the `lands` of the own answer's first entry (Donnie's G4.m07 cuts in and the rest of G4.m04 is said after it; Sal's and Vince's wait); (3) a level 2 moment whose first line lands "cuts in" starts as the line being said ends, before every waiting moment of level 2, and what is unsaid of the exchange it cut into is dropped for the night (a story pauses; level 1 goes first; no line of level 1 or 2 is stopped). It is the second talk commit, with tests in the talk's files, a whole test, `late.ts` again, and a table for the 13 moments outside the shop.
- The lead's ruling B394, point 4 (B378's numbers, which this builder had not received): the shop's share of the rough tier stays 10 draws and 8,000 triangles, both passes counted, however many things are out (the cap is 48). The way ruled: every bought thing of the shop's that lies still in one merged mesh of one material with vertex colours, rebuilt only when the set changes (1 draw, and 1 in the shadow pass); things in the player's hand or moving at most 3 draws at once, none in the shadow pass; the house card 1; what a thing does at most 3 draws at once, no shadow. Triangles: 8,000 or fewer with the 12 heaviest things out; the number at 48 out is reported. Measure: `drawlines.mjs --tier rough`. Not done: it is the commit after the second talk commit, with the models inside their rows.
- The lead's ruling B381 (after 6:56 PM MT), point 3: the shop's events go through the game as the player's `thing`, and the shop stops telling the talk itself. Done in the commit `5c8bb3ab37926051700767ecdf2d5d216e82eaad` (edit outside the shop's folders: `src/core/systems.ts`). MEASURED: `tests/shop.through-game.test.ts`, 99 tests, each of the 98 events with a moment one `thing_done` in `world.game.happenings` on the tick after it is raised, in the transcript, told to the talk once; with both ways left on 98 of 99 failed; the talk's and the shop's files 44 files, 564 tests, 0 failed. Its whole test (started 02:49 sandbox UTC, Dec 5) is NOT clean. MEASURED: 2 failed among the first 592 results, both outside the shop and both because they count the systems of the slot "moves", where the shop's giver stood as a third: `tests/engine.test.ts` "plays one whole hand by the made-up player's hands, read by the real move reader" and `tests/engine.keysnight.test.ts` "a night by name has the real reader and then the made-up player in the slot; a night by hands the reader alone". The run was stopped at 03:12 once the cause was known; its total is UNKNOWN. The mend, in the commit after this note: the giver stands in the slot "game", listed before the game, and the slot "moves" is as it was; one line of setup in `tests/talk-system.test.ts` picks the game by its name in place of its slot (no assertion changed; named to the lead at 03:13 before it was changed).

- The lead's ruling B357: the table's system is the one writer of every bought thing in `world.things`; `src/shop` says what and when in `world.shop` and draws its models at the thing's place. Names settled with the table's builder (STATED by its mail of 4:47 PM MT: "Yes to every name"): `serve: { uid, item, phase: "taking_payment" | "reaching_under" | "sliding", since } | null`; `orders: { uid, item, tick }[]`; `bought: { uid, item, tick }[]`; `gone: string[]`, emptied every tick. An order's `uid` is `bought.<n>`, n from 1; a second and third thing of one order are `<uid>.2`, `<uid>.3`; the table writes `data.bought` = the `uid` on each. The map from a thing of the menu to the table's kind and count goes into `src/scenes/table/kinds.ts` with the kinds' rows.
- The table's reader of `world.shop`, STATED by the table's builder (its mails of 5:43 PM and 5:45 PM MT, Dec 4; not in this branch, not run here): nothing is made in `taking_payment` or `reaching_under`; on the first tick it sees `serve.phase` `sliding` it makes `BOUGHT[item].count` things (ids `<uid>`, `<uid>.2`, `<uid>.3`; `owner` "You"; `data.bought` the uid; `data.item` the item), each at rest on the tick the phase ends; a thing on its way is `where: "air"` and a hand can take it; a `uid` in `gone` goes `away` unless a hand holds it; the boombox goes by the floor to the player's right, turned a quarter (`where: "away"` while it is under the table, then `"floor"`); every other thing lands on the felt, carried in a low arc and sliding the last 7 cm. Ruled by the lead (B361, STATED by the same mail): the bottle rocket is 0.28 m long, so that it has a place on the felt.
- Grips until the hands unit builds one for a shape (the lead's ruling of 4:27 PM MT, point 2): the roll of quarters takes the core grip `roll`; the lighter, the bottle, the glass, the beer, the dice, the nuts and the darts are the table's own kinds with their own grips; the ball, the camera, the boombox, the hairspray, the flare, the extinguisher, the clippers and the tonic take the generic `fist`; a quarter, a print, the string of firecrackers, one firecracker and the bottle rocket take the generic `pinch`.
- The flare's red on the room, the men, the hands and the things is the world light's to give (`src/world/materials.ts` is not edited here). What is needed: one live light at the flare's tip, colour 0xff3418, reach 6 m, strength 1.6 times `flareLight(world.shop.flare, tick)` (`src/shop/flare.ts`), burning `shop.flareBurnSeconds` (20 s). MEASURED: the shop's own scene holds no light (`tests/shop.flare.test.ts`).
- Voices (no paid call is this builder's). MEASURED over `script/shop_events.json`, `script/moments.json`, `script/lines.json` and `public/audio/manifest.json`: 125 events, 98 with a moment (95 distinct moments), 124 lines in those moments, 4 with a voice file (C14.01 to C14.04), 120 without. Without a voice file: Sal 48 lines, 2,284 characters spoken (3,490 with the tone tag); Donnie 39 lines, 1,739 (2,665); Vince 33 lines, 533 (1,097); together 120 lines, 4,556 characters spoken (7,252 with the tags).
- How late an answer starts. MEASURED in the takes of the 98 answered gags (`pipeline/look/bench/shop_pass30/`): from the use to the first line's start the median is 3.52 s and the longest 18.4 s; 29 start within 2 s, 56 within 5 s, 13 after more than 10 s. Read in `src/talk/engine.ts` (`tryStart`, `dueOf`, lines 741 to 860): every event of the shop is a moment of level 2; the waiting plays are taken level first and then oldest first; a line of level 2 that is being said is never stopped; and a line of another cause starts `talk.betweenCausesSeconds` (1.5 s) after the last line's start at the earliest. So an answer to a use waits until every line of every older level 2 moment has been said (Sal's words on the card, on the buy, on the thing served, a temper line). Which lines held the floor in each of the 13 late takes: UNKNOWN, not yet read from the takes.

## Section 3, the menu

| Line | State |
| --- | --- |
| A house card that lies on the player's side, covers nothing of T's key | MEASURED: thing `house_card` at x 0.055, z 0.29, 0.19 by 0.125 m. Against T's key: STATED by the table unit |
| One of `shop.alwaysComeBack` | MEASURED: `config/showcase.json` |
| Picked up in one hand and tapped with the other, or tapped where it lies | MEASURED from pass 31 (item 7 above) |
| Grip `house card` in `hands.coreGrips` | Not built; the generic pinch is used |
| Tags across the top, square tiles with a small picture and the price, big view with name, price, Buy and Back, no other text, nothing in the air | MEASURED: `tests/shop.card-layout.test.ts`, `tests/shop.take.test.ts`; the face is drawn in the world on the card |
| Card stock, a coffee ring, typewriter prices, corrected in pen | MEASURED: drawn in `src/shop/draw3d.ts` (ring at lines 302, 895, 1036; pen at 267, 781) |
| The tiles' pictures made from the built things | MEASURED: drawn in code as small drawings, not made from the models |
| Sounds `menu.pick` and `menu.tap` only | MEASURED: `src/shop/menu.ts` |

## Section 4, buying

| Line | State |
| --- | --- |
| The price comes from the money on the table, in stacks | MEASURED in a take: 200 dollars, a flare bought, 180 (`tests/shop.cardhands.test.ts`) |
| Sal reaches, takes, breaks a roll, gives change, reaches under, slides | The sums and the two sounds: MEASURED. The acts: not drawn (item 4) |
| Money in the pot cannot be spent; Buy struck through; Sal answers a tap on it | MEASURED: event `buy.short`, said in its gag's take |
| Any time; served at the next gap of level 1, never during the deal; never takes the turn | The gate on the deal and on level 1: MEASURED, read at `src/shop/system.ts:125`. The turn: STATED by the shop's tests |
| Running out by spending: the car keys or all in | STATED by `tests/shop.economy-stress.test.ts`; the game's rule is the game unit's |
| Stock never runs out; at most `shop.maxLooseOfAKind` loose, the oldest out of view goes | MEASURED: `src/shop/buying.ts:195`. "Out of view" is a flag nothing sets from the player's eyes: UNKNOWN in play |
| Money and cards are not sold; the keys are not sold | MEASURED: none of them is among the eighteen ids of `shop.items` |

## Section 5, the eighteen things

Prices, MEASURED against `shop.items`: lighter 10, whiskey_bottle 20, glass 10, beer 10, dice 10, peanuts 10, darts 20, ball 10, quarters 10, camera 40, boombox 50, hairspray 20, flare 20, firecrackers 20, bottle_rocket 30, extinguisher 40, clippers 30, tonic 30.

For every thing: it is bought, paid, served and drawn where it lands (MEASURED, 18 of 18, `pipeline/look/bench/shop_pass29/`); what it does is counted in the engine and heard (MEASURED by its gag, `tests/shop.gags.test.ts`); it is not taken in a hand and what it does is not drawn (items 1 and 2).

| Thing | What the engine counts today | Not there |
| --- | --- | --- |
| `lighter`, `whiskey_bottle`, `glass`, `beer`, `dice`, `peanuts` | a second one is served; flame at a man, drink on a man, a throw at a man raise their events | the new one does not take the place of a lost or broken one of the table; Vince's own bowl at E4.08 is not built |
| `darts` | `shop.dartsPerBuy` to a buy; board, bull, a man catches or it bounces | no dart flies or sticks |
| `ball` | bounce, a man catches and throws back, Sal's head | no ball moves |
| `quarters` | the roll cracks, a handful at a man | no coin |
| `camera` | flash, recharge, a print develops, `shop.printsKept` | no flash, no print |
| `boombox` | play, stop, eject; the radio goes down (`world.shop.boomboxPlaying`, read by the room and the sound) | no key moves; the one effect that is live outside the shop |
| `hairspray` | wet shine, fire through the flame, soot for `shop.sootFadeSeconds` | none drawn |
| `flare` | burns for `shop.flareBurnSeconds` | no red light, no smoke |
| `firecrackers` | string and single; cards and money go back | nothing jumps |
| `bottle_rocket` | launch, spent, set right by the next hand | nothing flies |
| `extinguisher` | pin, blast, puts out flare, lighter, cigar; frost for `shop.frostThawSeconds` | no blast, no frost |
| `clippers` | on, cut by zone and man, skin leaves no mark, off | no hair changes |
| `tonic` | grows cut hair, Sal's full head for the night, nothing on uncut hair | no hair changes |

"Nothing catches fire", "fire never reaches the cards, the money or the menu": STATED by the engine's code and the shop's tests; with nothing drawn there is nothing yet to check by eye.

## Section 6, hands on the men

| Line | State |
| --- | --- |
| The eight rows of the table | Each raises its event by a press and plays its sound: MEASURED by the gags. No hand is read on a man in play (item 1) |
| `shop.tempers.steps` steps, cooling after `shop.tempers.coolAfterHands` | The steps: MEASURED by the gags `temper.<man>.2` and `temper.<man>.3`. The cooling: STATED by `src/shop/temper.ts:350` |
| Sal fines `shop.fineStacks` and takes it | The stack goes: STATED by the shop's tests. His hand: not drawn |
| Vince takes the thing and keeps it to the hand's end; dodges with nothing to take; never takes a thing that always comes back | The state: MEASURED (`world.shop.vinceDodging`). The act: not drawn |
| Donnie does it back; the peanut | The sound at the player's cheek or shoulder: read at `src/shop/engine.ts:708-729`, STATED. The hand and the peanut: not drawn |
| A moment and a temper step on one act | STATED by `tests/shop.wiring.test.ts` |
| Clippers, darts and the cigar cutter cannot hurt | STATED by the engine's code: the events `use.clippers.skin.<man>`, `use.darts.hit.<man>`, `hands.cutter.<man>` are raised (MEASURED by their gags) and change nothing on the man |
| Thrown money is the man's; elsewhere it comes back | STATED by `tests/shop.items.test.ts` |
| A man puts back his glass, cigar or toothpick | Not built in the men's scenes |
| Hitting never changes cards or bets; the flinch at once | The first: MEASURED (each gag's night is played on to its end by `tests/shop.gags.test.ts`). The flinch: not drawn |

## Section 7, coming back

| Line | State |
| --- | --- |
| The things of `shop.alwaysComeBack` come back within `shop.returnSeconds`, by a man or out of view | The clock and the list: STATED by `tests/shop.comeback.test.ts`. The thing in the world is moved by its own unit; a man's hand: not drawn |
| Tidied between hands | STATED for the engine's own state (`src/shop/comeback.ts:278`) |
| Every thing at every man in every state of a hand, then the hand played out | MEASURED: `tests/shop.gags.test.ts` (125 gags, 133 tests passed). "Every state of a hand": STATED by the gauntlet of `tests/shop.wiring.test.ts` |

## Section 8, what the men say

MEASURED: `script/shop_events.json` holds 125 events; every one is raised by a gag named after it; 98 have a moment. The address `?gag=<event>` and the presets `shop.<thing>` (18) and `gag.<event>` (107) play them.

## Section 9, the look

See items 8 and 10 above.
