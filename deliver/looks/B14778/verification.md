# B14778 — reserve payments, seeds 3 and 93

Dec 20, 2026, Mountain Time. Evidence only, based on B14767, 802f114e207b3ee382032ad9355de4de2dd112cf. No product, original-test, asset or timing changes. No shader or product join, imagery generation, headset assessment or deployment.

## Setup

Sparse partial clone of lead/gameplay-096ef406 with no checkout. The first archive was extracted outside the checkout, 15/15 manifest entries passed and the 14 configured names existed. References were excluded physically. For Vitest use an absolute external path with an actual out/ component: an initial attempt with a folder ending in -out was rejected before any test ran. A fresh archive under out/fresh passed the manifest; consulted the external contact sheet. Read the B14754 record at 583785758c2dda90ce4b1842bc1b7e51315ca269, not its candidate times as fixtures.

Node 20.20.2, Vitest 4.1.12, npm ci --ignore-scripts --no-audit --no-fund. At least 16 GiB free before runs. The sparse tree included public/assets/men, public/faces, public/audio JSON, original format, parts, body and face JSON. Type checking first needed original pipeline and kit/notes TypeScript helpers included in the sparse checkout. No code changes for that.

## Original failures retained

From the clean B14767 base, VRPOKER_REFERENCE_COPY set as above:

    ./node_modules/.bin/vitest run --maxWorkers=1 tests/men.reserve-payment.test.ts

167.54 s Vitest, exit 1. The between-draw crossing control passed. All five original gameplay checks failed; no retries or re-pins. Donnie rough and film found zero of two at 62317 (line 137). Vince rough found zero of one landed for 78636 (line 221). Vince six-stack raise rough and film found zero of six at 61189 (line 277). Original blob f5afc9f666ae278e9e41bcded9db0ada07e802ac. The separate seed 1987 raise is not one of this new test's nights.

## Event discovery

Initial in-memory Node/tsx discovery took 104.09 s for two rough nights. With seatMen registered and readTheList before startNight, stepped night.first capture autoplay to game.over. Inspected each new paid group by seat, move kind, first tick and ordinal, prior pile, source coordinates, game hand, round and ledger event. Donnie paid from both rails in hands 11–15, 16 groups / 24 stacks. Vince paid from both rails in hands 14–20, 16 groups / 20 stacks, not just eight nearby candidate actions. Discovery is not a grip verdict.

The additive observer takes a fresh copy of the actual owner's rail stacks before each tick and detects their transfer to the pot. It cross-checks hand, round, move, amount, actor, source band, physical origin, ordinal, stack identity and pot owner. Hand/round/action/pile/count multiplicities are coverage floors, not a filter. Extra events are measured too. No claim that time and amount alone uniquely identify historic transfers.
