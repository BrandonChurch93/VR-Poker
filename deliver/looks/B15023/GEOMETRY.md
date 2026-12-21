# B15023 · What reached the money?

MEASURED — A genuine side collision and a proxy ranking conflict can coexist. The little finger reaches the bottle before the push circle does. At close it intersects the displaced bottle while the index reaches the money on the other side of the hand. Neither the bottle's collision cylinder nor the wider corners of its authored body lie across the reconstructed wrist-to-index segment. **A brush is not a bottle grip.** No change made to game, tests or assets.

STATED — [B15013 results](https://github.com/BrandonChurch93/VR-Poker/blob/5fbdeb694e6efccee3d319a950905faf7100ba13/deliver/looks/B15013/RESULTS.md) (blob 25f8c57ed2e10b12c449fc56d65dac462f9e16cb) give first displacement over 1 mm on ticks 546/545, then at source close 613 no contact row, zero minimum tip-centre gap to the stack and bottle ahead by 0.278/0.656 mm. Direct/offset order throughout. The clear approach and mouse both elicited B9.11. Sal's tracked 34.82 mm tip gap nevertheless elicited B9.09; Vince's tracked 0.38 mm did too. These are not strict contact tests.

UNKNOWN — The [original probe](https://github.com/BrandonChurch93/VR-Poker/blob/9c9dc369ee8580b0997442c350922966aaed5e73/tests/B15013/seated-cash.test.ts#L105-L132) measured after stepping, and logged some state to console. Only RESULTS.md is in that evidence folder; no raw per-joint trace, exact pre-selection bottle transform, clay hand history, closedAt, awaitingOpen or hold history there. A displacement threshold is not first skin contact. Neither historical execution of a particular return branch nor hardware, mesh contact, player intent, or a successful thumb-and-index clamp follows from these numbers.

## Frozen geometry log

MEASURED — Candidate 0400f69da12acf40f970f99134dcc52422129481. Git blob IDs matched the historical 9c9dc369 tree for hands/{skeleton,math,poses,grips,system} and scenes/table/{queries,kinds,peanut}. Units mm. Invert the reported offset point using [flatTakeAt](../../../src/hands/grips.ts#L1645), 31.5 radius and the .15 rad shoulder turn in [poses](../../../src/hands/poses.ts). Inferred stack centre [331.363,779,71.894] lies within 3 mm scatter of [333.5,779,74] in [layout](../../../src/scenes/table/layout.ts#L332). Used nominal 90° yaw; the ±.04 rad scatter in [money](../../../src/scenes/table/money.ts#L245) cannot move the index outside either footprint (direct short-axis margin 3.02 mm, yaw perturbation under 1.5). At fraction 5/10 the input thumb-index gap falls from 39.854 to 30.111 across the [33.8 threshold](../../../src/hands/sources/tracked.ts#L19). This is an input model, not a reconstructed render.

| Quantity | Direct | Offset |
|---|---:|---:|
| First sampled-sphere entry, continuous open pose parameter after easing | .5199 | .5146 |
| Little tip centre at entry | 275.819,883.970,217.905 | 287.470,882.821,236.915 |
| Remaining horizontal push gap then | 12.825 | 12.945 |
| First push-circle overlap parameter | .5582 | .5484 |
| Little tip at push boundary | 283.700,888.098,204.195 | 295.248,886.408,225.950 |
| Closing grip point | 331.363,804,71.894 | 356.440,797.932,102.874 |
| Recomputed bottle vs cash gaps | 21.721 vs 22 | 15.282 vs 15.932 |
| Closing index centre | 302.882,779.177,37.394 | 328.488,777.813,65.039 |
| Index centre to cash / bottle | 0 / 55.033 | 0 / 37.306 |
| Thumb centre to cash / bottle | 18.261 / 65.451 | 9.061 / 52.454 |
| Little tip centre distance from axis / height above base | 28.910 / 10.397 | 25.878 / 6.201 |
| Minimum horizontal wrist-index segment distance to axis, sampled | 90.871 | 80.583 |

MEASURED — Roots use the open source pose against a fixed bottle at [328,880,199], 1/256 parameter brackets then bisection, not motion integration. The nearest sphere is the little tip, radius 9.5. At push entry the vertical test also passes and the gap is decreasing. Closing transforms use the separately reported bottle centres [398.99,922,68.32] and [410.97,922,74.91]; rounded coordinates explain up to .008 mm difference. See [colliders](../../../src/hands/system.ts#L271), [sizes](../../../src/scenes/table/kinds.ts#L39) and [authored bottle](../../../pipeline/blender/table/build_props.py#L575): upright cylinder radius 46, half height 140; the rounded square reaches 51.675 at most, tapering near the foot. Even the vertical grip-to-cash rays clear that envelope by at least 9.6 mm. Segment spacing below .12 mm cannot reverse separation. These are geometric witnesses, not collision detection on a rendered hand.

## Where the decision splits

1. MEASURED — [stepHand](../../../src/hands/system.ts#L613) needs a close, not first open contact. [handPoint](../../../src/scenes/table/index.ts#L444) and [pushWith](../../../src/scenes/table/queries.ts#L1271) instead use empty-hand horizontal advance and grip-point overlap (45 + 46 radius, ±25 height allowance). They can move a bottle without claiming it. No tip test, no target lock, no B9. Dealer reservations and a changed claim's [refuseGrip](../../../src/scenes/table/index.ts#L823) are separate.
2. MEASURED — [near](../../../src/hands/table-port.ts#L505) ranks centre distance minus radius with height/id ties and exposed-stack adjustments. [stepHand](../../../src/hands/system.ts#L682) excludes mansOwn and checks palm orientation for unnamed whole grips. The bottle's [wrapGrip](../../../src/hands/grips.ts#L390) is a fist grip. In both static poses [palmFacesThing](../../../src/hands/system.ts#L339) fails for an upright bottle: palm points [330.566,796,96.068] / [355.872,786.435,125.601], over 73 mm laterally from axis, outside 46. Both heights are within 782–1062, so the nearest axis vector is horizontal. Down-facing cosine against that vector is at most 0 / sin(.15) = .1495, not .5. The relaxed wrap gate does not apply: local x is horizontal, so [wrapAxis](../../../src/hands/grips.ts#L408) gives 90°, not ≤60°, and the palm points down. This is conditional on these poses: the usual selection reads preceding clay and the bottle before the table advances, not the historical post-step sample.
3. MEASURED — [stepPeanuts](../../../src/scenes/table/peanut.ts#L211) checks tracked, not awaiting open, fresh close. [sayGrabbed](../../../src/scenes/table/queries.ts#L224) handles an existing hold first. Empty: nearest man's object within 70 of wrist-local [0,-20,-80], higher wins ties, with separate fan, carried glass and fine rules. [grabbable](../../../src/scenes/table/queries.ts#L163) sorts surface gap, height, id, respects reservations, but omits palm eligibility. A strictly nearer non-man vetoes; equality does not. Both frozen comparisons would veto cash if it were the nearest protected candidate and that bottle were free. This is not a ray or occlusion check. The man's money cannot be taken, but the row can be earned without taking it.
4. MEASURED — [grabsHeard](../../../src/shop/hears.ts#L1915) uses mansPaper and hearPaper on the grabbed row or new actual hold, with per-man/category repeat suppression, not fingertip proximity or a shove. [Shop dispatch](../../../src/shop/system.ts#L1061) feeds the [B9 trigger](../../../src/talk/triggers.ts#L365). The rule also covers ordinary attempts at another man's cards, bills and rolls, and the same palm mismatch is possible beside a beer bottle or glass. UNKNOWN: any further observed false rejection. The player's own stack and pot use actual capture, not this veto.

STATED recommendation — Keep physical shoves, ownership, protected reservations and valid held-object priority. If correcting ambiguous empty closes, share eligibility from the same legal hand pose at close. Prefer a protected surface actually reached by the active pinch pads over a side-only, ineligible blocker only when the pads' approach is clear. Retain genuine intervening geometry, fan ordering, cooldowns and existing unambiguous proximity responses; neither any-finger contact nor a global tolerance is enough. No teleport, scripted detour, actor exception, forced line or automatic grab. No evidence here warrants changing bottle physics.

MEASURED log — Dec 20 MT, Node 20.20.2. 18 GiB free before install, 17 before geometry. Install estimate/cap 30/60 s, job 73955 (PID 3760) npm ci --ignore-scripts --no-fund --no-audit, 5.820 s. Geometry estimate/cap 10/20 s each: PID 4079 .305 s exited 1 (both arc endpoints outside push circle); PID 4119 .305 s exited 0 after bracketing entry internally. No engine, B15013 rerun, build, quality pass or render.

## Reproduction · isolated geometry, no engine

From repo root with the locked dependencies installed:

    sed -n '/^```js$/,/^```$/p' deliver/looks/B15023/GEOMETRY.md | sed '1d;$d' | timeout 20 node --import tsx --input-type=module

```js
import {HAND as H, handPoints, pinchPointLocal, qFacing} from './src/hands/skeleton.ts';
import {add,sub,rot,scale,dist,norm,smooth,qSlerp,lerp3,toRoom} from './src/hands/math.ts';
const mm=p=>scale(p,1000), m=p=>scale(p,.001), print=(...xs)=>console.log(JSON.stringify(xs,(_,v)=>typeof v==='number'?+v.toFixed(4):v));
const turn=([x,y,z],a)=>{const h=norm([x-200,0,z-900]);return qFacing([h[0]*Math.cos(a),Math.sin(a),h[2]*Math.cos(a)],[0,-1,0])};
const G=[0,-20,-80], pin=mm(pinchPointLocal('right')), take=add(pin,[0,0,-18.9]);
const O=[356.440,797.932,102.874], B=[328,880,199];
let C=[333.5,779,74]; // invert grip = centre + R (G - take)
for(let i=0;i<12;i++) C=sub(O,rot(turn(C,.15),sub(G,take)));
print('centre, take',C,take);
const curl=u=>[.05,.08,.1,.1,.1].map((v,i)=>v+u*((i<2?.3:.9)-v));
const pts=(w,u)=>handPoints('right',w,u,curl(u));
const id={p:[0,0,0],q:[0,0,0,1]};
const gap=k=>1000*dist(...pts(id,smooth(k/10)).tips.slice(0,2));
const k=[1,2,3,4,5,6,7,8,9,10].find(i=>gap(i)<=33.8);
print('first closing sample, previous gap, gap',k,gap(k-1),gap(k));
const radial=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const bottle=(p,b)=>Math.hypot(Math.max(0,radial(p,b)-46),Math.max(0,Math.abs(p[1]-b[1])-140));
const stack=p=>Math.hypot(...sub(p,C).map((v,i)=>Math.max(0,Math.abs(v)-[31.5,3,67][i])));
const balls=(w,u)=>{const a=pts(w,u);return [[w.p,H.wristRadius],[toRoom(w,H.palmCollider),H.palmRadius],
  ...a.tips.map(p=>[p,H.tipRadius]),...a.knuckles.map(p=>[p,H.knuckleRadius])].map(([p,r])=>[mm(p),r*1000])};
const bisect=f=>{let l=0,h=0;while(h<1&&f(h)>0){l=h;h+=1/256}if(f(h)>0) return null;for(let i=0;i<50;i++){const t=(l+h)/2;if(f(t)>0) l=t;else h=t}return h};
for(const [name,q,g,b] of [['direct',turn(C,0),add(C,[0,25,0]),[398.99,922,68.32]],['offset',turn(C,.15),O,[410.97,922,74.91]]]){
  const w={p:m(sub(g,rot(q,G))),q};
  print(name,'grip, cash gap, bottle gap, palm',g,stack(g),bottle(g,b),mm(pts(w,0).palmPoint));
  const close=balls(w,smooth(k/10));
  print('tips: xyz, cash gap, bottle gap',close.slice(2,7).map(([p])=>[p,stack(p),bottle(p,b)]));
  print('bottle sphere margins wrist palm tips knuckles',close.map(([p,r])=>bottle(p,b)-r));
  print('centre radial distances, heights above bottle base',close.map(([p])=>[radial(p,b),p[1]-782]));
  print('wrist, index ray min horizontal separation',mm(w.p),Math.min(...Array.from({length:1001},(_,i)=>radial(lerp3(mm(w.p),close[3][0],i/1000),b))));
  // Continuous parameter on one fixed open-hand arc; bottle never moves.
  const arc=t=>({p:lerp3([.14,.825,.52],add(w.p,[0,.12,0]),t),q:qSlerp(turn([120,0,0],.1),q,t)});
  const push=t=>radial(mm(toRoom(arc(t),m(G))),B)-91;
  const skin=t=>balls(arc(t),0).map(([p,r])=>bottle(p,B)-r);
  const h=bisect(push), f=bisect(t=>Math.min(...skin(t)));
  for(const t of [f,h]) if(t!==null) print('arc t, grip, push gap, ball gaps, closest ball',t,mm(toRoom(arc(t),m(G))),push(t),skin(t),balls(arc(t),0)[skin(t).indexOf(Math.min(...skin(t)))]);
}
print('max body radius',46*.98*2**(.5-1/3.3));
```
