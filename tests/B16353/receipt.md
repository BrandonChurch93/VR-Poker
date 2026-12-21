# B16353 — clipper pickup candidate remains RED

The candidate turns the teeth forward on first pickup but fails both controller reversal tests. The unchanged hard assertion stops those runs before regrip. Do not infer a passing second pickup from these results.

## Evidence

Base ddbdcb79534348b946961f86b3e85ccba1a8dfc9 (tree e55d954833799a4fa0c233eaf4ed95aa0065e47f). Frozen red proof 13df5de77c0570992328ef988d1d4621d55efc6d (tree 46ce3658a009451e68cbe52293b25d6f335d3068). The only runtime difference is the generic fist's aimedQ choice for clippers in src/hands/system.ts. No shared aim math, triggers, shop, models, thresholds or previous tests changed.

- [Original run](logs/red.log): 3 failed, TypeScript 0. First night, seed 37, both controllers and desktop paid and received bought.1 with 170 left. The metal face was 47–78 mm behind the palm. Forward projections at lift were −0.86133 left and −0.98981 right, repeated after drop at tick 4920 and regrip at 5026. Desktop was −0.98981.
- [Candidate run](logs/green.log) (filename denotes attempt, not outcome): 9 passed, 2 failed, 36 filtered out, TypeScript 0. Both controllers on felt, lifted and reversed, plus desktop, measured +0.98727, metal face 95.06–96.54 mm forward and handle 69.58–74.51 mm behind. No sampled clay vertex inside steel. Both camera controls, both can/lever controls and both stock clipper fist tests passed, including twelve turns. Stock fist coverage is not a second purchase or regrip measurement.
- At grip.test.ts:104 the measured axis changed from (0, −0.15903034, −0.98727370) to (0, −0.15903034, +0.98727370). A half-turn about world Y preserves the dip while reversing the horizontal component exactly. For a unit vector the resulting dot is 2y²−1 = −0.9494186998114884, **not below −0.95**. Both failures stand.
- Separate motion bench: minimum finger-skin sample clearance from the moving steel box across seven closure ticks was 18.43 mm left, 17.79 mm right. No sampled penetration; this is not continuous collision detection or a powered self-cut test. Using each settled grip on a local scripted Vince target, a held trigger produced one use.clippers.hair.vince at tick 624, hair changed and clip.cut played then stopped. No seated reach claim.

## Run record

Three starts, estimates / cutoffs / elapsed in seconds: setup 120 / 240 / 1.409; red 180 / 360 / 41.982; candidate 300 / 600 / 59.908. Each log recorded 15/15 copied reference hashes OK and over 17.5 GB available. No further attempts. Candidate log normalizes workspace paths and trailing whitespace.

Hand geometry used copies in B16353_HANDS under out/work/b16353: left-hand.rough.glb 3833d2909a439258ce09b07e423d8a50ce0a6e1a (1826140 bytes), right-hand.rough.glb 01b12f8ae2e6e88897345c3679c87660a29b3a7f (1783424 bytes). Actual posed clay samples: 6649 left, 6723 right. Geometry only; no rendering.

```sh
export B16353_HANDS="$PWD/out/work/b16353"
NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B16353 tests/hands.fist-outline.test.ts tests/hands.camera-lens.test.ts tests/hands.aim-controller.test.ts -t "first night:|closure and held trigger|clippers: at every tick|clippers: at twelve turns|controller: real squeeze, lens faces out|a served can by a headset" --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --noEmit
```
