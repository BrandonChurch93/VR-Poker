# B15245 · One paid camera at payout

**PASS · Q 7594175b506ef163df656bebf353d59ac9411f7e** · night.later, 1060, live, two synthetic grip controllers, autoplay off. No display, renderer, audio playback, game edits or state writes. This is one additional §7 journey, not a new verdict on the entire gate.

## Distinct route

The existing tests/shop-reaction-matrix/others.test.ts:41,84–88 supplies the camera subject; tests/print-rotation/controllers.test.ts:112–142 uses fingertips but points at felt while holding the ante. tests/shop.snaplens.test.ts supplies a buy, tests/B15113/camera.test.ts throws the camera and tests/pot-reactions/controllers.test.ts plays a showdown without a purchase. No matching paid controller shot after pot_pushed through the next playable turn found in the reviewed cases. This does not repeat B15156's lean/pointer cases.

The new row reuses the print-rotation menu approach. scriptFor plans paths for playing poker; only grip poses, trigger, squeeze and head reach controllerHands. Each input is checked for no press, no named hold or destination. The shutter is a single trigger edge with the left controller still squeezed. Nothing supplies the subject.

## Recorded result

- Right fingertip contacts on 342/368/394/420/446: open, Fun and games, camera, BUY, Back. One $40 house debit on 421. Order bought.1 reported delivered on 951; left hand holding that ID by world 5370. Player anted on 1146, called $10 on 2377, knocked to stand pat, called $20 on 4159 and showed.
- Showdown 4686, You won $160 at 5373, pushed 5979. Trigger and camera.snap 5992. Hand 1 pot/end_hand step 31 immediately before and after: Sal/Vince/Donnie $160 each, You $280, card $280, pot $0, one purchase and empty queue.
- One flash at 5992, logical envelope first dark at world 6015. One print_1 on made.1 from bought.1. First two picture-lens samples 5993/5994 both named the intended Donnie (0.7553°/0.7552° off axis; Sal 58.4°, Vince 117.1°). Ejection row lasted 45 ticks through 6037. Hand ended on 6116; development share 0.520833 at world 6117. Fully developed on the table at 6232. The same paper was matched through the end of observation.
- One use.camera.shot.donnie dispatched 5992, delivered as thing_done and G3.16 receipt on 5993. Separate gesture start since 5996 with cue 5992. Donnie G3.16, G3.m15 started 6103 with setOffTick 5992; scheduled end 6338. These are actual simulation starts, not proof of a visible completed stroke or audible playback.
- Next player ante 6875; deal_done 7176. Stopped world 7731 at You/turn before_draw, hand 2 step 42, empty hands, five settled player cards, no skips or recorded faults. Sal/Vince/Donnie/You $150/$150/$140/$270, pot $50. Physical piles and pot matched ledger at hand end and next turn, deck count and uniqueness checked each tick, five IDs per seat matched the new deal. Nothing demonstrated a gameplay defect here.

No pixels sampled. The evidence for the picture is its source, lens, subject, paper, ejection and development state, not a claim about the texture actually shown or legibility in a headset.

## Execution

17 GiB free, pre-existing locked install, explicit external copy under out/b15235-ref reverified for Q (15 manifest hashes; prepareReferences succeeded). VRPOKER_REFERENCE_COPY pointed there. Manifest read: 635/657 lines timed, 597 word rows kept.

One Vitest execution, no replay: `timeout 130 ./node_modules/.bin/vitest run --project unit tests/B15245/payout.test.ts --maxWorkers=1 --reporter=verbose`. Vitest 4.1.12, exit 0, 1/1, 21.155 s test, 26.33 s total.

First explicit-file tsc invocation lacked --ignoreConfig and stopped at TS5112 before checking types. Approved corrected static invocation, otherwise identical, exit 0 with no diagnostics: `timeout 95 ./node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15245/payout.test.ts`.
