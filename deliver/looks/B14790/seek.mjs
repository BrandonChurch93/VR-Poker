// Read only. Probe hypothetical interruptions on disposable snapshot copies,
// never on the engine or a night whose poker results are being measured.
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const THREE = createRequire(resolve("package.json"))("three");
const load = file => import(pathToFileURL(resolve(file)));
const { startNight } = await load("src/capture/worldtake.ts");
const { config } = await load("src/core/config.ts");
const { readTheList } = await load("src/sound/testing/listread.ts");
const { seatThree } = await load("src/scenes/men/nightwrists.tool.ts");
const { registerSalHandSteps } = await load("src/scenes/sal/built/handsteps.ts");
const { stepsOnMove, drawnOnMove } = await load("src/scenes/table/onmove.ts");
const { landingTickOf } = await load("src/scenes/table/handsteps.ts");
const { propContact } = await load("tests/pot-flight/geometry.ts");
const tier=process.argv[2], seed=93;
const commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
const calls=[["stack.Donnie.6","stack.Sal.14"],["stack.You.12","stack.Donnie.12"],["stack.Donnie.39","stack.Sal.1"],["stack.Sal.5","stack.Sal.13"]];
const rows=[];
await readTheList();
const seat=await seatThree(tier), off=registerSalHandSteps(seat.men.Sal,config);
try {
  const {engine}=startNight({preset:"night.first",seed,mode:"capture",autoplay:true});
  for(const ids of calls){
    const find=w=>ids.map(id=>w.things.list.find(o=>o.id===id));
    const poses=w=>find(w).map(o=>drawnOnMove(w,o,w.tick)??{p:o.p,q:o.q,part:o.where});
    const saved=[], observed=[], interrupted=[], late=[], atRoll=[];
    let release, end, touch;
    while(!engine.world.game.over){
      const w=engine.step(1), t=w.tick;
      if(!release){
        const [a,b]=find(w);
        if(!a||!b||a.data.mvSeat!=="Vince"||a.data.mvKind!=="call"||a.data.mvOf!==2||a.data.mvNth!==0||
          b.data.mvNth!==1||b.data.mvSeat!=="Vince"||b.data.mvSince!==a.data.mvSince)continue;
        const on=find(w).map(o=>stepsOnMove(w.things.list,o));
        if(on.some(o=>!o||o.alone))continue;
        release=on[0].steps.letGo;touch=on[0].steps.touch;
        end=Math.max(...on.map(o=>landingTickOf(o.move,o.steps,config.clock.tickHz)));
      }
      if(t<release-1)continue;
      const take=structuredClone({...w,sound:{...w.sound,events:[]}});
      saved.push(take);
      const actual=poses(w);
      observed.push(actual);
      if(t===release){
        const roll=w.things.list.find(o=>o.id==="roll.Vince.0");
        const box=o=>({center:new THREE.Vector3(...o.p),turn:new THREE.Quaternion(...o.q)});
        for(const [i,p] of actual.entries())if(propContact(box(p),box(roll),roll))atRoll.push(ids[i]);
      }
      if(t===end)break;
    }
    assert(saved.length>2);
    for(let i=saved.length-1;i>=0;i--){
      const snapshot=saved[i];
      assert.deepEqual(poses(snapshot),observed[i]);
      for(const cut of [touch-1,release-1,release,release+1]){
        if(snapshot.tick<cut)continue;
        const copy=structuredClone(snapshot);
        for(const o of find(copy))o.data.mvCut=cut;
        const result=poses(copy);
        if(cut<release)interrupted.push([cut,snapshot.tick,result]);
        else if(hash(result)!==hash(observed[i]))late.push([cut,snapshot.tick]);
      }
    }
    rows.push({ids,release,end,atRoll,seeks:saved.length,spin:hash(observed.map(row=>row.map(o=>o.q))),
      actual:hash(observed),earlySamples:interrupted.length,early:hash(interrupted),lateDifferences:late});
  }
  console.log(JSON.stringify(rows.map(r=>[r.release,r.atRoll.length,r.seeks,r.earlySamples,r.lateDifferences.length])));
  writeFileSync(new URL(commit.slice(0,9)+"-"+tier+"-seek.json",import.meta.url),JSON.stringify({commit,seed,tier,rows},null,2)+"\n",{flag:"wx"});
} finally {off();seat.leave()}
