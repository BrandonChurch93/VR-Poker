# B15007 · One grip, two dice

MEASURED on clean L `f61b14f98e931ae7ce7a3dabcb382cad50e67450` (lead/join-b14999), Dec 20 MT. Full scripted live night, not a render or headset measurement. In three of four ordinary house pickups a fingertip center is inside the second die. The first die passes throughout. This is a physical failure, not a request to weaken hands.checks.

## Geometry transcript · job 84799 exit 0 (measurement completed, not a gate)

Each row is a fresh night. Both dice held by the named hand; mate.data.with names the primary on every held tick. All scripts skipped zero. Positions in mm in the mate’s own frame; local cube extends ±8 mm on each axis (KINDS.die). Depth is finger skin radius minus signed distance to the oriented cube. Positive means overlap, limit 4 mm. Counts use world tick after step(1).

| Hand · primary | Held ticks | Primary max | Mate max | Mate >4 | Closed >4 | Any skin sample center inside | Worst tick · finger · local xyz |
|---|---|---:|---:|---:|---:|---:|---|
| R dice.0 | 287–430 | 0.767363 | 17.075450 | 141/144 | 138/138 | 139 | 323 thumb (0.000047, −0.424550, 0.000028) |
| R dice.1 | 288–432 | 0.767361 | 0.287291 | 0/145 | 0/139 | 0 | 413 middle (−1.098197, −11.611887, −18.720618) |
| L dice.0 | 292–439 | 0.767354 | 17.075551 | 146/148 | 142/142 | 145 | 327 index (0.000022, −0.424449, 0.000034) |
| L dice.1 | 294–445 | 0.767363 | 17.075546 | 150/152 | 146/146 | 150 | 429 index (0.000074, −0.424454, −0.000007) |

At each failing peak, 9.5 mm tip radius plus 7.575 mm inside the cube, gripBlend 1. Die centers 17 mm apart. First–last over limit respectively 290–430, none, 294–439, 296–445. src/scenes/table/dice.ts:beside uses primary local +X, not the hand's free axis. src/hands/grips.ts:turnInto can use equivalent cube turns. The mate can therefore occupy a pad even when cubes clear each other. src/hands/clay-pose.ts uses shownCurls and the same joint chains; this is a skeletal contact test, not proof of final mesh pixels.

## Reproduce with local tsx from repository root

Read-only probe equivalent to the measurement; no table edits, synthetic holds, altered times or forced outcomes. The engine starts before the scripted source is attached. The target is the original primary XZ.

```sh
node_modules/.bin/tsx -e '
import {startNight} from "./src/capture/worldtake";import {scriptedHands} from "./src/hands/sources/scripted";import {tablePort as port} from "./src/hands/table-port";import {config} from "./src/core/config";import {createRandom} from "./src/core/random";import {moreOf} from "./src/hands/system";import {dist,toLocal,rot,add} from "./src/hands/math";import {shownCurls} from "./src/hands/skeleton";import {skinPoints} from "./src/hands/grips";
for(const hand of ["right","left"])for(const id of ["dice.0","dice.1"]){
const {engine}=startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});const w=engine.world;engine.step(253);const get=x=>w.things.list.find(t=>t.id===x),origin=[...get(id).p],at=[origin[0],origin[2]];
const s=scriptedHands(config,port,createRandom(11),[]);s.at(252,w);s.add([{do:"take",hand,thing:id},{do:"look",hand},{do:"wait",seconds:1},{do:"put",hand,at},{do:"rest",hand}]);engine.setSource(s);
let n=0,heldAt=0,end=0,closed=0;const rows=[0,1].map(()=>({max:-1,bad:0,inside:0,badFull:0,first:0,last:0}));
while(w.tick<600){engine.step(1);const h=w.hands[hand],m=moreOf(w)[hand],c=shownCurls(h.pinch,h.curl);
if(h.holds!==id)continue;const a=get(id),b=get(id==="dice.0"?"dice.1":"dice.0");if(b.heldBy!==hand||b.data.with!==a.id)throw Error("mate not carried");n++;heldAt||=w.tick;end=w.tick;if(h.gripBlend===1)closed++;
for(const [i,t] of [a,b].entries()){const row=rows[i];let max=-Infinity,min=Infinity;for(let f=0;f<5;f++)for(const p of skinPoints(hand,f,c[f],m.around??0)){
const v=toLocal(t,add(h.wrist.p,rot(h.wrist.q,p.at))).map(x=>1000*x),d=v.map(x=>Math.abs(x)-8),sd=Math.hypot(...d.map(x=>Math.max(0,x)))+Math.min(0,Math.max(...d)),depth=p.skin*1000-sd;max=Math.max(max,depth);min=Math.min(min,sd);
if(depth>row.max)Object.assign(row,{max:depth,at:w.tick,f,local:v,r:p.skin*1000,blend:h.gripBlend,spacing:dist(a.p,b.p)*1000})}
if(max>4){row.bad++;row.first||=w.tick;row.last=w.tick;if(h.gripBlend===1)row.badFull++}if(min<0)row.inside++}}
console.log(JSON.stringify({hand,id,n,heldAt,end,closed,rows,skipped:s.skipped}))}'
```

