# B14752 — Sal pose refresh and independent seek checks

MEASURED on clean sparse worktrees, Node v20.20.2. Evidence branch off a951fb86ba51bd598e413539e071c51be9aacb1d. Base e03585b1278a1b6aabddfa2b828984a2163917d5 adds tests/sal-pose-cost/digest.ts only. Candidate d4e5056a85843ca90501faa62fc2bcd97a036522 changes only src/scenes/sal/built/{man,wrist}.ts. No game or test edits. Main context fb616928a417c8079f3cb254b9651dd2709abc97 (Status 1061).

MEASURED 715 nonmonotonic clip seeks + 406 direct draws + 406 sip-cut cases per tier per revision. All six paired output hashes agree; zero stale world matrices vs reconstruction from local transforms, no updating the sampled tree. All 12 nonzero seat/count combinations observed; also requested both zero routes. Direct displayed beats 1–19, cut displayed beats 10–19 (not asserting all earlier requests show a stroke). No timing or headset inference.

## Source inspection at candidate

- wrist.ts:95–123 samples both hands parent-first. getWorldPosition refreshes the first ancestor chain, updateWorldMatrix(false,false) follows a parent already sampled, and tips use those bone matrices. The distance test samples both before rejecting boxes. The forearm trials update turned subtrees. No clamp returns before the optional full rebuild in both versions.
- man.ts:1144: headfit.ts:361–366 returns for missing fit or nonpositive weight before any world read; otherwise refreshes the root. The rail helper at 991 changes local turns only, preserving its ordinary guard. Sip 1's lazy precomputation at 1017–1074 refreshes before sampling holds and again after restoring bones. Other cross corrections use local quaternions. sip.ts:883–913 rejects absent arm/row/clip or negligible weight and arc before any matrix read, otherwise refreshes.
- man.ts:1149 and 1382: liftBlendClearance starts with unconditional root.updateMatrixWorld(true) at 719, before any arm filter or contact probe. The stroke fallback returns the normal pose, and the regular stroke calls lift directly after the guard.
- man.ts:2181: explicit root refresh before sipRig.apply and outOfGlass. Earlier stroke branch goes through poseStroke. Other guards retain the default, not a globally deferred update.

## Reproduction and original outputs

Installed once in enclosing repository root with npm ci --ignore-scripts --no-audit --no-fund. From out/work/pose-join-B14752 with detached base and candidate directories and the probe below:
```sh
set -eo pipefail
for t in film rough; do
  for r in base candidate; do
    (cd $r; node --import tsx ../probe.mjs $t) | tee $r-$t-probe.log
  done
  cmp base-$t-probe.log candidate-$t-probe.log
done
```

```
c6fb3071b83705e1e3952623afff8c97f682de5ddce47077d67ab32c10582501  probe.mjs
a56add9a5a43ee06f8fe14e2e230ab3d2432afa6165e909999516204b31d357e  base-film-probe.log
e2d6e090c3d144d112d1ecf1b4d45e88ddfd50a5d8cf9e60df88f040a33148a1  base-rough-probe.log
a56add9a5a43ee06f8fe14e2e230ab3d2432afa6165e909999516204b31d357e  candidate-film-probe.log
e2d6e090c3d144d112d1ecf1b4d45e88ddfd50a5d8cf9e60df88f040a33148a1  candidate-rough-probe.log
{"tier":"film","kind":"seeks","frames":715,"stale":0,"bads":0,"first":null,"digest":"14b3de65e3e4d132d32ace491ae3910c90c0d331f920573552e243d8a6496e45"}
{"tier":"film","kind":"direct","frames":406,"stale":0,"bads":0,"first":null,"digest":"bc360da89cad29861202e24bcdd0cbac52fedaada6e9076118f7d4c1571b3c18"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19
{"tier":"film","kind":"sip-cut","frames":406,"stale":0,"bads":0,"first":null,"digest":"14cbcd0e01981008311182ac660f9df3197b97fddd5097ee889ed03da7974dc1"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 10,11,12,13,14,15,16,17,18,19
{"tier":"rough","kind":"seeks","frames":715,"stale":0,"bads":0,"first":null,"digest":"cbd3a5fec39036d1db753b90294b796470da90f89d0e4a8b1f7ec0e1b0a8eda0"}
{"tier":"rough","kind":"direct","frames":406,"stale":0,"bads":0,"first":null,"digest":"83b31391254df5e3c5f23ab6267102868c708393b40ac600f830577f99c8e31c"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19
{"tier":"rough","kind":"sip-cut","frames":406,"stale":0,"bads":0,"first":null,"digest":"d751789d0aeca8374a43ba3dfd5100f91a1ca7643f843fac44f18ed32f5ef773"}
Donnie1,Donnie2,Donnie3,Sal1,Sal2,Sal3,Vince1,Vince2,Vince3,You1,You2,You3 10,11,12,13,14,15,16,17,18,19
```

