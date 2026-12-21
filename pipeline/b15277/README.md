# B15277 · Vince right-hand catch budget

No post-contact solution under the existing hold, contact and motion limits. No change proposed. This is an offline bound, not an additional gameplay attempt.

## Inputs

Q 7594175b506ef163df656bebf353d59ac9411f7e. record.json is the Vince subset of 294e0745932ccb4dee0f66d05e5ddc476fc3c9ae:tests/B15257/final.log, checked by deep equality, including frames through 1676. Frame numbers label input steps; the corresponding world slice is one tick later. The measured wrist is stationary over the adjacent logged frames 1647–1653. Only rough was sampled live. No complete serialized world was saved.

For both shipped Tripo rigs the analysis stages the legal idle pose while waiting to look at the fifth card (respond.ts:108–117, puppet/system.ts:1259–60,1309,1710), with the recorded held dart. The actual Q gate returns no line pose. The staged idle clip matches the logged name, but its neutral look/body gives 8.846 mm wrist displacement from the recorded position. This is not a reconstruction of the entire take. All distance bounds use the actual recorded wrist, not the staged wrist. Static arm solver samples use the staged base and are explicitly counterfactual, not enabled gameplay or visual proof.

## Deadline

- Left-player launch 1633, first whole puppet sample after launch 1636. Four airborne samples before first hit 1650. Confirmation 1651, first whole draw 1652. Vince gets 24 hold ticks, from 1651 through 1674, and releases at 1675. Six held puppet samples: 1652, 1656, 1660, 1664, 1668, 1672. A 12-tick flight implies board 1687, before actual G3.05 at 1696 (src/shop/stuck.ts:78–89,340,373–380). Board timing is calculated, not captured in the source log.
- By tests/men.catches.test.ts:73–143 the full-share count must be positive and at least held samples minus five, with pad error below 8 mm. Wrist limit 60 mm between whole poses. Even extending the throw to the last possible 1683 (landing 1695) would give eight held samples and require at least three full ones, hence the same latest first contact 1672. A genuine catch also needs clearance, board attribution without player credit, follow, recovery and seek parity. None is waived or inferred from an endpoint.

## Geometry

Measured right wrist to held center 565.052 mm. Wrist to index_3_R span 175.447 mm on both posed rigs; the Q line solver rotates this offset without lengthening it (src/scenes/men/lineplay.ts, arm). Triangle inequality: even pointing the entire finger offset straight toward the center requires strictly more than 565.052 − 175.447 − 8 = 381.605 mm (rounded), beyond six steps or 360 mm. The theoretical earliest seventh sample is 1676. Stock G3.05 direction needs 562.399 mm to the exact wrist goal, at least ten steps even allowing the tolerance.

| Offline comparison, both tiers | Peak wrist step | Pad error at endpoint | Why not a catch |
|---|---:|---:|---|
| Six-step Q stroke and lift | 110.383 mm | <0.001 mm | Exceeds limit |
| Ideal straight finger, seven linear steps | 55.602 mm | <0.001 mm | Too late |
| Ten linear steps on stock axis from earliest airborne sample | 56.463 mm | <0.001 mm | Assumes future center known, no verified cue or safe recovery |

The last two rows only measure static kinematic capacity. The ten-step path uses 1636–1672, not ten steps before impact. Even the favorable seven-step path would have to begin by 1648, before impact. No inference that an aimed incoming dart is identified then, or permission to read a later hit, interrupt play, freeze a prop, extend a hold, or relax limits. Simply bypassing the wait would fail the wrist constraint.

## Jobs

6/12 min scope. Verified external manifest and 15 GiB free. Zero prior starts of this geometry analysis identified. Three spent timing cases remain closed. No game engine start or timing test. Compiler 20/40 s each: initial scoped invocation omitted src/scenes/sal/puppet/system.ts, so its heldBusiness declaration augmentation was absent (TS2339 at gesture.ts:117,168,247); second included it and passed. Analysis only 35/70 s, one invocation, exit 0. Output within=true is per-comparison geometry only. No product edits.

    timeout 40 node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client pipeline/b15277/budget.mts src/core/facts.d.ts src/scenes/sal/puppet/system.ts
    timeout 70 node_modules/.bin/tsx pipeline/b15277/budget.mts

SHA256 record.json d86bb017da30677d0df6d3386afd9417e325d930ecc97e04c629a390a1fed587; budget.mts 8d2fc95c34aa4322bddd5541e6588818dd7e5241c7043cdf866e2343132a422f; analysis.log a98152ddeae32998e8acedfae2933b8a9b703ea7822d54a77f5ca4caacbd7450.
