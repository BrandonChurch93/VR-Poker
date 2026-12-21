# B14984 — an interrupted reach can leave the ten moving without Vince

All eight interrupted cases failed. Test-only branch agent/interrupt-b14984. No product changes, no timing changes, no rerun and no additional unperturbed, far or regrip case.

- Integrated parent 0c48dd2d1b2108a16fdbf05d1928b8ed52af5d5b, tree 7a348298640a42c81ac1f6299f3e02b0127a6794.
- Witness bf21945a2f4babbcd4166fcfc924be5326c5aaee, tree 97e0ae60318841823d81de26f29142a092d8fb22. Only tests/B14984/interrupt.test.ts. Type passed. One matrix run, exit 1. Do not treat as a passing integration or include in a green product branch.

## Input boundary

Night.later, seed 1987, live mode. Scripted fingers through the tracked-joint input path perform the ante, wait for the player's pending turn and take and throw the player's ten. No assigned holds or button presses. The head follows a bounded seated adjustment. This is engine input, not human XR or a desktop recording. Both tiers use the shipped joined Tripo heads and skinned bodies via seatThree, and the real table instance drawer with local asset loading.

Each interruption is deliberately staged after the named published tick, not observed as a spontaneous game event. A nudge wakes the same free ten and sets velocity to +0.18 m/s along x, leaving friction and rest to the table. It shifts the eventual centre about 1.16 mm. The other two cases force a mandatory ask-for-cards action with argument 0 through Vince's puppet inbox, a right-hand tap on the fan. This is not a poker order. No assertion that this precise contention can be initiated by ordinary player input. No staged path, charge, changed deal, regrip, line or catch.

## Measurements

Each tier has the same timings and missing-contact counts. Distances below are millimetres; paired values are rough / film. Claim is the came_back event and first man pose. Missing means no visible right distal finger vertex within the oriented stack. The test checks all samples from claim through tick 2121 inclusive, not only the first touch.

| Perturb after | Claim | First rise | First held contact | Missing / held | Peak R step | Peak head step | Skin gap at release |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nudge 2043 | 2050 | 2051 | 2113 | 63 / 72 | 256.57 / 256.52 | 283.06 | 0 / 0 |
| Nudge 2061, last free floor tick | 2068 | 2069 | 2115 | 47 / 54 | 680.55 / 679.85 | 663.98 | 0 / 0 |
| Ask 2043 during approach | 2044 | 2045 | none | 78 / 78 | 391.58 / 391.38 | 433.47 | 142.27 / 135.80 |
| Ask 2074 during carry | 2062 | 2063 | 2062 | 47 / 60 | 598.98 / 598.22 | 604.30 | 312.51 / 307.26 |

The ten is stack.You.12, held 1899, exits 1971, on boards 2010, reserved 2019. The late nudge follows actual skin contact at 2060, yet the gap at the subsequent claim is 886.60 / 885.56 mm. First touch alone is insufficient. In ask-carry the same first touch is followed by 18 inside vertices on each tier at 2062, then 13 held poses with contact through 2074. The right hand detaches at 2075 even before the action visibly starts at 2076.

## Mechanism

In table/side-reach.ts checkSide records cancellation and a future leave tick. In reserveSide that leave stamp selects ordinary fallback on resettlement. In table/queries.ts this means comeBack can start the fixed-point lift while the hand is still withdrawing. The new ordinary handback conflicts with sideFree. The two nudges switch to the ordinary handback and jump on the same claim tick. The forced approach order likewise makes canReach false on the next step. These three paths release from [-.499,.94,0].

During an existing carry, the release stamp and path remain. A queued action already vetoes sidePose through sideFree. The renderer drops the reach immediately, but the table still advances the stack to [-.729,.84,.345]. This is a missing hand, not a second ten or a broken deadline.

## Independent controls within the same run

All lanes: one claim, first air 2122, table rest 2151, 180 ticks from exit. Unchanged game step, pending You turn, 4 pot stacks / $40, 19 player stacks and unchanged measured worths. One owned ten with that ID and one matching visible table instance at every recorded tick. Peak ten displacement including flight below 44.52 mm. No skipped scripted gestures. These do not negate the grip failures.

Both wrists were measured. Left step below 57.83 mm; right exceeds the existing 60 mm guard in every lane. Upper arm and forearm measure about 258 / 242 mm and drift less than 0.00018 mm. The drawn head centre and headDrawn.p disagree by less than 18.46 mm, even as the head jumps. The simulation's handR pose is logged as a diagnostic, not assumed to be the built wrist: at ask-carry 2062 it is [-.5504,.79,.1689], about 761.50 / 760.77 mm from the drawn wrist. No renderer or physics repair was attempted here.

## Evidence

interrupt.log retains native stdout and stderr, including all failures, SUMMARY84 aggregates, and 1,312 RAW84 JSON rows, each tier and scenario containing every tick 2010–2173 including the first floor tick, approach, release, flight and recovery. Distances in raw rows are metres. audit.log is a readback of the retained data, not another game run: consecutive ticks, man-pose counts and misses, claim/release gaps and peaks. peakDC includes the incoming floor transition, flight and recovery; peakCarry uses only man rows. The test summary's peakCash spans after floor through first air. type.log records typechecking. refs.log records the new whole-directory scratch verification. Node 20.20.2, existing dependencies, TZ=America/Boise, NO_COLOR=1, VRPOKER_REFERENCE_COPY to the verified external scratch. Commands, clean trees, bounds and exits are in the logs.
