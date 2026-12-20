# B14778 — reserve payments, seeds 3 and 93

Dec 20, 2026, Mountain Time. Evidence only, based on B14767, 802f114e207b3ee382032ad9355de4de2dd112cf. No product, original-test, asset or timing changes. No shader or product join, imagery generation, headset assessment or deployment.

**Three-giver result: all required groups and landings observed, but all four full-night tests failed.** Donnie's right-rail call crossed his glass while held, independently confirmed against both shipped meshes. Vince's night has grip, spacing, release-height and wrist violations. Sal's absent hand in a two-giver setup explains a separate stack collision not seen with all three registered.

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

## Three-giver full nights

full.json contains all four RESERVE outputs. Measured at a48c92ccab28a899fbe5ca65a1d99640d8f39756, tree 16408a96ab670644de059f34d7bbb851aa0bb7dc. The later b85d7496b adds only the isolated held-glass spec. The full command exited 1 in 532.59 s. Donnie ended at 101237, Vince at 112223. No missing coverage keys. The per-event records, including ordered IDs, action times, touch, release and individual landings, matched the two-giver control for each tier; that does NOT guarantee matching trajectories of other stacks.

| Seat and seed | Tier | Groups | Landed | Held stack-ticks | Gap reads | Max wrist mm | Max stack mm | Max fingertip distance mm |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Donnie 3 | Rough | 16 | 24/24 | 652 | 436 | 59.105 | 58.299 | 12.221 |
| Donnie 3 | Film | 16 | 24/24 | 652 | 436 | 59.110 | 58.291 | 12.299 |
| Vince 93 | Rough | 16 | 20/20 | 704 | 560 | 123.480 | 59.000 | 17.994 |
| Vince 93 | Film | 16 | 20/20 | 704 | 560 | 123.554 | 59.000 | 17.614 |

Donnie: no grip, wrist, outside-stack or internal-stack failure in the three-giver runs. Both failed on one post-release glass proxy contact at 62197. The end-of-night glass summary assertion reports this same contact, not another hit. Held-mesh failures are measured separately below.

Vince: 179 rough and 155 film fingertip top-gap errors, first on hand 15 ante stack.Donnie.5 at 77976 rough / 77984 film. Maximum absolute errors relative to the 0.5 mm target were 6.549 and 6.984 mm. Seven release-height misses per tier, first 78012. Both tiers showed 54 held pair overlaps and 54 spacing misses. The first was the hand 15 after-draw call, stack.Donnie.6 and stack.Sal.14, at 83516: four ticks after touch and **28 ticks before release**. The overlap is not exclusively a flight issue.

Vince's wrist exceeded the 60 mm bound on four reads per tier, first at 100076 during hand 19's left-rail ante, stack.Donnie.18. This is 48 ticks after release (100028) but still within the recovery action ending at 100096. The metric is the larger of the one-tick and one-puppet-step distances. Four failing reads do not establish four distinct jumps.

Both tiers counted 14 post-release pair-ticks separately from held ticks. These are the only candidate pairs and windows. The observer saved only an aggregate post count, not a per-pair post trace, so it cannot say which of the 14 continued through let-go or began afterward. Do not attribute all 14 to the first held overlap.

| Hand | Ordered stack IDs | Touch | Let-go | Last landing |
| --- | --- | ---: | ---: | ---: |
| 15 | stack.Donnie.6, stack.Sal.14 | 83512 | 83544 | 83556 |
| 17 | stack.You.12, stack.Donnie.12 | 94548 | 94576 | 94590 |
| 19 | stack.Donnie.39, stack.Sal.1 | 104588 | 104620 | 104633 |
| 20 | stack.Sal.5, stack.Sal.13 | 110712 | 110760 | 110774 |

### Independent split supplied by B14790

VERIFIED against the [four saved B14790 traces](https://github.com/BrandonChurch93/VR-Poker/tree/c1b3b9dc14073eb5b38f62074383d2ec3e06bcc1/deliver/looks/B14790), supplied Dec 20 at 2:36 PM MT. Compared hand, IDs, release, held and post arrays across both tiers and both commits (802f114e2 and e3d4a7570). All matched. These per-tick splits come from that independent probe, not a rerun or an inference from B14778's totals. Ranges are inclusive.

| Hand | Held overlap | After release | Interpretation |
| --- | --- | --- | --- |
| 15 | 83516–83544 | 83545–83551 | Began 28 ticks before let-go, persisted for 7 more ticks |
| 17 | 94552–94576 | 94577–94578 | Began 24 ticks before let-go, persisted for 2 more ticks |
| 19 | None | 104621, 104622, 104624 | Began after 104620 let-go, 3 ticks, not continuous |
| 20 | None | 110761–110762 | Began after 110760 let-go, 2 ticks |

This accounts for 29 + 25 = 54 held pair-ticks, 7 + 2 = 9 post-release continuations and 3 + 2 = 5 post-release pair-ticks in groups with clear holds. The stack-pair count is separate from ten post-release contacts with roll.Vince.0: both stacks at 83545 and 83546, then both at 94577, 104621 and 110761. Hands 19 and 20 are clear of intra-pair overlap through release; this does not establish clearance against other objects.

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

## Glass interval audit and independent slab check

full-glass.json records both complete GLASS outputs, including only the witness and release-neighborhood samples the observer emitted. first-rough.json is an earlier extract: its counts cover the whole rough run, its evidence array the first payment alone. With P set to this proof folder, from the caller's clean test checkout:

    node --import tsx "$P/mesh.mjs" "$P/full-glass.json"

mesh-witnesses.json contains that output. Input poses are from the three-giver full-night observer. This offline tool reads original table_props GLBs and checks both directions of strict edge/triangle crossing. The source mesh extents (x, y, z in mm) were:

| Tier | Banded stack | Glass |
| --- | --- | --- |
| Rough | 134.575, 6.350, 63.499 | 78.000, 85.000, 76.815 |
| Film | 134.966, 6.350, 63.281 | 78.000, 85.000, 78.000 |

Each tier has 1,092 stack/glass endpoint tests and 1,068 swept intervals from first contact through last landing in each group. A group continues to count both members after the earlier landing, until both have landed. Eight of eight right-rail payments had box/glass contacts; zero of eight left-rail payments did. Per tier: 144 pre-release pair-ticks, seven on release, one after. The original prop checks also see other props at release (19 total, not an extra 19 glass hits). There are 164 intervals with a strict interior witness, zero unresolved. Each numeric witness is a fraction of the interval ending at t, not a timestamp. The sweep is bounded by relative center travel and maximum corner arc, with linear translation and shortest-arc interpolation, not a separate physics simulation.

For stack.You.13 the coarse proxy still intersects the glass at 62197, but the actual mesh does not. Clipping each glass triangle to the stack's vertical slab and checking projection gaps yields separation of 3.256 mm rough / 3.141 mm film. This is a separating-axis certificate at that endpoint, not a minimum Euclidean distance. The mesh did cross on both tiers at release, at interpolated 62196.5 and as late as 62196.875. Thus a clear endpoint does not clear its approach. Interpolated samples are geometric witnesses, not additional rendered frames.
