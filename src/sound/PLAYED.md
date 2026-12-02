# What plays each sound of the game's own

MADE BY A TOOL, never by hand: `npm run sound:played` (src/sound/testing/played.mjs) reads `sound/sounds.json` and every `.ts` file of `src/` but `src/sound/testing/`, and writes this file. Do not edit it: run the tool. `tests/livesound.played.test.ts` holds that every row of the list is here once and that the rows marked as played are those the code plays now.

"The game's own" is every row of the list that is not in the group `shop`. "Plays it today" is READ in the code: a line that writes that sound into the log (`sounding`, `addSound`, `startBed`), or a stretch of code whose ids reach one (named in the cell). It is not MEASURED in a night: a line may stand in code that no night reaches. A line that only names the id and writes no sound is in its own column.

"The unit and phase that will": the code names no unit and no phase for a sound that nothing plays (in `parts/PARTS.json` every sound's unit is `sound`). So each such row says UNKNOWN. The list's own words for the source and the moment are beside it; they are STATED by the list, and they are not an answer to who builds it or when.

Rows: 88. Played today by a line of the code: 19. UNKNOWN: 69. Files read: 173.

| sound | group | plays it today (file:line, how) | the unit and phase that will | lines that name it and play nothing | the list's own words: source; when |
|---|---|---|---|---|---|
| bed.room_tone | beds | src/sound/system.ts:32 (a row of BEDS; stepBeds starts it by `startBed`) | plays today | src/scenes/room/room.ts:23 | the room itself; always, lowest layer; never drops out |
| bed.fan_motor | beds | src/sound/system.ts:33 (a row of BEDS; stepBeds starts it by `startBed`) | plays today | src/scenes/room/room.ts:15; src/sound/system.ts:59 | the ceiling fan; always, placed at the fan |
| fan.tick | beds | src/scenes/room/room.ts:212 (`addSound`); src/sound/system.ts:81 (`sounding`) | plays today | src/scenes/room/room.ts:14; src/sound/system.ts:80 | the ceiling fan; once on every turn, in step with the blade the player can see wobble |
| bed.neon | beds | src/scenes/room/room.ts:229 (`addSound`); src/scenes/room/room.ts:230 (`addSound`); src/scenes/room/room.ts:232 (`addSound`); src/sound/system.ts:34 (a row of BEDS; stepBeds starts it by `startBed`); src/sound/system.ts:60 (`startBed`) | plays today | src/scenes/room/room.ts:16; src/sound/system.ts:54; src/sound/system.ts:59; src/sound/system.ts:65; src/sound/system.ts:66 | the pink neon behind the beads; always, placed at the neon; louder when the lamp is off |
| neon.flicker | beds | src/scenes/room/room.ts:397 (`addSound`) | plays today | src/scenes/room/room.ts:17 | the pink neon behind the beads; when the neon visibly stutters, a few times a night |
| bed.street | beds | src/sound/system.ts:35 (a row of BEDS; stepBeds starts it by `startBed`) | plays today | src/scenes/room/room.ts:18 | the street beyond the wall; always, placed at the outside wall, heavily muffled |
| street.car_pass | beds | nothing | UNKNOWN | src/scenes/room/room.ts:19 | the street beyond the wall; now and then, every few minutes |
| street.horn_far | beds | nothing | UNKNOWN | src/scenes/room/room.ts:20 | the street beyond the wall; rarely |
| street.siren_pass | beds | nothing | UNKNOWN | src/scenes/room/room.ts:21 | the street beyond the wall; once or twice a night; the men go quiet until it has passed |
| bed.radio_static | beds | src/sound/system.ts:105 (`startBed`) | plays today | src/scenes/room/room.ts:22; src/sound/levels.ts:165; src/sound/player.ts:130; src/sound/system.ts:27 | the radio on the shelf; always under the radio music, placed at the radio |
| cards.riffle | cards | src/sound/system.ts:141 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | Sal's hands and the deck; Sal shuffles before every deal |
| cards.overhand | cards | nothing | UNKNOWN | none | Sal's hands and the deck; now and then in place of the riffle |
| cards.deal | cards | src/sound/deal.ts:163 (`sounding`) | plays today | src/sound/deal.ts:34 | Sal's hand, each card as it lands; each card dealt, placed where it lands |
| cards.toss | cards | src/sound/system.ts:148 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the cards as they land in the middle; a fold, by the player or a man |
| cards.flip | cards | src/sound/system.ts:153 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the cards turned over; showdown; cards turned face up |
| cards.pickup | cards | nothing | UNKNOWN | none | the player's or a man's hand; five cards picked up and squared into a fan |
| cards.slide | cards | src/sound/system.ts:151 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the card under the player's fingertips; the player slides unwanted cards forward to swap them |
| cards.floor | cards | nothing | UNKNOWN | src/talk/facts.ts:79; src/talk/list.ts:60; src/talk/triggers.ts:358 | the cards on the floor; cards leave the table |
| money.push | cards | src/sound/system.ts:145 (returned by soundOfHappening; stepGame hands it to `sounding`); src/sound/system.ts:149 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the stack as it moves; a banded stack pushed over the line: bet, call or raise |
| money.drop | cards | nothing | UNKNOWN | none | the pile in the middle; stacks dropped or tossed onto the pot |
| money.rake | cards | src/sound/system.ts:155 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the pot as it is pulled in; the winner pulls the pot in |
| money.roll | cards | nothing | UNKNOWN | none | the roll; a roll of bills set down or tossed in |
| money.handle | cards | nothing | UNKNOWN | none | the bills in a hand; a stack picked up, counted or riffled with a thumb |
| money.jacket | cards | nothing | UNKNOWN | none | the man's jacket; a man pulls more cash from inside his jacket |
| table.knock | cards | src/sound/system.ts:147 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the player's or a man's knuckles; a check: two knuckles on the table |
| keys.drop | cards | src/sound/system.ts:157 (returned by soundOfHappening; stepGame hands it to `sounding`) | plays today | none | the car keys; the car keys dropped on the pile for a last hand |
| keys.handle | cards | nothing | UNKNOWN | none | the car keys; keys picked up, shaken or dropped on the floor |
| table.slap | cards | nothing | UNKNOWN | none | a man's palm on the rail; Sal makes a point; a man laughs and hits the table |
| card.ranking | cards | nothing | UNKNOWN | none | the hand-ranking card; the worn ranking card picked up or put down |
| glass.down_felt | drinks | nothing | UNKNOWN | none | the glass; a tumbler set down on the felt |
| glass.down_wood | drinks | nothing | UNKNOWN | none | the glass; a tumbler set down on the rail or the side table |
| glass.clink | drinks | nothing | UNKNOWN | none | the two glasses; two glasses touch |
| pour.short | drinks | nothing | UNKNOWN | none | the bottle mouth and the glass; a short pour |
| pour.stream | drinks | nothing | UNKNOWN | none | the bottle mouth and the glass; while the player holds the bottle tipped; pitch rises a little as the glass fills |
| pour.glug | drinks | nothing | UNKNOWN | none | the bottle neck; over the stream, as air goes back into the bottle |
| pour.end | drinks | nothing | UNKNOWN | none | the bottle mouth; the pour stops |
| pour.overflow | drinks | nothing | UNKNOWN | none | the glass and the felt; the glass runs over |
| glass.tip | drinks | nothing | UNKNOWN | none | the glass; a glass is knocked over |
| bottle.down | drinks | nothing | UNKNOWN | none | the whiskey bottle; the bottle set down |
| beer.cap | drinks | nothing | UNKNOWN | none | the beer bottle and the opener; the cap comes off |
| beer.crate | drinks | nothing | UNKNOWN | none | the beer case; a bottle is pulled from the case; the case is bumped |
| beer.down | drinks | nothing | UNKNOWN | none | the beer bottle; a beer bottle set down |
| bottle.smash | drinks | nothing | UNKNOWN | none | where the bottle lands; the whiskey bottle breaks on the floor or a wall |
| glass.smash | drinks | nothing | UNKNOWN | none | where the glass lands; a tumbler breaks |
| beer.smash | drinks | nothing | UNKNOWN | none | where the bottle lands; a beer bottle breaks |
| glass.bounce | drinks | nothing | UNKNOWN | none | where the glass lands; a tumbler lands without breaking |
| liquid.thrown | drinks | nothing | UNKNOWN | none | the man it lands on; a drink is thrown in a man's face |
| liquid.poured | drinks | nothing | UNKNOWN | none | the man it lands on; a drink is poured slowly over a man |
| lighter.open | fire | nothing | UNKNOWN | none | the lighter; the lid flips open |
| lighter.strike | fire | nothing | UNKNOWN | none | the lighter; the wheel is struck and the flame catches |
| lighter.miss | fire | nothing | UNKNOWN | none | the lighter; the wheel is struck and nothing catches |
| lighter.flame | fire | nothing | UNKNOWN | none | the flame; while the lighter burns; very quiet |
| lighter.close | fire | nothing | UNKNOWN | none | the lighter; the lid snaps shut |
| cigar.draw | fire | nothing | UNKNOWN | none | the tip of Sal's cigar; Sal draws on the cigar (the breath is his voice; this is the tobacco) |
| cigar.ash | fire | nothing | UNKNOWN | none | the ashtray; ash tapped into the glass ashtray |
| cigar.cut | fire | nothing | UNKNOWN | none | the cutter; the player cuts a cigar (the cigar is built last) |
| cigar.light | fire | nothing | UNKNOWN | src/talk/facts.ts:84; src/talk/list.ts:63; src/talk/triggers.ts:367 | the cigar tip; the player lights a cigar (built last) |
| peanut.crack | small | nothing | UNKNOWN | none | the peanut in the fingers; a shell is cracked |
| peanut.bowl | small | nothing | UNKNOWN | none | the bowl; fingers in the peanut bowl |
| peanut.crunch | small | nothing | UNKNOWN | none | the player's own mouth; the player eats a peanut |
| peanut.head | small | nothing | UNKNOWN | none | the man's head; a peanut hits a bald head |
| peanut.leather | small | nothing | UNKNOWN | none | the man's jacket; a peanut hits a leather or satin jacket |
| peanut.plop | small | nothing | UNKNOWN | none | Sal's glass; a peanut lands in a glass of whiskey |
| peanut.ashtray | small | nothing | UNKNOWN | none | the ashtray; a peanut lands in the ashtray |
| peanut.land | small | nothing | UNKNOWN | none | where it lands; a peanut lands on the felt or the floor |
| dice.roll | small | nothing | UNKNOWN | src/talk/facts.ts:71; src/talk/list.ts:52; src/talk/triggers.ts:346 | the dice; two dice rolled on the felt |
| dice.shake | small | nothing | UNKNOWN | none | the player's closed hand; dice shaken in the hand |
| dice.floor | small | nothing | UNKNOWN | none | the die on the floor; a die leaves the table |
| lamp.chain | small | src/scenes/room/room.ts:224 (`addSound`) | plays today | src/scenes/room/room.ts:24; src/scenes/room/room.ts:42; src/scenes/room/room.ts:44 | the lamp chain; the lamp chain is pulled |
| lamp.swing | small | src/scenes/room/room.ts:243 (`addSound`); src/scenes/room/room.ts:280 (`addSound`); src/scenes/room/room.ts:308 (`addSound`) | plays today | src/scenes/room/room.ts:25 | the lamp chain and shade; after a pull, the chain swings |
| watch.button | small | nothing | UNKNOWN | none | the watch on the player's wrist; the help button on the wrist is pressed |
| chair.creak | room | nothing | UNKNOWN | none | the man's chair; a man leans back or shifts his weight |
| chair.scrape | room | nothing | UNKNOWN | none | the chair legs; a chair is shoved a few inches |
| cloth.leather | room | nothing | UNKNOWN | none | Vince's jacket; Vince moves |
| cloth.wool | room | nothing | UNKNOWN | none | Sal's suit; Sal moves |
| cloth.satin | room | nothing | UNKNOWN | none | Donnie's jacket; Donnie moves |
| beads.click | room | src/scenes/room/room.ts:351 (`addSound`); src/scenes/room/room.ts:358 (`addSound`) | plays today | src/scenes/room/room.ts:26 | the bead curtain; the bead curtain stirs now and then |
| felt.brush | room | nothing | UNKNOWN | none | the player's sleeve on the felt; a hand or forearm drags on the felt |
| drop.felt | room | nothing | UNKNOWN | none | where it lands; a small hard thing is dropped on the felt |
| drop.metal_floor | room | nothing | UNKNOWN | none | where it lands; the lighter, or another small metal thing, hits the floor |
| drop.plastic_floor | room | nothing | UNKNOWN | none | where it lands; a heavy plastic thing hits the floor (camera, tape player) |
| drop.wall | room | nothing | UNKNOWN | none | where it hits; a thrown thing hits the plaster wall |
| hit.slap | hands | nothing | UNKNOWN | none | the man's cheek; the player slaps a man |
| hit.pat | hands | nothing | UNKNOWN | none | the man's shoulder or chest; the player pokes or pats a man through his jacket |
| hit.head_pat | hands | nothing | UNKNOWN | none | Sal's head; the player pats or rubs Sal's bald head |
| hit.body | hands | nothing | UNKNOWN | none | the man it hits; a thrown glass, lighter or set of keys bounces off a man |
| hair.ruffle | hands | nothing | UNKNOWN | none | the man's hair; the player messes up Donnie's or Vince's hair |
| catch.palm | hands | nothing | UNKNOWN | none | the man's hand; a man catches what was thrown |

## The rows that say UNKNOWN

street.car_pass, street.horn_far, street.siren_pass, cards.overhand, cards.pickup, cards.floor, money.drop, money.roll, money.handle, money.jacket, keys.handle, table.slap, card.ranking, glass.down_felt, glass.down_wood, glass.clink, pour.short, pour.stream, pour.glug, pour.end, pour.overflow, glass.tip, bottle.down, beer.cap, beer.crate, beer.down, bottle.smash, glass.smash, beer.smash, glass.bounce, liquid.thrown, liquid.poured, lighter.open, lighter.strike, lighter.miss, lighter.flame, lighter.close, cigar.draw, cigar.ash, cigar.cut, cigar.light, peanut.crack, peanut.bowl, peanut.crunch, peanut.head, peanut.leather, peanut.plop, peanut.ashtray, peanut.land, dice.roll, dice.shake, dice.floor, watch.button, chair.creak, chair.scrape, cloth.leather, cloth.wool, cloth.satin, felt.brush, drop.felt, drop.metal_floor, drop.plastic_floor, drop.wall, hit.slap, hit.pat, hit.head_pat, hit.body, hair.ruffle, catch.palm

## Calls of a writer the tool read no id of the list from

Each is a call whose id is not a string or a name the tool can follow (a variable, a row of another list). They are listed so that a sound played by such a call is not taken as unplayed without a look.

- src/scenes/room/room.ts:411 `addSound(world, { action: "stop", id: r.pieceId, kind: "music", key: RADIO_KEY, at: [...ra`
- src/scenes/room/room.ts:427 `addSound(world, { id: r.pieceId, kind: "music", key: RADIO_KEY, at: [...radioAt] as Vec3,`
- src/sound/log.ts:150 `addSound(world, {`
- src/sound/log.ts:175 `addSound(world, { id: o.id, kind: o.kind, action: "stop", key, gain: 0, fadeTicks: Math.ma`
- src/sound/log.ts:192 `addSound(world, {`
- src/sound/system.ts:49 `addSound(world, { id, kind: "sound", source, at: placeOf(source, world, ctx.config), loop:`
- src/sound/system.ts:99 `addSound(world, { id: wanted, kind: "music", source: RADIO_KEY, at: placeOf(RADIO_KEY, wor`
- src/sound/system.ts:113 `addSound(world, { id: lineId, kind: "line", action: "stop", key, gain: 0, fadeTicks: cutFa`
- src/sound/system.ts:130 `addSound(world, { id: line.lineId, kind: "line", source, at: placeOf(source, world, ctx.co`
- src/sound/system.ts:166 `sounding(world, ctx, s);`
