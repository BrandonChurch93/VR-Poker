# Desktop A blocked by cash · B15213

Base 51cc0f74089e92aee776461e6fcd7aab741c9f4b. Product 4ff9086ff7f1584002f145df8df68e8af44a1241 and 313a1f916c1171393ca87383c642dd36616597ba. Tests 7143c0cdf4fd3b42514c4d35f3964e8b2b3c8650 and 28da83f36c7db4077033bc0281877bae54f8cd77. The latter is the tested tip. No pre-existing test edited.

## Decision

The B15179 note at 84c68b9680d1a10d9074e486651235e2b3b85f72 identifies a silent guard. The supplied 51802efca is labelled B15206 in Git: held full and short call, release and new A. Both inspected via the commits API, neither replayed. Current How to play already explains the safe side. B397(d), reiterated at kit/PROGRESS.md:2054, sets the existing hand-name plate's second-refusal threshold and three seconds. No first-attempt prompt or new panel.

After the existing pricing, physical-move and away checks, a rejected fresh A in the money-busy branch signals the UI for one tick. “Bring cash back to your side” for held stacks/rolls, including a parked grip; “Let the cash settle” otherwise. The same-turn count includes actual refusals. An active rules explanation keeps its words and original expiry. No synthetic game refusal: those also reach the table, men and talk. The reader still yields to real moves, commit waits and the pre-existing dealer-change path. There is no new retry, input capture or payment. Two occupied hands by themselves are not the criterion; occupied non-cash hands do not make cash busy.

## Measurements

- List read, live mode, 60 Hz, night.later seed 1987, stepped mouse, no renderer. First A at 506 while holding stack.You.14: no plate. Tab, old button up, right active with left still holding. Second A at 521: plate through 700 inclusive; both line and placement gone at 701. Every tick unforced, at focus within 0.05 m, inside frame, no measured active speech overlap. Minimum bottom clearance 49.134 px at 720 high; minimum cap angle 1.453698 degrees. Plate layout 11.22 × 4.94 cap heights for held, 8.78 × 4.94 for moving. Position and type metrics are not visual proof of contrast.
- Switch back, click without drag: still held. Deliberate own-side drag begins 914; button up 964, 180 steps settle, no money past line or paid. Fresh A 1144 only: one ante stack, one ante_paid for You; no game refusal through another 60 ticks.
- Seed 23 reader/game/UI bench with supplied positions, not a mouse night: first A at 1348, second 1349, fresh call 1380 after release. Two stacks, bank 19 to 17. Old ante stamp did not count. Other controls cover a physical pending wager, away stack, dealer change, both occupied with one cash grip, a genuine refused knock and its priority/expiry, mixed and duplicate stamps, headset and Leave. DOM repeat guard checked in source only, not a browser key-repeat run. No claim on dropped-stack retrieval, every camera, rendered output or a full gate.

## Attempts and reproduction

External directory copy, 15 manifest entries and 16 Git blobs matched. Free space 17 GiB before jobs. Node 20.20.2. Estimates / hard stops in seconds, sequential. npm ci --no-audit --no-fund 90/180 passed in 5.642 s. Layout-only handNameSize probe 10/20 passed in 0.303 s. First new test run 50/100 (9.814 s wall, Vitest 7.66 s) 4/5: at the click-only expectation, line 105 of the case preserved at 7143c0c, actual stack.You.14, expected null. The parked regrab requires motion (mouse.ts:6379,6457–6462,6695). The follow-up retained the click and verified the latch, then added the drag before the unchanged release, bank and retry checks. No changes to production after the failure. Focused strict TypeScript 45/90 passed in 2.105 s. Second new test run 20/40 (10.115 s wall, Vitest 8.11 s), 5/5. No third run.

Use the verified external directory for VRPOKER_REFERENCE_COPY. From the root:

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15213/payment-feedback.test.ts
VRPOKER_REFERENCE_COPY="$PWD/out/work/approved" node_modules/.bin/vitest run --project unit --maxWorkers=1 tests/B15213/payment-feedback.test.ts
```