## Stock jobs, comparison and exclusions

Safe archive by tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 into out/refs-b15007: 15/15 manifest, 16/16 blobs, 14/14 config basenames. Sparse checkout without references; Node 20.20.2. Job 17198 npm ci --ignore-scripts --no-audit --no-fund, 123 packages. Job 18016 materialized registered files, none absent. 17 GiB free at measurement. All probes clean before evidence edit.

Job 13654 npm run parts exit 1: 1815/1838 pass; hands 27/27, sound 761/784. Missing tape.load and F1.07,09,10,11,12,13,14,15,17,21,28,30,36,37,38,39,40,41,42,43,44,46. Zero source stand-in calls. No part changed.

Jobs 92804 and 26521 stopped before measurement on sparse imports audio/FORMAT.json then pipeline/blender/sal/sal.json. Added tracked JSON to sparse coverage only. Job 65950 npm run hands -- --out out/work/B15007-hands.json exit 0: 17/17, SHA256 0d87e4fb12ff2df984b9cfdd8ef263f2ba08c80ca54147a3f2cc3ac69d7ef863. Units mm except ticks. Stock blend count is incomplete ticks on single things; fan counts through closure, chain to two-pad contact.

| Right grip | Ticks | Held | Depth | Thumb | Blend | Return |
|---|---:|---:|---:|---:|---:|---:|
| card fan | 259 | 161 | 2.47 | 7.333 | 7 | 0 |
| single card | 213 | 151 | 1.85 | 6.66 | 6 | 0 |
| banded stack | 213 | 151 | -0.01 | 0.14 | 6 | 0 |
| roll | 207 | 144 | 0 | 6.23 | 6 | 0 |
| whiskey glass | 241 | 160 | -0.04 | 3.95 | 6 | 0 |
| whiskey bottle | 261 | 168 | -0.04 | 2.48 | 6 | 0 |
| beer bottle | 251 | 162 | -0.03 | 3.24 | 6 | 0 |
| bottle opener | 206 | 144 | 2 | 0 | 6 | 0 |
| lighter | 206 | 144 | 0.97 | 0 | 6 | 0 |
| peanut | 206 | 144 | 1.31 | 0 | 6 | 0 |
| dice | 206 | 144 | 0.77 | 0 | 6 | 0 |
| car keys | 206 | 144 | 0 | 0 | 6 | 0 |
| lamp chain | 374 | 29 | 0.034 | 0.013 | 6 | 0 |
| ranking card | 213 | 151 | 1.74 | 0 | 6 | 0 |
| house card | 213 | 151 | 1.77 | 0 | 6 | 0 |
| cigar | 206 | 144 | 0.61 | 0 | 6 | 0 |
| cigar cutter | 206 | 144 | 3.89 | 0 | 6 | 0 |

- tools/lib/gate-hands.ts: 15 scripted reaches on handsBench with fake table at matched dimensions. Dynamic take/look/wait/put/rest, not static poses, but no full scene, actual use or surrounding-item test. Checks held transform, thumb once blended, clearance proxies while script runs, final XZ after 30 extra ticks not checked for clearance. Thumb seat is not necessarily actual surface contact.
- tools/lib/grip-routes.ts: fan uses real table/game/moves/hands subset, 805 body-ticks, 97 raised, five original cards home. Lamp uses makeSystems mouse, 55 mm one pull, released, pending unchanged. Not seventeen end-to-end live routes.
- tests/hands.b12367-grips.test.ts calls loop without item → simulated controllers on bench. tests/hands.b12367-shop.test.ts has full night controllers for shop and four seat items, inspection not item gag. tests/hands.padgrips.test.ts includes full night primary, not mate. tests/card-return.ts checks real fan and single body. Isolated joint pose checks such as tests/hands.wrap.test.ts cannot certify release.
- Job 40655 full night same setup as above, right for nonnegative X, left otherwise; after script idle +90 ticks, all 11 scripts skipped zero. dice.0 mate 17.075 mm by depthInHeld against actual transform. Other final XZ deviations from original aim (mm): glass.You 60.716, whiskey_bottle 20.427, lighter 0, dice.0 0.643, keys 0, stack.You.14 <0.001, roll.You.0 0, house_card 0, ranking_card 0, cigar_cutter and bottle_opener <0.001. Not all destinations necessarily legal returns.
- Job 57762: exact requested glass and whiskey bottle XZ at release ticks 460 and 496, then drift at rest by tick 650; cause not isolated. Separate bought pair control following tests/dice-twin/throw.test.ts inputs: Donnie Z offsets 0 and +0.260 m, held 87 and 89 ticks. Primary ≤0.768 and mate ≤0.857 mm in both. Hits [bought.1.2,bought.1] and [bought.1.2] respectively. Preserve those trajectories and single-event accounting. Do not change die size, limits, timing, script, or release outcomes to mask the house pair defect.
