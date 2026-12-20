# B14803 | Which core grip checks have used the actual thing?

Evidence inventory, not a phase grade. No row lacks all evidence. The only ordinary grip with **neither hand taking the intended item in the real scripted loop** is ranking card. Both mouse pickups work, but those controls end before use or return. Left beer also missed in that loop. The lamp is a separate room interaction, with right mouse evidence and left test code but no left measurement in the three retained reports.

## Stock scope and reading key

- B14794 94cf32873: config/showcase.json:1126–1155; kit/03-METHOD.md:120–126; kit/07-QUALITY-BAR.md:41; kit/08-BUILD-ORDER.md:101,114–121. tools/lib/gate3.mjs:619–624,686 assigns first 14 to Phase 4, last 3 to Phase 6. No replacement thresholds: 4 mm skin, 8 mm thumb seat, 0.12 s blend, 2 mm rest; reach/grab/use/put every tick, no entry into table or other things, both hands and head mutually clear. Grip-loop evidence does not establish every move in all three input modes.
- A = B14783 on B14780. Stock hands.json reports all 17 on right. Except fan and chain, all are scripted surrogate **look** fixtures at seed 11, aim (0.05,0.20), zero final XZ error after 30 additional ticks not individually checked. Single lacks flatHalf and differs in dimensions; roll lacks rollHalf. Other 13 matched shape fields on that fixture, not a real game release. See tools/lib/gate-hands.ts:75–155. Stock tests/hands.b12367-grips.test.ts defines both sides but tests/grip-loop.ts:20–51 uses fixtures for ordinary controller rows. Stock code ≠ retained execution.
- S = B14792 NIGHT on B14780, real game scripted fingersOnly, inspected while lifted, put, rest +180 ticks. Cells are **held ticks / minimum head clearance mm / final aim error mm**, not marks. Head is minimum for either hand during the loop; no measured head or felt failures. H = first negative hands clearance tick, P = additional other-object proxy only, not verified penetration. A dash means no valid held return. Wrist, tips and knuckles versus a head sphere (src/hands/bench.ts:64–85) and S reachOf checks cannot establish every part clear of every other thing. Positive head gap on a miss is approach only.
- M = B14799 DRINK on B14794, live desktop, actual side, through paid ante. Measures release and post-sleep drift, not the scripted return test. B14780 and B14794 have identical gate-hands, grip-routes and config; mouse source changed. No old result is claimed rerun.

## Phase 4

| Core | Left | Right | What was measured / still missing |
|---|---|---|---|
| card fan | S 357 / 215.478 / 0 P | S 348 / 241.098 / 0 P | Supporting hand opposite pull; all five back within 2 mm, 0 here is pulled card only. A right real read, 805 card checks, 5 returns. No simultaneous showdown-turn/contact proof. |
| single card | S 166 / 241.098 / 0 P | S 168 / 215.478 / 0 P | Genuine pull from opposite fan. P1229 is reaching into the fan row. Direct take from full row unsupported, not equivalent; no live trade measured here. |
| banded stack | S 142 / 365.465 / 0 P | S 152 / 335.293 / 0 P | Neighbor stacks. M subsequent left ante checks payment, not stack contact throughout. |
| roll | S 136 / 349.680 / 0 P | S 135 / 335.293 / 0 P | Stacks/ashtray. No break or wager contact trace. |
| whiskey glass | S 160 / 346.899 / 48.783 H267 | S 156 / 347.073 / 61.006 | Free release then shove. M details below. Stock hands.qa5-scripted-whiskey.test.ts:60–81,116–140 checks right sip/clearance, not complete held contact plus put. |
| whiskey bottle | S 180 / 349.287 / 48.783 | S 170 / 352.196 / 15.317 | Both shoved after rest. No integrated tilt/pour check. |
| beer bottle | S 0 / 331.158 / — | S 158 / 302.315 / 48.783 H729 | Real case, left empty look 776; right shove. M retakes both. No contact trace through cap removal. |
| bottle opener | S 160 / 293.905 / 0 | S 168 / 239.783 / 0 H292 | Aim (−0.12,0.39). Stock hands.mouse-beer.test.ts:173 onward uses cap, not full contact proof. |
| lighter | S 153 / 332.375 / 0 P | S 142 / 342.855 / 0 P | Bottle proxy. Stock hands.scripted-card.test.ts:64–102 checks actual delivered lighter squeeze, not both-side depth/seat/return. |
| peanut | S 136 / 327.688 / 0 H696 | S 136 / 339.037 / 0 P | Corrected mouse setup, glass proxy. No eat/throw trace. |
| dice | S 136 / 342.855 / 0.643 P | S 136 / 347.073 / 0.643 | One real die. Left rank proxy. Not a roll or throw. |
| car keys | S 141 / 377.610 / 0 P | S 158 / 342.545 / 0 P | Adjacent money. No stake event checked with contact. |
| lamp chain | No retained L measurement | A mouse 29 / 249.100 / 0 | Actual 55 mm pull, one toggle, release; error is extension, not lamp XZ. Both-side measureChain defined in hands.b12367-grips.test.ts:12; no scripted table take. |
| ranking card | S 0 / 368.099 / — | S 0 / 368.098 / — | Wrong house at 93 both. CENTRE mouse L130/R128 rank with 0 pre-grab motion; no full head/contact/return on those controls. |