## Scratch probe, not shipped

```js
import {createHash} from 'node:crypto';
import {Matrix4} from 'three';
const src = p => import(process.cwd()+'/src/'+p+'.ts');
const {joinFromDisk}=await src('scenes/sal/built/testing'), {seatSal}=await src('scenes/sal/built/man');
const {emptyWorld}=await src('core/world'), {config}=await src('core/config');
const {DRAW_TO,DRAW_SELF}=await src('scenes/sal/draw');
const tier=process.argv[2], man=await joinFromDisk(tier);
seatSal(man,config);
const buf=new Float64Array(44), local=new Matrix4(), next=new Map();
let hash,frames,stale,first,bads;
function start(){hash=createHash('sha256');frames=stale=bads=0;first=null}
function sample(label){
  frames++;
  let bad=false;
  man.root.traverse(o=>{
    o.position.toArray(buf);o.quaternion.toArray(buf,3);o.scale.toArray(buf,7);
    buf.set(o.matrix.elements,10);buf.set(o.matrixWorld.elements,26);
    buf[42]=+o.visible;buf[43]=o.children.length;
    hash.update(buf);
    if(o.morphTargetInfluences)hash.update(Float64Array.from(o.morphTargetInfluences));
    if(!next.has(o))next.set(o,new Matrix4());
    const m=next.get(o);
    if(o.matrixAutoUpdate)local.compose(o.position,o.quaternion,o.scale);else local.copy(o.matrix);
    if(o.parent)m.multiplyMatrices(next.get(o.parent)??o.parent.matrixWorld,local);else m.copy(local);
    if(!o.matrixWorldAutoUpdate)m.copy(o.matrixWorld);
    if(!m.elements.every((x,i)=>Object.is(x,o.matrixWorld.elements[i]))){
      stale++;bad=true;first??=[label,o.name,o.type];
    }
  });
  bads+=+bad;
}
function report(kind){console.log(JSON.stringify({tier,kind,frames,stale,bads,first,digest:hash.digest('hex')}))}
start();
for(const [name,c] of [...man.clips].reverse()){
  for(const step of [c.steps-1,0,Math.floor(c.steps/2),1,0]){
    man.pose(name,Math.min(c.steps-1,step));sample([name,step]);
  }
}
report('seeks');
const w=emptyWorld(config,2), s=w.men.Sal, counts=new Set(), beats=new Set();
for(const cut of [false,true]){
 start();counts.clear();beats.clear();
 for(const [action,routes] of [['dealer draws',DRAW_SELF],['deal the draw',DRAW_TO]]){
  for(let v=routes.length-1;v>=0;v--){
   const prev={action:'sip',variant:v%3,since:100,line:null,lineSince:-1};
   Object.assign(s,{action,variant:v,actionSince:200,actionUntil:280,cut,cutOf:cut?prev:null,befores:cut?[prev]:[]});
   for(const b of [19,0,7,6,8,10,14,18,1,...Array.from({length:20},(_,i)=>i)]){
    w.tick=200+4*b;
    const {now}=man.drawAt(w,w.tick);
    if(now.stroke){counts.add(now.stroke.route.seat+now.stroke.route.count);beats.add(now.stroke.beat)}
    sample([action,v,b,now.step]);
   }
  }
 }
 report(cut?'sip-cut':'direct');
 console.log([...counts].sort().join(','),[...beats].sort((a,b)=>a-b).join(','));
}
man.dispose();
```
