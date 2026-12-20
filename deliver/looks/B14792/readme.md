# B14792 | Night grip loops

Base for both public branches: 802f114e207b3ee382032ad9355de4de2dd112cf. Runs are on detached e3d4a7570ba19a99133d120d137a8199e99e67ba plus only tests/seat-grip-loop/night.test.ts. The command lines, local commit IDs and tree IDs are in each log. No product edits, purchase presses, inventory changes, manual wrist adjustments or play moves submitted. The verified reference copy, not the originals, was used.

## Initial checks

- night1.log: 822783132c811fe7d334e845dc2b8bd6c4204e98 applied locally as 5db46c70. Priority six, 3/6. Both house cards and right cutter green. Left cutter hands cross from tick 279. Actual cigar from box: left hands cross at 605 and glass.You proxy from 607; right glass.You proxy from 600.
- night2.log: 117db5b37980722a5a48c194cbcc7445ead5e884 applied locally as 739e1573. Only the 24 additional cases selected, 2/24 green (left opener, right die). Six prior rows filtered, not disabled. Initial full-project tsc lacked sparse imports (tsc.log); after including the imported three TS files and PARTS.json, npm run typecheck passed (tsc2.log).
- Read NIGHT lines as millimetres, ticks and IDs. Standard checks are head, hands, felt, expected actual core, full blend, depth, thumb, scripted lift for inspection and return to intended X/Z after release and 180 settling ticks. Additional strict other-object check uses wrist, knuckle and tip spheres against reachOf for other table objects, not triangle meshes. A proxy hit is a diagnostic, not visual proof. Arm distance is measured, not included in hands.checks.
- All measured reaches use scriptedHands with fingersOnly and the game's tablePort in night.later, seed 1987. The normal playerHands plays the ante in dealt setups. For cigar, beer and peanut the normal mouse obtains the item from the actual container before scripted measurement; acquisition is not a measured grip loop. The original peanut setup ended away rather than on the felt; not evidence of a pickup failure. A full dealt row is exposed as the fan, not five loose targets (src/hands/table-port.ts, grabbableBy).

## Final run: night3.log and types3.log

Public 06e8f0bb9d0f1c3f52b6153ced904954645538e1, test blob 1629097e52d26e208349852a79d0b3b0fbd2f628 applied privately as 7cd24d56. Typecheck passed. Strict result 7/38 green, 31 red. Two greens are mouse pickup controls only. Of 36 scripted loops, 31 obtained the intended grip, 5 fully green, 13 red only on extra other-object proxy. No head or felt failures; no skin, thumb or blend failures on acquired targets (max 3.890 mm, 6.228 mm, 6 ticks; supporting fan max thumb 7.333 mm). 27/36 exceeded the diagnostic shoulder estimate by >2 mm at some tick; no claim of anatomical reach. Use means lifted inspection, not lighting, cutting, drinking or other item-specific acts.

First ticks below are world ticks, not offsets. P = additional proxy only unless paired with another failure. H = actual hands clearance failure, tick and minimum mm. For multiple failures see errors in NIGHT for each onset. Every row except the mouse control uses scripted reach, including after mouse setup.

| Target / source | Left | Right |
|---|---|---|
| House / scripted | pass | pass |
| Cutter / scripted | H279 −14.155 put | pass |
| Cigar / mouse then scripted | H605 −11.053 take, glass proxy 607 | P600 glass |
| Fan then pull / playerHands then scripted, side = pulling hand | P1229 fan hand vs card.3 | P1229 fan hand vs card.3 |
| Single direct / playerHands then scripted | empty look 1262 | H1217 −12.322; empty 1262 |
| Stack / scripted | P91 stacks | P104 stacks |
| Roll / scripted | P78 stack | P85 ashtray |
| Keys / scripted | P87 stack | P99 stack |
| Glass / scripted | H267 −0.986; moved 291 | moved 284 |
| Whiskey bottle / scripted | stack proxy 123; moved 328 | moved 316 |
| Beer / mouse then scripted | stack proxy 724; empty 776 | H729 −20.262; moved 913 |
| Opener / scripted | pass | H292 −18.520 |
| Lighter / scripted | P92 bottle | P82 bottle |
| Peanut / corrected mouse then scripted | H696 −34.330; glass proxy 698 | P693 glass |
| Die / scripted | P103 ranking | pass |
| Ranking / scripted | house proxy 82, wrong 93 | house proxy 82, wrong 93 |
| Ranking / mouse | pass 130 | pass 128 |
| Alternate glass / scripted | H266 −3.067; off 273 | off 264 |
| Alternate bottle / scripted | stack proxy 123; moved 315 | moved 303 |

## Owner split

- Hand motion: prioritize the supported H rows, not the full-row direct negative. The real cigar and cutter both lift and return even in their failing runs. A proxy alone does not establish penetration. Fan hand vs card.3 occurs reaching into the very row being taken. Both fan loops hold 5 then 4, inspect the single (grab 1334/1344), return all five within 2 mm. Direct individual pickup from a full row is unsupported; beer left did not grab in this setup and is not shown impossible.
- Scripted targeting: same starting ranking centre (0,0.7404,0.161), 10 mm footprint gap, centre 62.5 mm clear of house. CENTRE follows hands.mouse-readhand with no fold. Both mouse picks take ranking without pre-grab movement. Thus separately selectable, not a shared point; not a rendered visibility test. Script targets that centre but the grip travels via the house side; rank moves first at 82/81, displaced 4.908/18.882 mm by wrong pickup at 93. Post-step distances are not the pre-pick candidate ordering.
- Withdrawal: at release, freePlaceNear returns the exact original target for glass, whiskey bottle and right beer, nearest gaps 72.261/9.217/6.782 mm. All release within 0.001 mm and sleep before moving. Glass release/rest L277/277 R264/264; whiskey L314/319 R296/301; beer R899/904. First >2 mm ticks above all have non-null byX/byZ (src/scenes/table/queries.ts pushWith, called on empty-hand movement in table/index.ts). Final offsets glass 48.783/61.006 mm, whiskey 48.783/15.317 mm, beer R48.783 mm. This is post-rest hand push, not initial placement error or collision snap. Investigate empty hand departure before changing placement.
- Alternate (0.065,0.46) is NOT a free control despite the test name: freePlaceNear relocates both. Glass releases in air 10.681 mm off, ends 169.189 mm away. Bottle initially exact, later pushed. Retained but excluded from free-target conclusions.
