# B14784 · Shop recovery and hand continuation

Independent Phase 6 check of the unmodified gameplay commit `e3d4a7570ba19a99133d120d137a8199e99e67ba`, tree `25377e799c875c945910363373b8f444bb4f95b2`. The evidence branch starts from public `802f114e207b3ee382032ad9355de4de2dd112cf`, not the tested branch. No product, test, fixture, or timing edits.

## Provenance

- Bundle SHA-256 `9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d`; Git verified both prerequisites. Fetched only the proof ref and checked it out detached.
- Archived the approved subtree from the public base into an external copy. All 15 manifest entries passed there, including the contact sheet; all 14 configured key filenames exist. Used the absolute copy path for VRPOKER_REFERENCE_COPY.
- Clean sparse checkout, Node 20.20.2, npm ci --no-audit --no-fund, Vitest 4.1.12. Logs outside the checkout. Run each file separately with `./node_modules/.bin/vitest run tests/shop.<suite>.test.ts --maxWorkers=1 --reporter=verbose`, at most two processes at once.
- Initial collection attempts (joined-comeback twice, section7-joined once) stopped before running tests because the sparse checkout lacked tracked audio/FORMAT.json. Included that file from the same commit and verified the worktree stayed clean. These are setup failures, not assertion results.

## Engine checks

shop.comeback passed 4/4 (3.28 s). It exercises five protected kinds at the return deadline, an unreachable keys case waiting for the home spot to leave view, timed effects, and a disturbance loop. The last test uses separate game and shop engines, a supplied wallet, direct actions and invented displacement IDs. It advances the recovery clock explicitly and only requires two or more distinct disturbance stages. It cannot establish paid, physical, or next-deal coverage.

## Paid matrix

83/83 tests passed across three files. shop.joined-comeback passed 73/73 (256.80 s): one catalog assertion and 72 distinct nights, crossing all 18 items with ante, before_draw, draw and after_draw. Each night used night.later, seed 1987, 60 Hz, the shipped list (635 of 657 lines timed). The detached checkout remained clean after testing.

- All 72 orders paid the configured house price, $1,560 in game money summed across independent resets ($390 per stage). No refused presses. Every buy was a scripted press at tick 30 before hand one, not a purchase in each stage. The first-hand stage check covers every use input including preparation and release. Autoplay waits on the player's ante until the scheduled presses finish.
- 15 items × three men × four stages = 180 aimed uses. Boombox play and stop, flare strike and bottle rocket launch add 16 room-wide uses. All 196 named uses matched ordered thing_done events and dispatch at the input tick with delivery one tick later. Of those, 144 started a line and 52 have no moment. The full 348 dispatches include 72 buy.card, 72 item purchases and eight additional rocket-spent or tonic-shuffle events. Overall 292 started lines, 56 had no moment.
- Hand one ended after the last named use in every case (end event ticks 5621–6812). The second deal completed at ticks 6616–8138; all seats held five cards, the player's five settled in the row, piles and pot agreed with game stacks and no tested recovery or confiscation remained. This suite does not require the explicit pot event sequence checked below.

### Which gestures actually started

The test checks alreadyAnswered for 88 named uses with a mapped direction and a man, including the special Sal lighter case. Of these, 72 had a matching gesture event, start and cue: 29 Vince, 43 Donnie, zero Sal. By stage: 21, 19, 19, 13 respectively. The other 108 named uses have neither this receipt assertion nor a sampled matching gesture. The probe cannot establish visible motion, completion of every stroke, other acting channels or the reason for an absent start.

Receipt checked but no matching gesture start (16):

- Sal: lighter all four stages. Sal uses a separate performance path; this probe does not measure it.
- Vince: dice, ball, quarters and camera after_draw; hairspray draw; single firecracker draw and after_draw.
- Donnie: camera after_draw; mullet cut and tonic on uncut hair each before_draw and after_draw.

Longest first-line wait was Vince's clippers G5.06 after_draw, 1,480 ticks (24.67 s). The overlapping or intervening rows were G5.07, A5.33, G5.03, A6.27, A3.10, G5.r01, B1.13, G5.04, A6.73, A6.29, A7.01. Next: G5.06 in draw at 1,226 ticks, then H1.11 for whiskey, glass and beer after_draw at 1,168 each. Full preceding rows are in the REPLIES records; overlap is not proof of causation.

## Integrated returns

shop.section7-joined passed 6/6 (35.37 s). Unlike the paid matrix this suite does not call readTheList. Four scripted-hand simulations required pot_ended → pot_pushed → hand_ended → deal_started → deal_done, correct aggregate dollars net of payment, 20 distinct cards and five settled face-down player cards. The last two tests isolate far-felt eligibility, not complete games.

| Scenario | End hand 1 → settled hand 2 (ticks) | Observation |
|---|---|---|
| Paid firecracker string, placed by hand, lit by press | 5299 → 6491 | Four cards, 12 stacks, one roll jumped; last home 224 ticks after bang. |
| Paid ball caught by Donnie and five throws | 5533 → 6891 | Keys, ranking card, house card home in 39/51/49 ticks from release; no named return rows for those three. Pile stack 116 from release, 80 from Donnie; pot stack 214 from release, 180 from Vince. |
| Paid ball and three quick throws | 5345 → 6703 | Keys and both reference cards again 39/51/49 ticks. |
| Open-hand shove, no purchase | 4977 → 6335 | Donnie returned house card in 61 ticks from outside reach; separately tossed ranking card home in 51. |

The three-second limit is 180 ticks. For the jolt and named stack returns the assertion starts at the man's pickup, not at the bang or release. Thus 224 and 214 ticks do not fail it. Neither number measures the precise reach or table boundary crossing. These tests do not prove a universal three-second deadline from exit, a visible look or an out-of-view cleanup.

This is a continuation check, not full Phase 6 acceptance. It does not show tracked input, actual menu taps, every alternate use (e.g. eject, ignited spray in the paid matrix, regrowth after cutting), every poker substate, visual acting, grip quality or headset performance.

## Reading the evidence

The three text files are verbose test output without ANSI codes, local path, blank lines or start-of-run clock. hands.csv projects JOINED by item and stage (start = scheduling origin; end = pending end_hand; ended = hand_ended; deal = deal_done; tick = final sample). dispatch.csv projects REPLIES with named=1 for JOINED sent event/tick matches. For those only, receipt gives the direction ID required by the passing test, derived with the tested directionFor plus its Sal exception. Blank means not asserted. Gesture 1 means present in JOINED gestures; 0 means not observed. Wait is ticks to first line, not gesture latency.
