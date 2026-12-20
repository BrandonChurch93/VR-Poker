# B14800 — RED, do not merge

Trial commit 591ad8aa21b3649a0018a60461339fada89a5a2d on agent/spoken-wipe-b14800, parent 802f114e207b3ee382032ad9355de4de2dd112cf. Only src/scenes/sal/puppet/system.ts and the additive tests/spoken-wipe/serve.test.ts changed. No post-trial adjustments. The two prior probes remain at 70df351b57d6e0af8e38a32b490b76ea2582a8cc on agent/answer-proof-b14798, deliver/looks/B14798/{first,second}.json. One new paired trial on the frozen tip, no retry.

## Failure and limits

The complete answer did play, but later idle business changed. The strict positive case fails at serve.test.ts:259 on the third fingerprint. The other two fingerprints match. After excluding idle and the requested action only, the original Sal body schedule contains cigar puff starts at 6956 and 8672 and a sip at 11148. This commit instead has one puff at 7256 and no sip start. The numbers are observed starts, not promises to finish the actions. No other non-idle Sal start in the sampled interval differs.

The code path in system.ts:1942–73 advances the business schedule only when idle, including a wait draw while a speaking row precludes selecting an action. Instead of starting idle at 5552 (nominal end 5568), he is acting at 5552 and starts idle at 5672 (nominal end 5688). This changes scheduling eligibility. The saved pre-change trace contains no nextBusinessAt or random-stream snapshots, so the exact first changed business draw is not measured. No changes to the business clock or to test expectations were made in response.

The trial remembers only a new G5.04 of G5.m02 seen while serving at keys_offer, and checks the original speaking object on each successive tick. It consumes the single offer at the existing serveAfterOf return boundary, subject to the player's still-pending stake_keys, line and hold deadlines, known bookings, remaining matches at the game's pace, no pending payments, rolls or other work. Init, a discontinuity, end or replacement of the line, changed hand or serve invalidate it. These are source guards, not claims of separate seek/cut/expiry trials. No change to free onset handling, the talk, or poker queues.

## Saved observations

In focused.json inspect testResults[0].assertionResults[*].meta.trace. Reuses the B14798 seed 1 public-input script (paid shop.buy orders, scripted shop.use switch/cut/off, desktop poker y/d/s, not physical aiming or human QA). $200 spent, final lighter taken, one ring, 52 unique cards throughout. Both routes reach a hand end, empty pot, ring at Sal's seat and night end.

- Donnie only, failed: tick 4890 mullet, speech G5.03, cue G5.r01, then G5.04 [5456,5691) for 235 ticks, 131 placed caption ticks. The last serve runs continuously [5268,5552), including bought.6 hand return still seen at 5548. At 5552, 139 speaking ticks remain, hold deadline 6088, paid and queued work empty. Sal's match requires three successive 90-tick waits even if the player immediately stakes. The player actually stakes at 5611. The body selector performanceAt reads sal.act.G5.04.1 for exactly [5552,5672), 30 contiguous steps each four ticks, once, no busy time, no overlap with service. No missing frame, inactive or wrong-line tick (frames, live, wrong, errors). Sal matches at 5884; hand ends 10519, night 11331.
- Three men, passed: the 5130 and 5370 cuts also occur. The original explicit G5.m05 cut of G5.m02 at 5444 remains. No G5.04 voice, action or clip; no change to body starts. Hand ends 10311, night 11123.
- Offline comparison checks unchanged inputs, game events excluding line_said, other dialogue starts and scheduled ends, dispatched events, complete selected line spans and captions, clip/G5/F1 sound records, G5 talk notes, primary gestures, ring and end tick. Model/clip selection is not a rendered frame or listening test.

## Verification

Run only the offline comparison to review the closed issue. With the B14798 second.json and this directory:

    node compare.mjs /path/to/B14798/second.json focused.json

The script verifies both raw SHA-256 values, reports the exact before/after differences and checks the red verdict. An exit of zero means the difference was reproduced, not that the trial passed.

Recorded commands (Bash from the trial root; 8.6 GiB free; external manifest checked for the same 14 configured references and contact sheet):

    export VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs"
    timeout 240s node_modules/.bin/tsc --ignoreConfig --strict --skipLibCheck --noEmit --target es2022 --module esnext --moduleResolution bundler --resolveJsonModule --types node,vite/client tests/spoken-wipe/serve.test.ts
    timeout 600s node_modules/.bin/vitest run --retry=0 --reporter=json --outputFile=../out/b14800/focused.json tests/spoken-wipe/serve.test.ts
    timeout 1920s npm run typecheck
    git sparse-checkout add /parts/PARTS.json
    timeout 1920s npm run typecheck
    timeout 1920s node_modules/.bin/vitest run --retry=0 --maxWorkers=2 --reporter=json --outputFile=../out/b14800/stock.json tests/{men.salserveanswer,men.salservewaits,men.acts,men.salacts,clippers-dual/voices,keys-priority/stare,men.late-physical}.test.ts
    git sparse-checkout add '/public/assets/men/*.rough.glb'
    timeout 1500s node_modules/.bin/vitest run --retry=0 --maxWorkers=2 --reporter=json --outputFile=../out/b14800/stock-rough.json -t 'is drawn by the built man|^Sal.s acts G5.13|^Sal moves with|^Sal.s act H1.16|^Sal.s acts H2.02|^his serve begins|^the player leaves|^hands laid on him|^in a hand played|^a dart thrown' tests/{men.acts,men.salacts,men.salservewaits}.test.ts

Targeted typecheck exit 0. Focused Vitest exit 1, one pass and one fail. Full typecheck first exit 1 (two TS2307 diagnostics for missing sparse parts/PARTS.json); exit 0 after including tracked blob 54566e61340e4d53602a993d4de28f6f2056fea9. Both logs retained. Stock guard run exit 1: 85 passed and 12 setup failures, every failure ENOENT sal-body.rough.glb. Only those 12 blocked guard cases selected after including six tracked rough men files. No test edits or production changes between runs.

stock-rough.json exit 0: 12 passed, two already-passed cases deliberately filtered. The sorted fullName list of passes exactly matches the 12 stock.json failures. Across both stock reports, 97 distinct checks passed, not a single green run. These unrelated checks cannot override the red positive case.