## Phase 6

| Core | Left | Right | What was measured / still missing |
|---|---|---|---|
| house card | S 142 / 359.128 / 0 | S 142 / 357.214 / 0 | Inspection only. Stock held-left/right tap checks menu state. Missing mirrored live use plus all checks together. |
| cigar | S 135 / 337.822 / 0 H605 | S 135 / 342.751 / 0 P | Mouse obtained actual box cigar; glass proxy. No lighting, cutting or smoking during these holds. |
| cigar cutter | S 162 / 190.479 / 0 H279 | S 155 / 242.226 / 0 | Aim (0.12,0.39). No actual cut in this evidence set. |

## Release is not return

S ordinary aim = starting XZ unless noted. At free original drink spots, all five acquired targets rest first then receive an empty-hand push (glass L291/R284, whiskey L328/R316, beer R913). The alternate (0.065,0.46) was not free. M six free releases instead show 0 mm movement from first sleep through the $10 ante; glass R already 2.754 mm off home at release, L leaned 0.0001 mm. Unleaned L glass actually released over house and relocated 192.822 mm before sleep, not a free-target shove. M minimum head mm L/R: glass 267.167/282.670, whiskey 164.697/277.874, beer 260.737/235.657. M L whiskey hand overlap begins 667, worst −10.926 mm at 668 while wrist centres 200.952 mm apart. No inference of a pour or sip. M is not an all-object clearance or lag test.

## Independent next steps, not played here

1. Largest missing actual hold: L mouse ranking **read and return** into a normal ante. Take the successful centre/Tab path (tests/hands.mouse-readhand.test.ts:65–105), then KeyF on/off twice, carry +80/+50 mm XZ, release per tests/hands.readcard-way.test.ts:58–123. That test measures depth and release, not both-hand clearance, seat and final home. Track every tick to unoccupied ranking home, not cursor or release point (src/hands/sources/mouse.ts:4473–4482; tests/table.rankingput.test.ts:149), then the ordinary stack drag of tests/hands.mouse-drag-ante.test.ts. Not a retry of scripted wrong pickup or a help-card fold.
2. Exact independent build-engineer gap: **right holds house, left selects and backs out**, no purchase. Mirror tests/hands.scripted-card.test.ts:111–128 positive portion only. Live 1987 fingersOnly: take house_card R, look R, wait 0.4 s, tap_card L target {item:"lighter"}, tap_card L target "back", put R [0.005,0.286], rest R. Require physical card.pick → tile:lighter → back → card.put, no orders/spend, no skips, actual held ID, unmodified contact/clearance and final pose after sleep. src/hands/sources/scripted.ts:456–462 and scripted-card.ts:45–82 require the free hand, not the holder. No matching mirrored joint-use row found in audited tests/reports. S only looked. No new tries on prior negatives.

## Reproduce the evidence lookup

Read deliver/looks under each listed proof commit. A: 75946b86a34637e9aa38f2f6366acf81191fa806 B14783/{hands.json,shape-check.jsonl,coverage.md}. S: b72a4e8ceed4fc019d2fc463e3779ef4d97e58b1 B14792/night3.log, NIGHT JSON excluding open=true, use fan object for pulled cards and reverse side for supporting hand. M: a3695c41fdb74f0ec675cec62d8f09fa17deb832 B14799/drink2d.log and drink3d.log (DRINK, stay=true control only in latter). Initial negatives remain at those tips. Source references above are B14794 read-only; no test, render or game run for B14803.
