# B14789 | Donnie pat, exit and next poker decision

This adds two Node engine cases, not a replacement run or a manual QA signoff. Original evidence: agent/responses-proof-b14779 at b0ab9cf09bb9082c42fc473519027c170f50ef22, deliver/looks/B14779/vitest.json. Original test commit 626ba4c19bfdf479abd8af30e520c2fad9c951af; 3c5e0e83e corrected cigar title recognition offline. The original report files were not edited. The original mouse whiskey clink remains FAILED (2022, expected 2018), not replayed.

## Reproduce

Test branch agent/response-tail-b14789. Executed clean a7d6b716304769f294356d42ffa9cf1066f4716e, descended from 3c5e0e83e. Tip 054b1a655f7b0ee617641433cc119552c999bde4 adds only the offline joiner. Node 20.20.2, lockfile install, Vitest 4.1.12, verified external reference copy, 9 GiB free. From the test checkout root with an existing external out directory:

```sh
mkdir ../out/b14789
VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs" timeout 100s node_modules/.bin/vitest run --config tests/responses-matrix/vitest.config.mjs --reporter=json --outputFile=../out/b14789/tail.json tests/responses-matrix/tail.test.ts
node_modules/.bin/tsc --ignoreConfig --strict --skipLibCheck --noEmit --target es2022 --module esnext --moduleResolution bundler --resolveJsonModule --types node,vite/client tests/responses-matrix/tail.test.ts
```

Both passed. Offline only at tip, using the saved proof files on their respective branches (set OLD and NEW to their absolute paths, ending in vitest.json and tail.json):

```sh
node tests/responses-matrix/check.mjs "$OLD"
node tests/responses-matrix/join.mjs "$OLD" "$NEW"
```

The first command lists the original row methods and line IDs. The second prints joined.md and checks the original hash, source histories, exact timing, per-tick samples, sound sources, money and next move. It rejects in-memory counterexamples for missing ticks, cuts, wrong driver, failed case and absent fold. A fresh run has different wall-clock metadata and hash. The saved tail.json is byte-identical to the executed report.

## What was observed

Both cases reproduce hands.qa5-land's positive Donnie setup: night.later, live, seed 1987, fingers-only scripted ante, mouse at 1297 to aim below Donnie's eyes. At 1358 mouse E/T or 200 scripted head/joint rows compiled from the same solver, E released 110 ticks in. The scripted source holds its final row after 1557. No autoplay, presses, scripted holds or direct poker moves during measurement on the scripted path. This is not independent device input.

- Right hand blocked by Donnie from first sample 1409 to last 1441. One hands.pat.donnie at 1416, hit.pat then, given to game 1417. H1.m09 has only H1.09 and no chained response.
- Both original cases stopped at world tick 1558 after 70 samples. Each new continuous run observes Donnie.mouth play at 1488, every speaking tick 1488–1629, no cut, unloaded flag or stop, absent at 1630. Sal's D1.105 begins at 1630 with its own cause; it is not counted as the pat reply. This proves engine requests, not browser decode, audibility, face performance or comfort.
- The same five-card turn persists through exit. Mouse drags the fan, scripted fingers take and put it past the line. Sampled held at 1710/1663, accepted fold at 1901/1815 respectively. The only non-thing hand read is cards_past_line. Step 11 becomes 12 with Vince pending. Each tick from 1358 through fold reconciles physical and game dollars: You, Donnie, Vince and Sal each 190, pot 40. No claim through hand settlement.
- Development only: an initial scripted fold queued before resynchronizing the inactive ante source never held the fan. scriptedHands.at processes every skipped tick, so the test drains that idle time before queuing the gesture. No engine changes, and the no-holds check stays in force. The first standalone TypeScript invocation required --ignoreConfig.

## Phase 6 limits and next checks

These are boundaries of this evidence, not assertions that other suites failed. Do not equate a named source, a dispatched event or a 28-row count with a completed Phase 6 gate.

- C14: Sal's crown supplies the full paired credit (182/182). Both Vince jacket C14.07 observations stop at 71/112. Sal is brought close by a mouse flare order even in the ScriptRow route. Recheck jacket through exit and accepted next move, and Sal with an independently operated scripted order and reach. Donnie here covers a torso pat only, not all section 6 contacts, men, temper escalations or recovery acts.
- Shop: the matrix pairs different items (mouse firecracker string G4.16/.17, scripted lighter C9.01). It does not establish the same item bought and used by both drivers. tests/shop.by-hands.test.ts sets up purchases by shop.buy and accepts a press or event; tests/shop.joined-comeback.test.ts uses scripted shop presses; tests/shop.through-game.test.ts checks routing to talk. Those checks are useful but not interchangeable with measured purchase, grip, use and visible answer. Cross-check each of 18 items from actual card selection, price debit and delivery through grip, use, line or intended silent act, protected-object return and hand completion at the required stages and targets. Keep the stills and clips separate.
- B5/B12 use earlier shortcut play; B12 stops short of resolving the keys hand. D3 uses scripted lead-in even for mouse. Default scriptedHands in B2/B3/B4/B13 can author holds, unlike this tail. C2 scripted covers Donnie rather than mouse overflow. None of this measures live-site, human, controller or headset play.
