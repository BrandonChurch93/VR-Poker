# B14798 — paid shop responses at the keys offer

Code under test: 802f114e207b3ee382032ad9355de4de2dd112cf. Additive branch agent/answer-audit-b14798. Only the new file ran; the broad matrix is a source audit, not replay or signoff. No changes to production, old tests, assets, timing or fixtures.

## First missing action

In second.json, Donnie only, use.clippers.mullet.donnie at 4890 sets off G5.m02. Donnie's G5.03 plays [4984,5235), Sal's G5.r01 cue [5247,5444) and Sal's G5.04 [5456,5691). The last has 235 speaking ticks, 131 placed caption ticks, a play event and no cut. But trace.sal is empty through night end. This is an absent body action despite complete words, not missing audio. The script asks for “wiping his eyes”; src/scenes/sal/parts.ts:27 maps to act G5.04 and built/PLAYED.md:115 gives 30 steps (120 ticks). Sal started serve at 5268, still serving at line start, idle from 5552 until match the keys at 5884. Body rows record [observed world tick, action, since, planned until]; use actual transitions, not the planned 5508 end.

src/scenes/sal/puppet/system.ts:1316–21 offers the act only on a line change. Lines 1367–69, 1382 and 1483 exclude a serve and do not retain this request. Once free, even though 139 speaking ticks remain, the same line is no longer a new offer. This is a timing exclusion under current code; whether that performance should be deferred is a design question, not evidence of a missing asset. tests/men.acts.test.ts checks free starts, not this join. The control remains RED for this single missing act.

Three men, same first cut: G5.03 and G5.r01 still finish. At 5444, the G5.m05 answer to Sal's own haircut cuts into G5.m02. The engine explicitly drops the unsaid remainder (trace.talkNotes, src/talk/engine.ts:828–36, B394); no G5.04 words or wipe are expected under that rule. The strict completeness probe reports BOTH as absent and stays RED. On both routes, G5.m01's unsaid purchase follower is also dropped at 4984 for the use (B369, engine.ts:816–26). Neither drop is a sound failure.

## Observed production join

Seed 1, live start, scripted shop.buy and public shop.use actions and desktop poker shortcuts, no physical aim, no human hands. Paid $50/$40/$40/$30/$30 for boombox/camera/extinguisher/clippers/tonic then $10 for lighter. The last serve overlaps the zero-cash offer. No injected events or changes to world state. Three-men observations:

| Input | Primary | Gesture ticks inclusive | Pose | Speech inclusive | Placed captions |
|---|---|---|---|---|---|
| Donnie mullet 4890 | G5.03 | 4892–5075 (184) | both hands 180 | 4984–5234 | 208 |
| Vince hair 5130 | G5.06 | 5132–5299 (168) | show-right 168 | 5865–5923 | 51 |
| Sal sides 5370 | G5.07 | 5552–5695 (144) | right hand 140 | 5444–5630 | 183 |

Donnie and Vince are contact-cued. Sal's G5.07 is line-cued at 5444, has no physical receipt and waits for service to finish, unlike the secondary G5.04 body action. The G5.r01 cue has 197 speaking ticks and no caption parts. Sound events show clip.on and buzz one tick before each cut, cut on input, off and both loop stops 19 ticks later; all played primary lines and cue have non-silent play events. This checks event scheduling and model poses, not speakers, rendered frames, gaze pixels, a full laugh animation or every audio sample.

Both valid routes: offer 4889; stake y 5611, ring settled in pot 5662, draw d and show s. Three men: hand end 10311, night end 11123; Donnie only: 10519 and 11331. Keys lost to Sal, pot empty, actual stacks match You 0 / Donnie 150 / Vince 150 / Sal 300. One ring and 52 unique cards checked each step. Both passed settlement before response assertions. No next hand is due after lost_keys_hand.

## Reading coverage.tsv

kit/13-SHOP.md §7 and src/game/events.ts:43. Exclude none and over, include keys_offer separately. Fifteen aimed items × three men plus three room actions = 48 distinct cases per stage, not 54 independent targets. Room events have no target man; their speakers are not aim targets. Boombox play and stop have separate event rows but count as one item. 336 ordinary scheduled cases across seven stages; this does not establish all variants, every hand driver or actual performance. The 20 use.* names outside the primary schedule are listed by the report on stderr, including alternate cuts, catches, secondary or automatic events. They need not be absent elsewhere.

- J: tests/shop.joined-comeback.test.ts:29–71,96–127,162–181,199–215. Paid scripted presses with autoplay, input stage and following deal checked.
- R: tests/shop-reaction-matrix/others.test.ts:30–51,156–185,199–218. Paid scripted actions, target rotation, poker keys. J and R check moment/tick and scheduled end when applicable; alreadyAnswered is only a receipt (src/scenes/men/physicals.ts). Neither proves an entire sequence or stroke. Nonverbal means no assigned moment, not no reaction or effect. Candidate entries are not guaranteed; picks, conditions, repeats and interrupts apply.
- B: tests/shop-reaction-matrix/boundaries.test.ts:29–38,154–174,191–214. Paid physical scripted stream, first target rotated for the one-tick deal; remaining contacts during card flight, not additional inputs on the same deal tick.
- K: tests/shop-last-chance/offer.test.ts:101–122,152 onward. Extinguisher on Sal and camera on Vince, not all five items bought. NEW-red: three new clipper cases, primary play observed despite red follower probes. ? = 43 of 48 keys_offer cases not established by these schedules, not 43 proven product defects. This is not a claim about every other suite. In particular tests/men.late-physical.test.ts:22,67–78 explicitly expects zero stroke for G5.17 when no booking fits. Isolated engine tests and tests/shop.section7-joined.test.ts displacement coverage do not certify every use as an act.

## Reproduction and provenance

Use an existing dependency install, checked external approved copy and fresh output filenames outside the repo. Check at least 5 GB free first. From the test branch root, PROOF denotes this directory on the separate proof branch:

    df -h .
    node_modules/.bin/tsc --ignoreConfig --strict --skipLibCheck --noEmit --target es2022 --module esnext --moduleResolution bundler --resolveJsonModule --types node,vite/client tests/answer-audit/keys-clippers.test.ts
    VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs" timeout 300s node_modules/.bin/vitest run --reporter=json --outputFile=../out/b14798/second.json tests/answer-audit/keys-clippers.test.ts
    node tests/answer-audit/coverage.mjs "$PROOF/second.json" | diff - "$PROOF/coverage.tsv"

first.json: abfe8a899932b05822311d1b5f424536be865910, same test command with timeout 240s and first.json. Exit 1, one failed. Invalid internal left_hair presses at 4909/5149/5389 rejected as “not a use”; not accepted evidence. SHA256 32b6a0c6aac3b69e27944a44d104bcc76bdc39de90efda6f32bed0a9d25d5d60.

second.json: 1b35b61fecb8cd8340af2ed4d99ada9c7d10f9c1. Supported switches, unchanged cut and stake ticks, control leaves two slots empty. Typecheck passed. Vitest exit 1, two failed, no refused presses. SHA256 500676d2fee1832f480132a5f496aadaff7a76ee974f763a0f2063b9f523448b. Inspect testResults[0].assertionResults[*].meta.trace. Report-only code added at 827b9b471c766f82517ff327a5f0b0fa0d232b47; no further gameplay attempts. Keep the red diagnostics isolated from green release gates.
