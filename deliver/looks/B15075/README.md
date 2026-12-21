# B15075 · Paid use through hand end

20 Dec 2026, 18:38 MT snapshot. F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0: **210/315 aimed cells** with paid simulated grip/use, intended event and settlement verified in the linked receipts; **89** also show a cue-matched actor start in those same runs. No rendered proof credited on F. This is a read-only inventory, not a gate rerun, headset test or assertion that the other cases fail.

matrix.tsv has 378 unique item/man/stage rows. The 63 boombox, flare and bottle_rocket rows have no individual target: count them once per stage as 21 room uses, not 63 hits. C proves room activation via supplied actions, not physical use. Stage is before processing activation or impact; not necessarily the release stage. F numbers are in-game dollars and simulation ticks; a dash is unmeasured, never a zero.

## F receipt key

All receipts dated 20 Dec MT, under deliver/looks/B15xxx at the commit shown. Numeric keys omit B150. Each accepted row requires a paid order, real grip, measured use or airborne hit, dispatch and same-hand settlement. Next turn is separate. Poker shortcuts and simulated fingers are not physical poker or anatomical reach.

| Key | Commit and proof | Observed, not inferred |
|---|---|---|
| 54 | 74b2d6a cells.json | Camera 21 flash/print and redeal; 10 completed before job timeout + 11 distinct. |
| 61 | 79ff652 cells.json | Hairspray 21 aimed bursts, wet/dry and redeal. No flame. |
| 62 / 65 | 6381ea8 flight.log; aa5da18 manifest.json | Dice 3 ante + 18 later: free flight, actual hit and actor start. B15059 b76f067 manifest.json has 21 close scripted tosses hitting on release, not additional flights. |
| 66 | 20818bc pea-matrix.log | Peanuts 21 paid extractions, airborne first hits and game receipts. Fixed shoulder to pickup 0.731 m. |
| 70 | 3978fcd manifest.json, head.log | Ball: 13 catches (dispatch one tick after impact), 6 body hits, 2 Sal head classifications. 19 initial passes, 2 subtype reds then separate passes: deal / before_draw outside strict ball-expanded ellipsoid (1.117 / 1.090), inside only with 30 mm extra allowance (0.994 / 0.970). |
| 64 | df2b6d3 cells.json | Extinguisher 21 pin pulls, horn puff, single-target frost and 300-tick thaw, redeal. |
| 67 | 08e35a3 cells.json | Beer 21 first spills, wetness by proximity and redeal. Ground was felt (Sal) or floor. No jet-face proof. All 14 Sal/Vince tips exceed 0.60 m (spill_long); Donnie 7 have an answer-code receipt, not actor measurements. |
| 86 | a298224 cells.json | Whiskey 21 paid spills, felt/rail or floor. 12 over 0.60 m; 14 Sal/Donnie cue starts, no Vince start observed by this reader. |
| 81 | 7d2e8ae cells.json | Tonic 21 lines started, 7 Sal actions and 5 side gestures. Nine line-only. A2 corrected the two ante reader errors. |
| 82 | f09d3ec manifest.json | 21 rail cracks and single loose paid coin flights, hits and actions. Donnie shots land on floor; no gathering credit. |
| room88 | 0911043 manifest.json | Boombox 7/7 room uses. Floor-key Play, tape and duck through settlement; earlier deal trigger in ante preserved. Three repeated TSV entries per phase represent one room action. Flare and rocket lack corresponding physical grids. |

An actor start can be delayed. B15063 a13db16 and B15068 1311ce3 report missing immediate dice recoil on F during occupied actions. Their fixes are separate branches: the former includes a rough isolated Sal crop, the latter bone transforms only. Neither is rendered evidence on F.

Stock shop.by-hands.test.ts:1813–1827 checks who heard whiskey, glass and tonic, not seven stages through payout. A held spill near the man is not stream impact (src/shop/hears.ts:1527–1546). Quarters need loose-coin use.quarters.hit.*, not an intact roll's hands.throw.*.

Gap: glass. Hold: lighter/firecrackers (ignition), darts and clippers (haircut) intersect prior exhausted scenarios; do not rerun those routes. Hold flags are conservative, not three failures for each cell. No queue replay. B15052 56dac73 F-forty.log.gz includes Sal paid dart catches, Donnie ball return and Donnie peanut reply controls, not a stage-matched payout grid. B15060 e20784e paired.jsonl separately measures three camera subjects during card motion and wager, not 21 actor proofs or rendered images.

## What C proves separately

C 0400f69, B15029 3cdf724 joined.log and matrix.log (same three test blobs on F): 129 paid scenarios through hand end and redeal. Of 315 aimed cells, 180 joined + 126 short supply target actions; 9 stream cells are physical foam. Six additional stream contacts during card motion are actually before_draw, not extra deal cells. B15036 c9892f2 adds first-target rotations at showdown and pot. Do not transfer results to F.

C_reply matches actual event/tick in REPLIES: 224 started and 91 no_moment for the selected aimed routes. C_gesture marks 72 exact cue starts in joined logs; an answer-code receipt, line start or empty queue alone does not prove performance. Return to play is not the protected-object return deadline: B15029 acts.log and README distinguish release, loss of reach and return. No universal three-second or off-camera cleanup credit.
