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

## Reproduction and separation of controls

Independent tests are on agent/reserve-events-b14778, b85d7496bbf2205462a6e93a0b35fb8dfe7a6ee9, tree 4a8f7adf092f64eabee08962e44b6b828c0282d4. Every new tracked file there is in tests/reserve-events. No changes to product or pre-existing tests. Type checking passed. Set VRPOKER_REFERENCE_COPY to the verified absolute external copy. For the instance check also include public/models/table/*.glb. From the test tree:

    npm run typecheck
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events/full.test.ts
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events/held-glass.test.ts
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events/partial.test.ts

The last command is a separate diagnostic, NOT the full-rig configuration. The measured two-giver control was the first commit ca9a3aed47b78db794b25d3beb0174c495d62122, command ./node_modules/.bin/vitest run --maxWorkers=1 tests/reserve-events. At that revision the only spec there was payments.test.ts. Its observer subsequently moved to audit.ts and gained explicit registration checks and independent glass measurements; the partial spec now invokes that observer. No duplicate rerun of the earlier negatives.

For the full-night checks: seatThree(tier) registers Vince and Donnie with their real reaches but Sal's fine alone. registerSalHandSteps adds Sal's full giver. All three checked true before startNight and at each payment. Original bodies and heads from public/assets/men. All nights read 772 sound items, 635 of 657 lines timed, 597 word rows retained, then stepped once per tick through game.over. Early and late pose reads do not move the simulation clock.

## Two-giver control: not a production verdict

partial.json keeps the four original RESERVE records. Four failed, 507.07 s. Donnie rough/film: no missing payments or landing failures, one post-release prop contact at 62197 and three external stack overlaps plus three uncleared intervals beginning 81709. Hand 15, ante from left rail, stack.Vince.14, release 81692, landed 81711. The other stack is Sal's stack.Vince.29. In the three-giver run it still stood at (-260.813, 809, -282.932) mm on 81711 and no outside stack failure occurred. Do not change a production path to remove this partial-rig symptom.

Vince rough/film: 179/155 top-gap failures, seven felt-height release failures each, 54 spacing and 54 held-overlap readings each, four wrist threshold failures each. Unlike the Donnie outside-stack issue these require a three-giver comparison. The original test counts after-release pair-ticks for Vince but does not require zero; 14 observed in each partial tier.

## Hand 11: direct table instance gate

held-instances.json is the complete MESH output from b85d7496bbf2205462a6e93a0b35fb8dfe7a6ee9. Two failed in 92.09 s (rough 44.641 s, film 42.934 s). The tightest independent check appends -t rough to the held-glass.test.ts command. This focused run steps from the start through the first tick after release. It identifies Donnie's after-draw two-stack call from the prior right-rail owners and IDs, verifies the hand and action, then reads touch/release from the real giver. It does not query drawnOnMove for positions. It reads each actual visible table instance row written by system.draw, with the shipped GLB geometry and 64-bit instance transform. Only file transport and browser texture decode are replaced, as in floor-cash-visible.

Both stack.You.14 and stack.You.13, both tiers: 25 held reads each from 62172 through 62196. On each stack, **13 strict triangle crossings** against glass.Donnie (62184–62196 inclusive). This is a pair-tick count, not 13 separate impacts. A crossing requires the interior of an edge to pierce a triangle interior; tangency and shared vertices alone do not count. Neither stack showed a strict crossing at 62197, although the box/disc proxy for .13 still overlapped. This is geometry, not a pixel claim.

Signed horizontal gaps at release + 1 in mm from actual instance positions, negative means the projections overlap:

| Tier | .14 | .13 | .13 vertical gap |
| --- | ---: | ---: | ---: |
| Rough | +22.029 | -3.601 | -11.623 |
| Film | +22.168 | -3.471 | -11.604 |

The game proxies are 134 × 6 × 63 mm for a stack and 78 mm diameter × 85 mm tall for an upright glass. A full-width disc ignores the taper at the base. Negative proxy clearance is not itself evidence of visible mesh penetration. The direct gate enforces the held geometry independently from the stricter post-release proxy gate.
