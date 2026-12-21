# B15246 · Paid service versus payment

Q 7594175b506ef163df656bebf353d59ac9411f7e. One paid pair on night.later 1060. Control passed. Extended reach failed: no contact. The two runs cannot establish a missing flinch. No product changes, repeat, input relaxation, or attempt on payment.

## Why separate these actions?

tests/hands.mouse-contact.test.ts:34–67 buys a flare and reaches when Sal comes close. Line 65 allows that this may be payment. tests/mouse-own-grip/close.test.ts:46–64 uses the same criterion. Neither criterion selects a serve. B3096 checks the head sum through a clippers serve, B15085/B15095 check a thrown ball during the deal, and the closed B14760 trials concerned outgoing grip at an action change. None demonstrates a slap during service. src/scenes/sal/puppet/system.ts:1483–1488 documents why a reaction must not restart the serve. tests/men.salserveanswer.test.ts:477–484 protects that lock.

## Observations

Simulated floor-calibrated controllers. The right index touched open, Bad ideas, flare, buy and back using the B15109 card method; nothing was injected into the shop. The short left hand waited at ready. Its run located the nearest drawn head in the paid carry after 12 ticks and at least three ticks before set-down. The second run differed only in the left wrist extending from ready over eight ticks and coming back over 15. Both hands tracked, neither held an object. This is not hardware evidence.

- $20 to house at 421; take the money 424–724, lean in 724–784, serve action stamp 784–1024. Shop reaching_under 724, sliding 928, set-down 990, rest 1007. First subsequent action stamp square the deck 1068. The paid flare was on the felt at [0.25,0.759,0.16] for You in both runs.
- Lean 449.406 mm, peak head speed 0.5201 m/s or less. Left wrist 555 mm from leaned shoulder, peak 2.887 m/s. Extension reached world tick 977 (input 976), pointed at Sal's control head [0.005787,1.112485,-0.460638]. No blockedBy, touch, hands event, hit sound or slap line. The unobserved landing speed is not zero; no landing occurred.
- Distance from fixed leaned shoulder to head center: 928.648 mm for the chosen carry sample and 920.858 mm minimum while both action and shop serve were present. Even at 560 mm extension the remaining gap is at least 360.858 mm, outside the shop's largest expanded semiaxis of 327.9 mm (headsteps.json halfM plus HEAD_MARGIN_M). This bound applies to the real wrist test, not a fingertip collision. No other lean, item or seed inferred. The same shoulder reference gives 756.261 mm minimum during TAKE; potential, not proof of contact.
- trial.log POSE is centered on planned tick 977, not a hit. In all 29 samples 973–1001 the action was serve over sal.action.idle-at-the-table.1. Drawn head center, head sum position, both wrists, mouth and cigar tip differences were zero, rotations differed by at most 0.000000030 radians. Eyes, hold transforms, item and cash/card transforms matched. Cigar in teeth, temper zero. These are rough Tripo rig readings, not images.
- Same six poker presses and ticks, $160 showdown award to You, push 5315, hand end 5452 and settled second-hand turn 6709. Deck identities checked each tick, physical balances against game ledger at both checkpoints. The book records post-step world ticks.

## Jobs

16 GiB available, 15 external copy hashes and 14 keys verified. Scoped compiler 25/50 s estimate/cap, exit 0. One paired job 75/150 s, exit 1 in 25.70 s. One of two cases failed with six assertions: touch, dispatch, serve landing, landing speed, face block and immediate flinch. Last is not independent of the miss. Original combined output trial.log SHA256 1cd7712dbd6eb421451879bd1ccb74fdb43945b333a51102d84931a5d17453ce. No default suite changes.

    timeout 50 node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client pipeline/b15246/serve.test.ts src/core/facts.d.ts
    timeout 150 node_modules/.bin/vitest run pipeline/b15246/serve.test.ts --maxWorkers=1 --no-color
