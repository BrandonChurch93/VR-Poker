# B17009 — historical interaction triage

Read-only inspection on fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Setup/inspection
19:51:59 UTC, estimate 180 seconds, cap 360 seconds. No game or test launched.
The three earlier failures are not fresh failures against that pin.

- [B16762](https://github.com/BrandonChurch93/VR-Poker/blob/30168ef5fede0735beba44ef55fd8ecd677cb97f/tests/B16762/README.md):
  the partial busy cuff must own the hand on the catch image, not just the
  preceding one. See 5060d6621f3b2a2175030509098f7a6ad79d6014 and
  src/shop/system.ts:1200 (safeTick + 1). The earlier wrong dart before
  release is separate: [B16740](https://github.com/BrandonChurch93/VR-Poker/blob/e18abac377519fdff5e936286a6bef77a74e177a/tests/B16740/README.md)
  measured the projected pinch beyond the midpoint.
- [B16661](https://github.com/BrandonChurch93/VR-Poker/blob/3c0fb6aa66e5da17b3f66644066c52afdb62c3c1/tests/B16661/README.md):
  missing confiscated item under 48 competing singles. See
  [B16769](https://github.com/BrandonChurch93/VR-Poker/blob/1461e0d1daac4451e69ff9346d924cd51ff8364b/tests/B16769/README.md)
  and [B16785](https://github.com/BrandonChurch93/VR-Poker/blob/e5ef260ee0ba60d1eb4575ed054d5c402a4d5ca2/tests/B16785/README.md).
  No unconditional extra slot: tests/B16785/release.test.ts preserves
  the wake exclusion through 5823 and return at 5824.
- [B16646:1737–1770](https://github.com/BrandonChurch93/VR-Poker/blob/6d4ad0697bf43354da3abab9660c9e9aba0c85b4/tests/B16646/combined.log#L1737-L1770)
  rocket :247/:261, combined solids including dice. See the split in
  [B16748](https://github.com/BrandonChurch93/VR-Poker/blob/566a9a641f80a65a1c06351e2391e8a01c0cf03e/tests/B16748/README.md)
  and [B16764](https://github.com/BrandonChurch93/VR-Poker/blob/5117b16402ea24b4e610f0a996993178599d163e/tests/B16764/README.md)
  for stock and collision controls. See src/hands/system.ts:642,1466.

No changes to these semantics. No new pass attributed to this inspection.
