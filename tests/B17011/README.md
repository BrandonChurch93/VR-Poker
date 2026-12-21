# B17011 — failed acquisition, not a completed interruption

Private diagnostic only; do not join. No production change. Stock tests untouched.
Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Setup estimate 180s/360s cap.

- Start 2: 65s estimate/130s cap, 29.05s observed. At dafd75231bf7864fb109e44ca2a6fb26d442d2d0,
  NO_COLOR=1 node_modules/.bin/vitest run tests/B17011/interrupt.test.ts.
  See base.log, four failures and one motor-off pass.
- Start 3: 75s estimate/150s cap, 32.62s observed. NO_COLOR=1 node_modules/.bin/vitest run --config tests/B17011/candidate.config.mjs.
  See candidate.log; only src/shop/hears.ts from 6a1096d58dc2d6919235ed905652f27f28518278
  via Git. Four failures and two passes. Different approaches; not a differential
  regression result.

Both hands hold real paid purchases in night.later 1987. The running downward
path gives bald at 2151 and skin at 2260 on both versions. The upward candidate
has no cut either. No patch in either case. No cut means the interrupt trigger
never fired (edge -1); grey 0 here means no onset sample, not a survey of
the entire path. The off control opens the tonic at 2265 without cutting.
No claim of a successful interrupted cut or of a product defect. Stop at 3/3.
