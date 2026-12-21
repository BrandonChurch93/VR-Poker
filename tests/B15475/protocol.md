# B15475 · Single raised material contact

Frozen before measurement on AG b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9, tree 1f34f68f88d228af6add8cd7377660cedb902945. Is one particular higher contact on the straight, broad wall viable at the four face registrations? This is a necessary seated-geometry screen, not a repair for arbitrary tracked yaw.

One offline invocation including setup. Authoring 5/10 minutes, execution 90/180 seconds. Clean exact committed input, external whole-copy manifest verified 15/15, at least 5 GiB free; record times, hashes and exit even on failure. No installed dependency changes. GIT_NO_LAZY_FETCH=1, VRPOKER_REFERENCE_COPY set to verified copy.

    timeout 180s node_modules/.bin/tsx tests/B15475/upper.ts

## Locked pose

- No game, prior fixture, controller, optimizer, other height, model change, wrist correction after contact, baseline run or pose search. All 16 cells: AG rough and film clay for both sides against each matching table.thing.whiskey-bottle, all four faces separately.
- Millimetres. Bottle transform B = ([328,880,199], identity) unchanged. Sign t is +1 left, −1 right. Bottle in wrist frame G.p = [3t,−64,−82] and G.q = Z(−90°t) times Y(t(−11.25° + 90°k)), k = 0,1,2,3. This raises the actual hand 70 mm from the earlier [73t,−64,−82] at each corresponding registration. W = B times inverse(G); check W times G = B and each hand point in the bottle frame by both compositions. No rotation, sliding or lifting of the bottle.
- Pinch 0, around 1, curls [0.1235,0.2185,0.2375,0.2185,0.19475]. The original 46 mm round-wall projection of the thumb tip in wrist space is unchanged: the axial shift cancels away from either end. This is a different material location on the bottle. No retargeting based on the measured pad. No legacy mesh or rerigging. Keep original 140 mm half-height.

## Mandatory rejection rules

- For every cell, deformed clay vertices versus the actual outer glass triangles: penetration at most 4 mm. Sign by parity, nearest triangle by BVH. On the deepest mesh, thumb root, near pad and every opposing digit witness independently scan all original triangles and confirm the sign by solid-angle winding. Require agreement within 0.000001 mm, winding within 0.00001 of an integer, rig vs skeletal joints below 0.01 mm, point-frame residual below 0.00000001 mm and quaternion dot error below 1e−12. Reject missing or invalid measurements.
- As in B15442, test clay against the 46 × 140 mm round proxy independently, maximum 4 mm. All previously clear quarter-link sphere samples must remain clear there; require all nonnegative. Additionally report each cell's minimum quarter-link sphere clearance against the actual wall, rejecting over 4 mm depth.
- Nearest actual thumb-pad vertex to the original seat and skeletal tip distance less its 9.5 mm pad radius both at most 8 mm. Actual contact (signed distance ≤0) on a wrist-side thumb pad and at least three distinct fingers beyond the axis. Require these controlling contact witnesses on the broad straight portion from −132 through +38 mm (build_props.py:593–597). Neither thumb web nor palm is a substitute.
- No penetration of any B15442 home envelope by skin vertices, quarter-link spheres or added wrist, palm, knuckle and left watch solids: felt, glass.You, lighter, two unsplayed pile boxes (8 and 7 layers), and two dice. These are fixed numerical bounds, not a live deal.
- All 16 must pass material, transform, proxy and surrounding checks. Additionally require at least one common face between tiers per hand within 540 mm of the seat shoulder after at most 350 mm horizontal lean. Shoulder [±200,1040,900] (negative left); a distance bound only. Record the straight shoulder-line angle, not an elbow, sleeve or anatomical judgement. The other faces remain visible even when remote.
- Exit 1 for rejection; no retry or second candidate. No general proof of continuous skin, edge crossings, self-intersection, nails, sleeve, swept approach, pre-close, blend (0.12 s), use, return (2 mm), seated ergonomics, sustained handling, input capture or headset play. No thresholds for those later checks are changed.

## Distinct prior evidence, not permission to repeat it

Zero prior raised registered wall checks located. B15180 64021 static; B15196 50917 retained low right; B15218 27900 flat tracked red (other starts uncertain, closed); B15223 57131 common opening; B15403 19090 nominal approach; B15432 38257 fixed thumb constraints; B15442 90497 low fixed-centre linearization rejected before proposing a pose. This uses only the last study's triangle and layout arithmetic from 18b97b6, not its station or solver. B15318 controller eligibility, including a neck-position palm but 185.367 mm pre-lift drift, exhausted 3/3 ending with B15324 64205. B15411 empty-hand high pass exhausted 3/3 ending with B15423 14217. No assessment here erases any of these results or restarts a spent limit.
