# The buy menu's rows, read before they are bought

Written Dec 2, 2026, 1:26:39 PM MT by `node pipeline/sound/shop-risk.mjs`. No call was made, no credential was read, nothing was bought, and `sound/sounds.json` was not changed: the build does not edit it. Nobody in the build can hear.

What is what:

- MEASURED: every count of the history (rows, calls, failed checks, remakes, no-cost roads), read from `audio/LEDGER.csv` and the records in `audio/records/`; every length and every cost of a call, worked out by the buyer's own code (`callSecondsAt` of `pipeline/sound/lib/pieces.mjs`) at the measured price.
- The price: 11.04 credits a second, MEASURED on the calls already made (the stated price is 40). A call costs its seconds times that, rounded up.
- The columns "Risk" and "Why" are a READING of the row's own words by the sound owner, by the rules under the table. It is not a measure. Whether a call trips a check is UNKNOWN until it is made.

## What the rows already bought show (MEASURED)

The history is the 88 rows bought before the shop; a call for a row of the shop is not counted here, so this paper does not change as the shop is bought. A new take bought on a note from Brandon (kit/addenda/012, M56) is not counted either: it is held to pass marks of its own. A "failed" call is one whose note in the ledger names a check not passed at its first reading. A "no-cost road" is a second reading or cut of a take already bought, with no call.

