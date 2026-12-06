# The Phase 5 gate, measured (Dec 5, 2026, 3:41 PM MT)

Written by `node pipeline/sound/sound.mjs gate` from `sound/sounds.json`, `script/review_set.json`, `public/audio/manifest.json`, `audio/LEDGER.csv` and `audio/records/`. Every number is MEASURED by this run unless it says STATED. Nobody in the build has heard a file: listening is UNKNOWN for every one of them.

## 1. Rows above the stop with a kept, shipped file

| What | Rows | With a shipped file | With every file the row asks | Short | None |
| --- | --- | --- | --- | --- | --- |
| Sounds, every group but `shop` | 88 | 88 | 87 | 1 | 0 |
| Review talking, rows of the 8 pieces | 76 | 76 | 76 | 0 | 0 |

- Shipped files a set: 303 sound files, 568 voice files, 5 music files.
- Short: `beer.cap` ships 1 of 2 (one, takes 2, keep 1).
- Named not shipped by the manifest: `hand` take 1: the scene `hand` did not pass its machine checks: a take whose checks did not pass ships nothing; none of its rows ships, and the game treats them as stand-ins
- Named not shipped by the manifest: `beer.cap` take 2: take 2 (`beer.cap.take2.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Named not shipped by the manifest: `tape.load` take 1: take 1 (`tape.load.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Named not shipped by the manifest: `rocket.launch` take 1: take 1 (`rocket.launch.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Named not shipped by the manifest: `rocket.launch` take 2: take 2 (`rocket.launch.take2.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Named not shipped by the manifest: `B3.05` take 1: the line `B3.05` has more than 3 words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in
- Named not shipped by the manifest: `E2.05` take 1: the line `E2.05` has more than 3 words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in
- Named not shipped by the manifest: `E5.08` take 1: the line `E5.08` has more than 3 words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in
- Named not shipped by the manifest: `G3.12` take 1: the line `G3.12` has more than 3 words and neither the forced aligner nor a hearing's word times could place them: it is held out of the game's list until they are placed (the lead's ruling B544 (5), Dec 5, 2026, 1:55 AM MT); its cut stays under audio/voice/cuts/ and the game treats the row as a stand-in

## 2. Rows that wait, with their planned cost

- The buy menu's sounds (group `shop`): 0 rows of 44, 0 calls (one call a take, or one event a call for a row of several pieces: Decision B19), 0.0 s. Not bought before Dec 2, 2026, 10:00 AM MT (STATED: the manager's call M7) and only on the lead's written word.
- At the measured price, 11.05 credits a second (the ledger): 0 credits. Projection: 22974 + 0 = 22974 of 25000.
- At the stated price, 40 credits a second (`config/showcase.json`, `elevenlabs.statedPrices.soundCreditsPerSecond`): 0 credits. Projection: 22974 + 0 = 22974 of 25000.
- Each row with its calls and its cost at the measured price:

| Row | Kind | Calls | Seconds in all | Credits at the measured price | At the stated price |
| --- | --- | --- | --- | --- | --- |

- Held and waiting in the buy menu's sounds: 2 rows (3 takes), 198 credits spent on them. Held means: both buys failed (the take and its one remake each failed a machine check, or its calls failed). Waiting means: for the manager's word. A third buy of any call comes to the manager before it is bought (the manager's call M48; kit/12-SOUND.md, section 4, gives no third buy), so no call is owed until then.
  - `tape.load`: held and waiting for the manager's word; take 1: the take and its one remake both failed a check; no call owed until then; cost 66 credits. No file of the row ships.
  - `rocket.launch`: held and waiting for the manager's word; take 1: the take and its one remake both failed a check; take 2: the take and its one remake both failed a check; no call owed until then; cost 132 credits. No file of the row ships.

- Other calls above the stop that are not bought: 1.
  - `beer.cap` take 2: failed (the take and its one remake both failed a check); a call would cost 23. No call is owed: the take and its one remake both failed a check (kit/12, section 4); the manager is told and the order moved on.

## 3. The checks of kit/12, section 6, recorded for each kept file

Kept takes that ship: 298 source files of 130 rows; shipped files read: 1742 (two sets).

| Check | Recorded | Not recorded or not passed |
| --- | --- | --- |
| The take has its ledger row | 298 of 298 | none |
| The row has its record `audio/records/<id>.md` | 130 of 130 | none |
| The record holds a line for length, no clipping, not silent and the row's own kind (one, perf or loop) | 130 of 130 | none |
| The manifest says the shipped piece's machine checks are passed | 303 of 303 | none |
| The file that ships is read back from disk (decodes, length, sounds where its source does) | 1742 of 1742 | none |
| Loops: the join passes on the take | 13 of 13 | none |
| Loops: the join is proven on the file that ships, in both sets | 13 of 13 | none |
| Blind description by a tool on the record (`sounds-heard.json`) | 207 of 298 | fan.tick.take1.remake.wav, cigar.ash.piece1.note.wav, cigar.ash.piece2.note.remake.wav, cigar.ash.piece3.note.wav, peanut.ashtray.piece1.note.remake.wav, watch.button.piece1.note.wav, watch.button.piece1.note.remake.wav, menu.pick.piece1.wav, menu.pick.piece2.wav, menu.tap.piece1.wav, menu.tap.piece2.wav, menu.tap.piece3.wav, menu.tap.piece4.wav, shop.under.take1.wav, shop.under.take2.wav, shop.slide.piece1.wav, shop.slide.piece2.wav, shop.slide.piece3.wav, darts.board.piece1.wav, darts.board.piece2.wav, darts.board.piece3.wav, darts.board.piece4.wav, darts.wall.piece1.wav, darts.wall.piece2.wav, darts.wall.piece3.wav, darts.bounce.piece1.wav, darts.bounce.piece2.wav, ball.floor.piece1.wav, ball.floor.piece2.wav, ball.floor.piece3.wav, ball.floor.piece4.wav, ball.table.piece1.wav, ball.table.piece2.wav, ball.table.piece3.wav, ball.wall.piece1.wav, ball.wall.piece2.wav, ball.wall.piece3.wav, ball.head.piece1.wav, ball.head.piece2.wav, coins.break.take1.wav, coins.scatter.take1.wav, coins.scatter.take2.wav, coins.single.piece1.wav, coins.single.piece2.wav, coins.single.piece3.wav, camera.shot.take1.remake.wav, camera.shot.take2.wav, camera.charge.take1.wav, camera.print.piece1.wav, camera.print.piece2.wav, tape.buttons.piece1.wav, tape.buttons.piece2.wav, tape.buttons.piece3.wav, tape.buttons.piece4.wav, tape.hiss.take1.wav, spray.burst.piece1.wav, spray.burst.piece2.wav, spray.burst.piece3.wav, spray.stream.take1.wav, spray.shake.piece1.wav, spray.shake.piece2.wav, fire.ball.take1.wav, fire.ball.take2.wav, flare.strike.take1.wav, flare.burn.take1.wav, crackers.fuse.take1.wav, crackers.string.take1.wav, crackers.string.take2.wav, crackers.single.piece1.wav, crackers.single.piece2.wav, crackers.single.piece3.wav, rocket.skitter.take1.wav, ext.pin.piece1.wav, ext.pin.piece2.wav, ext.start.take1.wav, ext.blast.take1.wav, ext.end.take1.wav, ext.down.piece1.wav, ext.down.piece2.wav, clip.on.take1.wav, clip.buzz.take1.wav, clip.cut.take1.wav, clip.off.take1.wav, tonic.open.piece1.wav, tonic.open.piece2.wav, tonic.splash.take1.wav, tonic.splash.take2.wav, tonic.grow.take1.wav, tonic.grow.take2.wav, drop.can_floor.piece1.wav, drop.can_floor.piece2.wav |
| Voice: the speech-to-text check on the record (`words-heard.json`) | 568 of 568 | none |
| Voice: the timing check on the record | 568 of 568 recorded; 557 passed | not passed, shipped as they came (Decision B48): A3.16, A5.07, A9.11, A9.20, A10.30, A13.06, B6.04, C11.06, D1.13, D1.17, D1.157 |

- Takes that ship though their own ledger note names a check not passed, each passed by a road at no cost that the note or the row's record names: 15.
  - `bed.neon.take1.remake.wav`: failed check, not silent; format pcm_48000; account before 99992; charged by the API's header; the account dropped 0; kept bed.neon.take1.remake.wav; checks passed
  - `bed.radio_static.take1.remake.wav`: failed check, not silent; format pcm_48000; account before 98617; charged by the API's header; the account dropped 0; kept bed.radio_static.take1.remake.wav; checks passed
  - `money.drop.take1.wav`: check not passed: separate pieces; no cut of the take passes (the second cut at no cost found no fourth whole event at any silence from 0.3 s to 0.05 s: audio/records/money.drop.second-cut.md)
  - `money.drop.take1.remake.wav`: check not passed: separate pieces; whole events counted with no call (Dec 2, 2026, 6:23:31 AM MT; Decision B82): 4 of the 4 the row keeps: checks passed
  - `pour.stream.take1.remake.wav`: failed check, the loop's two ends; format pcm_48000; account before 97495; charged by the API's header; the account dropped 0; kept pour.stream.take1.remake.wav; check not passed: the loop's two ends; checked again with no call (Dec 2, 2026, 2:14:31 AM MT: cut
  - `beer.cap.take1.wav`: check not passed: the blind description (two of three fail, descriptions 2 and 3 name a can and the row must not be a can tab (before these three, three asked at once came back run together and unreadable past the words Opening a glass bottle and were asked ag
  - `cigar.ash.piece1.note.wav`: check not passed: ash: energy under 500 Hz + ash: no spike
  - `cigar.ash.piece2.note.remake.wav`: check not passed: ash: energy under 500 Hz + ash: no spike
  - `cigar.ash.piece3.note.wav`: check not passed: ash: no spike
  - `peanut.ashtray.piece1.note.remake.wav`: check not passed: peanut: one hit only
  - `dice.floor.take1.remake.wav`: failed check, one sound, no hole; format pcm_48000; account before 96553; charged by the API's header; the account dropped 309; kept dice.floor.take1.remake.wav; check not passed: one sound, no hole; checked again with no call (Dec 2, 2026, 1:48:13 AM MT: kit/
  - `dice.floor.take2.remake.wav`: failed check, one sound, no hole; format pcm_48000; account before 96244; charged by the API's header; the account dropped 0; kept dice.floor.take2.remake.wav; check not passed: one sound, no hole; checked again with no call (Dec 2, 2026, 1:48:13 AM MT: kit/ad
  - `watch.button.piece1.note.wav`: check not passed: watch: length
  - `watch.button.piece1.note.remake.wav`: check not passed: watch: length
  - `camera.shot.take1.remake.wav`: failed check, one sound, no hole; format pcm_48000; account before 91031; charged by the API's header; the account dropped 0; kept camera.shot.take1.remake.wav; checks passed
- Described with fewer than three answers: pour.stream.take1.remake.wav, dice.floor.take1.remake.wav, dice.floor.take2.remake.wav.

## 4. The ledger

- Rows (calls): 757. Credits charged, summed row by row: 22974. The last row's running total: 22974. They agree. Cap: 25000; at or under it.
- Rows that name a kept file: 755. Kept takes that ship and have no ledger row: 0.
- Credits to takes not kept (a take is kept if a file cut from it ships; kit/addenda/007, section 3.5), by the buying command's own count: 3623 of the 22974 spent, in 93 ledger rows.

## 5. The music lines

- `CREDITS.md` names 5 of the 5 shipped music files by title. The Credits page of the game is not this folder's and is not measured here: UNKNOWN.

## 6. The list of things to listen to first, as the manifest has it

385 entries. By their order:

- 3: a take the manager's written answer puts at the head of the list (kit/addenda/009, section 6, M28 and M30; Decision B43): `glass.tip.1`, `glass.tip.2`, `liquid.thrown.1`
- 1: a first take that ships in place of a remake bought on a description alone (kit/addenda/009, section 7, M26): `beer.cap.1`
- 46: a voice row held by its peak by more than 1 dB under mix.voiceLufs: not failed, not made again (Decision B50): `A6.01`, `A6.29`, `A7.07`, `A8.11`, `A9.03`, `A9.36`, `A10.37`, `A12.04`, `B2.15`, `B2.r01`, `B3.01`, `B6.04`, `B6.06`, `B6.r01`, `B12.16`, `C4.03`, `C6.07`, `C10.10`, `C14.07`, `D1.05`, `D1.15`, `D1.81`, `D1.82`, `D1.r01`, `D1.r03`, `D2.06`, `D2.37`, `D2.75`, `D2.81`, `D2.102`, `D2.104`, `D2.113`, `D3.14a`, `D5.01`, `E1.03`, `E1.05`, `E1.07`, `E1.21`, `E5.01`, `E9.03`, `G1.02`, `G2.06`, `G3.20`, `G4.08`, `H1.01`, `H1.15`
- 21: a row passed by a no-cost road, or a piece flagged by a measure: `cards.deal.5`, `cards.slide.4`, `money.drop.4`, `money.roll.2`, `money.roll.3`, `table.knock.2`, `table.knock.3`, `table.knock.4`, `pour.stream`, `pour.glug.2`, `beer.down.2`, `lighter.strike.1`, `lighter.miss.2`, `cigar.draw.1`, `peanut.bowl.2`, `dice.floor.1`, `dice.floor.2`, `coins.single.3`, `tape.hiss`, `crackers.single.1`, `crackers.single.2`
- 3: two of three blind descriptions name something in must_not: `cards.pickup.2`, `cards.pickup.3`, `money.jacket.1`
- 35: a voice row not failed, heard with another word by the speech-to-text check (kit/addenda/009, section 5, M24): `A1.01`, `A1.02`, `A4.07`, `A5.07`, `A5.08`, `A5.09`, `A6.05`, `A6.12`, `A6.18`, `A8.03`, `A9.07`, `A9.22`, `A10.22a`, `A10.23`, `A10.30`, `A13.01`, `B5.02`, `B5.04`, `B7.17`, `B9.05`, `B9.06`, `B12.14`, `C9.04`, `C10.05`, `D1.157`, `D2.02`, `D2.04`, `D2.10`, `D2.36`, `D2.64`, `D2.67`, `D3.07`, `E1.06`, `E4.08`, `G4.16`
- 1: a bed listed for its level: the list's number for it changed by the manager's call M42; no file changed: `bed.room_tone`
- 68: the blind descriptions only miss the thing in sounds_like (one line a row): `bed.fan_motor`, `neon.flicker.1`, `bed.street`, `bed.radio_static`, `cards.riffle.2`, `cards.deal.1`, `cards.toss.2`, `cards.flip.1`, `cards.pickup.1`, `cards.slide.1`, `cards.floor`, `money.push.1`, `money.drop.1`, `money.rake.1`, `money.roll.1`, `money.handle.1`, `money.jacket.2`, `table.knock.1`, `keys.drop.1`, `keys.handle.1`, `table.slap.1`, `card.ranking.1`, `glass.down_felt.1`, `glass.down_wood.1`, `glass.clink.1`, `pour.short.2`, `pour.glug.1`, `pour.end.1`, `pour.overflow`, `bottle.down.2`, `beer.crate.1`, `beer.down.1`, `glass.bounce.1`, `liquid.thrown.2`, `lighter.open.2`, `lighter.strike.2`, `lighter.miss.1`, `lighter.flame`, `cigar.draw.2`, `cigar.cut.1`, `peanut.crack.1`, `peanut.bowl.1`, `peanut.crunch.1`, `peanut.head.1`, `peanut.leather.1`, `peanut.plop.1`, `peanut.ashtray.2`, `peanut.land.1`, `dice.roll.2`, `dice.shake.1`, `lamp.chain.1`, `lamp.swing`, `chair.creak.1`, `chair.scrape.1`, `cloth.leather.1`, `cloth.wool.1`, `cloth.satin.1`, `beads.click.1`, `felt.brush.1`, `drop.felt.1`, `drop.metal_floor.1`, `drop.plastic_floor.1`, `drop.wall.1`, `hit.slap.1`, `hit.pat.1`, `hit.head_pat.1`, `hit.body.1`, `hair.ruffle.1`
- 204: a voice row named by the timing check alone: not failed, not made again (kit/addenda/009, section 4; Decision B48): `A1.10`, `A2.07`, `A3.01`, `A3.02`, `A3.16`, `A3.19`, `A4.09`, `A5.05`, `A5.13`, `A5.15`, `A5.16`, `A5.21`, `A5.24`, `A5.26`, `A5.33`, `A6.04`, `A6.07`, `A6.22`, `A6.23`, `A6.33`, `A6.38`, `A6.45`, `A6.54`, `A6.56`, `A6.64`, `A6.70`, `A6.76`, `A6.79`, `A6.82`, `A7.05`, `A7.11`, `A7.14`, `A7.19`, `A7.21`, `A8.10`, `A8.12`, `A8.13`, `A9.01`, `A9.05`, `A9.11`, `A9.20`, `A9.24`, `A9.25`, `A9.26`, `A9.28`, `A9.29`, `A9.30`, `A9.31`, `A9.33`, `A9.34`, `A10.08`, `A10.13`, `A10.20`, `A10.22`, `A10.27`, `A10.35`, `A10.38`, `A10.39`, `A11.11`, `A12.09`, `A13.04`, `A13.06`, `A13.08a`, `B1.03`, `B1.06`, `B1.09`, `B1.10`, `B1.11`, `B2.03`, `B2.04`, `B2.13`, `B3.07`, `B5.07`, `B6.01`, `B6.08`, `B7.07`, `B8.11`, `B9.07`, `B11.05`, `B12.06`, `B12.09`, `B12.10`, `B12.12`, `B12.13`, `B12.19`, `B13.05`, `C2.05`, `C2.09`, `C2.10`, `C3.09`, `C5.02`, `C5.05`, `C6.04`, `C6.11`, `C6.24`, `C7.02`, `C7.05`, `C8.07`, `C10.01`, `C10.06`, `C10.06a`, `C10.11`, `C11.01`, `C11.05`, `C11.06`, `C11.08`, `C11.14`, `C14.02`, `C14.03`, `C14.04`, `C15.03`, `C15.05`, `D1.01`, `D1.02`, `D1.03`, `D1.04`, `D1.07`, `D1.09`, `D1.10`, `D1.11`, `D1.13`, `D1.14`, `D1.17`, `D1.19`, `D1.21`, `D1.22`, `D1.42`, `D1.46`, `D1.105`, `D1.106`, `D1.107`, `D1.124`, `D1.125`, `D1.150`, `D1.156`, `D2.08`, `D2.12`, `D2.30`, `D2.31`, `D2.32`, `D2.33`, `D2.34`, `D2.38`, `D2.41`, `D2.57`, `D2.58`, `D2.60`, `D2.66`, `D2.69`, `D2.71`, `D2.73`, `D2.76`, `D2.78`, `D2.80`, `D2.82`, `D2.83`, `D2.99`, `D2.101`, `D2.108`, `D2.110`, `D3.08`, `D3.27`, `D4.02`, `D5.05a`, `D5.08`, `D5.08a`, `E1.08`, `E1.10`, `E1.12`, `E2.02`, `E3.02`, `E4.06`, `E4.09`, `E5.02`, `E5.04`, `E5.09`, `E8.06`, `E9.01`, `G2.07`, `G3.01`, `G3.07`, `G3.15`, `G3.17`, `G3.22`, `G4.01`, `G4.02`, `G4.13`, `G4.14`, `G4.15`, `G4.17`, `G4.20`, `G4.22`, `G4.23`, `G5.03`, `G5.04`, `G5.05`, `G5.06`, `G5.13`, `G5.17`, `H1.03`, `H1.05`, `H1.08`, `H1.09`, `H1.12`
- 3: a voice row passed, a breath syllable heard where it asks for a wordless sound (Decision B39): `A6.66`, `A7.09`, `C4.05`

