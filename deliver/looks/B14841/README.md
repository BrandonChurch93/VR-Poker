# B14841 — independent launch review

Candidate 4ffd995fb6558cbd0eaa52077213395e5bde631e. Test-only child 0126c80781c8274918fbad7e32de61686b68e11b. This worker had 3.1 GiB free, below the 5 GB floor. No local test, typecheck, render or build. Execution assigned to the separate B14842 referee. No manual signoff.

## Raw equivalence

git ls-tree -r 24d90940d tests/dice-twin and the same at 4ffd995fb show the same 100644 blob af404bc44525beef8843d27f9b01903164d7a78a for throw.test.ts. git show 4ffd995fb:tests/dice-twin/throw.test.ts | sha256sum gives 60c34d1535cd0cd791d50f54a5539a036304344c385d9a1a0ebfad9db499a561, matching 24d90940d:deliver/looks/B14830/verification.md. From 802f114e2 the only non-test diff is src/shop/hears.ts. Original red evidence is NOT a result on the candidate. The B14830 centre control counts one answer but does not assert which die got credit. Its other aim requires a mate-only impact and actual mate ID. B14833 provenance.test.ts uses real release helpers but constructs its hit rows.

## Source trace and boundaries

- src/scenes/table/layout.ts:237–241 provides two ordinary dice. dice.ts:42–59,77–88,105–109,130–152,187–211 supplies pair "dice" or order identity. A take clears old stamps; only an unsent, free, airborne release above 0.25 m/s stamps both and gives the second a diverging velocity. hands/system.ts:443–457 drops on tracking loss. table/index.ts:849–886 zeros that release, including the mate, then :949–958 steps physics and settles dice. things.ts:2076–2082 reports hits. Retained throwTick alone after rest is not active.
- Candidate src/shop/hears.ts:114–141 captures the tracked primary and same-pair live mate on release, not on contact. The inferred mate must share that tick and not be a separately named release from either hand. At :150–185 a receipt requires current side, die ID, pair and throw tick plus an active unheld, awake, unsent die. Arrest, rest or regrip invalidate the necessary current state. Expiry is strictly older than 180 ticks at 60 Hz. The unmarked compatibility path for standalone mocks is unavailable in shop/system.ts:1006–1008, which always passes the map.
- One receipt per die, one accepted hit per **side / release tick / man**, not one per die or one per night. Same pair, two independently releasing hands can give two reads. shop/temper.ts:205–227 can still consolidate same-man events inside 90 ticks. shop/gags.ts:107 and system.ts:391–395,1042–1043 allow room dice without purchase; items.ts:322–328 gives hit.body and hands.throw.<man>, not a speech promise.
- shop/system.ts:758,891,932–962 does not purge the set at hand end. A past receipt cannot authorize a rested die or one in a different current launch. No hand number is part of the key. A real ongoing launch crossing a hand boundary is not the same as a stale association; the new test waits for rest and checks silence into hand two, not that separate live-boundary policy. If the primary were already inactive at the end of the very release tick, recordDice would not create a mate receipt. This source condition is not an observed gameplay failure.

## Additional check and interpretation

tests/dice-recheck-b14841/launch.test.ts SHA-256 85bd45942d19f05c784df97c01c2edebba3b4dbc1ae1b1730276449037675705. With verified external reference copy and sufficient space, on the exact test child:

    timeout 240 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-recheck-b14841/launch.test.ts
    timeout 120 npm run typecheck

Read the B14841 JSON alongside each verdict. The only interventions are inputs: scripted take/toss/rest, a purchase press only for the paid route, tracking flags and poker keys. No contact, state, release or response is injected. Separate the following:

- Room: right-hand stock grip and Donnie impact. Compare first actual impact ID and tick against an independent, map-supplied reader, shop hearing and actual dispatched event. Require rests, hand end and next before-draw player turn with no duplicate.
- Abort: same swing but untracked on the exact opening sample. A drop can still collide; it must not acquire a throw stamp or a shop response. No inference about impact rejection if no collision occurs.
- Airborne: paid left offset route losing tracking for 15 ticks AFTER a tracked release. Require actual mate-only contact while untracked, same launch ID and time, and one hearing and event. A missed aim is not evidence of a missed response.