| Kind | Bought rows | Calls | Calls that failed a check at first (which) | Rows with a remake (for which check) | Rows with a no-cost road |
| --- | --- | --- | --- | --- | --- |
| perf: one event a call, one sound | 26 | 80 | 0 (none) | 0: none | 0: none |
| perf: one event a call, several sounds | 31 | 89 | 0 (none) | 0: none | 1: `table.knock` (M29: 3 of its 4 calls held more events than asked; cut at no cost) |
| perf: one event a call, two events | 2 | 6 | 0 (none) | 0: none | 0: none |
| one | 20 | 38 | 6 (one sound, no hole: 6) | 3: `glass.tip` (the manager's answer M28 (the loudest sound came late; not a check at buying)); `beer.cap` (one sound, no hole; the blind description (bought before M25; a description buys no remake now)); `dice.floor` (one sound, no hole) | 1: `dice.floor` (one sound, no hole) |
| loop | 7 | 10 | 4 (not silent: 2; the loop's two ends: 2) | 3: `bed.neon` (not silent (by the old bound of -30 dB; the bound is -45 dB now, M13, and both first takes pass it)); `bed.radio_static` (not silent (by the old bound of -30 dB; the bound is -45 dB now, M13, and both first takes pass it)); `pour.stream` (the loop's two ends) | 1: `pour.stream` (the loop's two ends) |

- A `perf` row of the shop is bought one event a call (Decision B19), so the first three lines are its history. Before B19, 8 `perf` rows were bought as whole takes (16 calls: `fan.tick`, `cards.deal`, `cards.toss`, `cards.flip`, `cards.pickup`, `cards.slide`, `money.push`, `money.drop`) and 13 of those calls failed `separate pieces`. No row of the shop is bought that way, so that check is not in the table below.
- Retried after a call that kept no file: `glass.smash` (the answer came back, then the command stopped on the account read, HTTP 429; the command was mended at 1:35 AM MT). One charge of 28 credits kept no file.
- All 239 sound calls of the ledger for rows that are not of the shop, by the check their note names as not passed at first: separate pieces 13; not silent 2; the loop's two ends 2; one sound, no hole 6. No note names the length, the channels or clipping. `not silent` failed by a bound that is no longer the bound (-30 dB then, -45 dB now, M13).
- A blind description fails no take and buys no remake (addendum 009, section 6, M25). It is not a risk of credits.

## The 44 rows, the worse risk first

"Calls" is calls times credits a call. "A remake adds" is the credits if each call the reading names is remade once (one remake a call is the most the kit allows). Where a no-cost road stands before the remake, it says so: the road costs nothing.

| # | Row | Kind, length | Calls | Bought rows of its kind | Risk | The check | Why (the row's own words against the history) | A remake adds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `crackers.string` | one, 4 s, 2 takes | 2 x 45 = 90 | 20 rows, 38 calls; 5 of the rows 4 s and more | likely | one sound, no hole | the words ask for "one last straggler" after the string: one late crack after a quiet is what this check reads as a second sound (`dice.floor`). The no-cost road would trim away the straggler the row asks for, so it does not mend this row | 90 |
| 2 | `coins.scatter` | one, 4 s, 2 takes | 2 x 45 = 90 | 20 rows, 38 calls; 5 of the rows 4 s and more | likely | one sound, no hole | the words end on "a few spinning and settling": single late ticks after a quiet, the shape of `dice.floor` (holes of 1.11 to 1.43 s in all four calls). The no-cost road of addendum 008, section 3.2, trims a stray tick after the main sound and passed three of those four | 90 (0 if the no-cost road passes) |
| 3 | `tonic.splash` | one, 3 s, 2 takes | 2 x 34 = 68 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | likely | one sound, no hole | "a few short splashes" in 3 s: short sounds apart in time; a quiet of more than 0.75 s between two fails (`beer.cap`) | 68 |
| 4 | `clip.cut` | loop, 6 s, 1 take | 1 x 67 = 67 | 7 rows, 10 calls; 2 of the rows under 10 s | likely | the loop's two ends | the words ask for a level that moves ("the buzz loading down"); the two ends must lie within 1 dB. The one bought loop that is not a steady hum or hiss, `pour.stream`, failed on take and remake (2.24 and 2.97 dB) and passed by the no-cost road of addendum 008, section 3.3 | 67 (0 if the no-cost road passes) |
| 5 | `tape.load` | one, 3 s, 1 take | 1 x 34 = 34 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | likely | one sound, no hole | three short sounds in 3 s (door opened, cassette dropped in, door shut), each with a quiet before the next: the shape of `beer.cap` (a hiss, then the cap landing: holes of 0.86 and 0.99 s against 0.75 s) | 34 |
| 6 | `flare.burn` | loop, 10 s, 1 take | 1 x 111 = 111 | 7 rows, 10 calls; 5 of the rows 10 s and more | may | the loop's two ends | "with small sputters": a sputter in the first or the last second moves that end's level (`pour.stream`: 2.24 and 2.97 dB against 1 dB). The no-cost road of addendum 008, section 3.3, stands before a remake | 111 (0 if the no-cost road passes) |
| 7 | `camera.shot` | one, 3 s, 2 takes | 2 x 34 = 68 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | two short sounds (clack, pop), "then" a lasting one (the motor): a quiet of more than 0.75 s before the motor fails | 68 |
| 8 | `rocket.launch` | one, 3 s, 2 takes | 2 x 34 = 68 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | a lasting hiss and whistle, "then one sharp pop": a quiet of more than 0.75 s before the pop fails | 68 |
| 9 | `tonic.grow` | one, 3 s, 2 takes | 2 x 34 = 68 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | two sounds joined by "then" (a fizz for one second, then a rustle): a quiet of more than 0.75 s between them fails | 68 |
| 10 | `menu.pick` | perf, several sounds; row 3 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | may | one sound, no hole | each call (1.5 s) asks for two sounds with a quiet between (picked up, laid back down): the shape of `beer.cap`, in a shorter call. No bought call of this kind failed | 34 |
| 11 | `flare.strike` | one, 3 s, 1 take | 1 x 34 = 34 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | "a scratch, then igniting": a quiet of more than 0.75 s between the scratch and the rush fails | 34 |
| 12 | `coins.break` | one, 3 s, 1 take | 1 x 34 = 34 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | a crack on the table edge, then coins sliding out: late single coins after a quiet read as a second sound (`dice.floor`) | 34 (0 if the no-cost road passes) |
| 13 | `rocket.skitter` | one, 3 s, 1 take | 1 x 34 = 34 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | may | one sound, no hole | knocks along a wall "before popping": a late pop after a quiet reads as a second sound (`dice.floor`) | 34 (0 if the no-cost road passes) |
| 14 | `spray.burst` | perf, several sounds; row 5 s, keeps 3; a call 1.5 s | 3 x 17 = 51 | 31 rows, 89 calls; 36 of the calls at 1.5 s | may | no check trips: a count in the words | each call asks for "two short bursts". `table.knock` asked for two knocks and three of its four calls held three (M29): no check failed, the measure found it later, and the cut at no cost needed the manager's word and the row's name in `pipeline/sound/piece-cuts.json` | 0 (no check trips; no remake is owed) |
| 15 | `tape.hiss` | loop, 10 s, 1 take | 1 x 111 = 111 | 7 rows, 10 calls; 5 of the rows 10 s and more | not seen | the loop's two ends | a steady hiss or buzz. The six bought loops of a steady hum or hiss passed this check at their first take (0.14 to 0.69 dB apart in every reading on record) | 0 looked for |
| 16 | `ext.blast` | loop, 8 s, 1 take | 1 x 89 = 89 | 7 rows, 10 calls; 2 of the rows under 10 s | not seen | the loop's two ends | a steady hiss or buzz. The six bought loops of a steady hum or hiss passed this check at their first take (0.14 to 0.69 dB apart in every reading on record) | 0 looked for |
| 17 | `clip.buzz` | loop, 8 s, 1 take | 1 x 89 = 89 | 7 rows, 10 calls; 2 of the rows under 10 s | not seen | the loop's two ends | a steady hiss or buzz. The six bought loops of a steady hum or hiss passed this check at their first take (0.14 to 0.69 dB apart in every reading on record) | 0 looked for |
| 18 | `shop.under` | one, 2.5 s, 2 takes | 2 x 28 = 56 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; the words name one lasting sound or one event | 0 looked for |
| 19 | `shop.slide` | perf, several sounds; row 5 s, keeps 3; a call 1.5 s | 3 x 17 = 51 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 20 | `darts.board` | perf, one sound; row 5 s, keeps 4; a call 1 s | 4 x 12 = 48 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 21 | `ball.floor` | perf, one sound; row 5 s, keeps 4; a call 1 s | 4 x 12 = 48 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 22 | `tape.buttons` | perf, one sound; row 5 s, keeps 4; a call 1 s | 4 x 12 = 48 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 23 | `fire.ball` | one, 2 s, 2 takes | 2 x 23 = 46 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; the words name one lasting sound or one event | 0 looked for |
| 24 | `spray.stream` | loop, 4 s, 1 take | 1 x 45 = 45 | 7 rows, 10 calls; 2 of the rows under 10 s | not seen | the loop's two ends | a steady hiss or buzz. The six bought loops of a steady hum or hiss passed this check at their first take (0.14 to 0.69 dB apart in every reading on record). At 4 s it is shorter than any loop bought so far (the shortest is `lighter.flame`, 6 s): how a loop that short comes back is UNKNOWN | 0 looked for |
| 25 | `darts.wall` | perf, one sound; row 4 s, keeps 3; a call 1 s | 3 x 12 = 36 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 26 | `ball.table` | perf, one sound; row 4 s, keeps 3; a call 1 s | 3 x 12 = 36 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 27 | `ball.wall` | perf, one sound; row 4 s, keeps 3; a call 1 s | 3 x 12 = 36 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 28 | `coins.single` | perf, two events; row 4 s, keeps 3; a call 1 s | 3 x 12 = 36 | 2 rows, 6 calls; 6 of the calls at 1 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 6 calls of this kind failed | 0 looked for |
| 29 | `crackers.single` | perf, one sound; row 4 s, keeps 3; a call 1 s | 3 x 12 = 36 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 30 | `darts.bounce` | perf, several sounds; row 4 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 31 | `camera.charge` | one, 3 s, 1 take | 1 x 34 = 34 | 20 rows, 38 calls; 11 of the rows 2.5 to 3 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; the words name one lasting sound or one event | 0 looked for |
| 32 | `camera.print` | perf, several sounds; row 3 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 33 | `spray.shake` | perf, several sounds; row 3 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 34 | `ext.pin` | perf, several sounds; row 3 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 35 | `tonic.open` | perf, several sounds; row 3 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 36 | `drop.can_floor` | perf, several sounds; row 4 s, keeps 2; a call 1.5 s | 2 x 17 = 34 | 31 rows, 89 calls; 36 of the calls at 1.5 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; 0 of 89 calls of this kind failed | 0 looked for |
| 37 | `menu.tap` | perf, one sound; row 4 s, keeps 4; a call 0.5 s | 4 x 6 = 24 | 26 rows, 80 calls; 3 of the calls at 0.5 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 38 | `ball.head` | perf, one sound; row 3 s, keeps 2; a call 1 s | 2 x 12 = 24 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 39 | `ext.down` | perf, one sound; row 3 s, keeps 2; a call 1 s | 2 x 12 = 24 | 26 rows, 80 calls; 77 of the calls at 1 s | not seen | one event | nothing in the words is like what tripped a check before; 0 of 80 calls of this kind failed | 0 looked for |
| 40 | `crackers.fuse` | one, 2 s, 1 take | 1 x 23 = 23 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; the words name one lasting sound or one event | 0 looked for |
| 41 | `ext.start` | one, 1.5 s, 1 take | 1 x 17 = 17 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | the squeeze and the blast it starts, in a take of 1.5 s: two sounds that touch | 0 looked for |
| 42 | `ext.end` | one, 1.5 s, 1 take | 1 x 17 = 17 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | nothing in the words is like what tripped a check before; the words name one lasting sound or one event | 0 looked for |
| 43 | `clip.on` | one, 1.5 s, 1 take | 1 x 17 = 17 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | a click and the buzz it starts, in a take of 1.5 s: two sounds that touch | 0 looked for |
| 44 | `clip.off` | one, 1 s, 1 take | 1 x 12 = 12 | 20 rows, 38 calls; 4 of the rows up to 2 s | not seen | one sound, no hole | the buzz and the click that stops it, in a take of 1 s: two sounds that touch | 0 looked for |

## The sums (MEASURED from the table)

- The 44 rows: 87 calls, 2058 credits.
- "likely": 5 rows; a remake of each call named adds 349 credits.
- "may": 9 rows; a remake of each call named adds 451 credits.
- "not seen": 30 rows; nothing looked for.
- Both together: 800 credits on top of 2058, so 2858. If every one of the 87 calls were remade once: 2058 more, 4116 in all.

## The rules of the reading

- likely: the row's words ask for the thing that tripped a check in a bought row of the same kind. For a `one` row: two or more short sounds with a quiet between them, or single late ticks at the end (`one sound, no hole`: a silence longer than 0.75 s between two sounding parts fails; silence is 40 dB under the take's own peak). For a loop: a level that moves (`the loop's two ends`: the first and the last second within 1 dB).
- may: the words join two sounds by "then" or "before" where one of them lasts, or hold a count, or ask for small uneven events inside a loop. Bought rows with such words passed (`pour.overflow`, `liquid.thrown`, `beer.smash`, `lamp.swing` with a hole of 0.58 s) and failed (`beer.cap`).
- not seen: one lasting sound or one event. Nothing of this kind tripped a check.
- What the reading cannot see: whether the service makes what the words ask. `pour.stream` asked for "a steady thin stream" and its ends lay 2.24 and 2.97 dB apart.

## What is done at a failed check (kit/12-SOUND.md, sections 4 to 6; addendum 008; the manager's call M16; Decisions B20 and B22)

- A take that fails only a check of its shape (`one sound, no hole`, `the loop's two ends`) buys no remake at once (M16). The check tries its own road at no cost first: a stray tick after the main sound is trimmed with the tail (addendum 008, section 3.2); a loop is tried on its longest level stretch, crossfaded (section 3.3).
- Where the road passes, the take passes and nothing more is bought. Where the loop's road finds no cut, the ledger's note says "no cut of the take passes" and the one remake is due.
- A `one` take with a hole and no stray tick is held and the order moves on (`pipeline/sound/lib/shape.mjs`). By B22 two roads at no cost come first: the row's own number in `pipeline/sound/one-silence.json` (only where `sounds_like` names more than one sound, the one hole is no longer than 1.5 s and the blind description misses nothing), or a cut at the hole. Each needs the lead's word. Only if both fail is the one remake bought.
- So "A remake adds" in the table is the most a row can add: the one remake of each named call, where no road at no cost mends it. No second remake: the row goes to the lead with its measure.
- The words of a row are not changed by the build. A row whose words ask for what a check forbids is a question for the manager.
