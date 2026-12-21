// Guard tests against private projections of the recorded cases. A projection
// is not another live run. Real wait receipts are pinned in tests/B16998.
import {it} from "vitest";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {config as c} from "../../src/core/config";
import {emptyWorld} from "../../src/core/world";
import {createNight} from "../../src/game/night";
import {giveActFile} from "../../src/faces/acts";
import {readPerformance} from "../../src/faces/performance";
import {gesturesAt} from "../../src/faces/gesture-cue";
import {stepWitness} from "../../src/faces/witness";
import {allowedGestures,gestureAliases} from "../../src/sound/gesture-approval";
import {liveGestures} from "../../src/sound/wordless";
import {speechReserved} from "../../src/sound/wordless-reservation";
import {decode} from "../../pipeline/sound/lib/files.mjs";

function pinned(file,digest) {
  const b=readFileSync(file);
  assert.equal(createHash("sha256").update(b).digest("hex"),digest);
  return b;
}
const records=(name,sha)=>pinned("tests/B16998/"+name+".ndjson",sha).toString().trim()
  .split("\n").flatMap(s=>JSON.parse(s).records);
const cases=records("extended","29d09e2eabcc9235e17c7f66fc81eba92e6622e6e44194241b3402f240d9b3ed");
const prior=records("historical","032b2051a5a6a084efd4039d7be5b36bd03fc36a3fd99f4c45b0b88d0c0446f5");
function project(r) {
  const w=emptyWorld(c,r.seed);
  w.game.view={...createNight({seed:r.seed}).game.view(),handNumber:r.hand,phase:r.phase,stage:r.stage};
  w.room.radio={pieceId:r.radio,since:r.radioSince};
  w.shop.boomboxPlaying=r.boombox;
  Object.assign(w.men.Donnie,{action:r.action,cards:r.cards,tells:r.tells,busyUntil:r.busy,
    lastLullHand:r.prior??undefined});
  return w;
}
function advance(w,t,n,siren=false) {
  w.tick=t;
  stepWitness(w,"Donnie",t,c,n,siren);
  return gesturesAt(w,"Donnie",c).find(a=>["F1.39","F1.40","F1.46"].includes(a.id))?.id??null;
}
const speaking=(lineId,speaker,t)=>({lineId,speaker,what:"line",startTick:t,endTick:t+80,cutTick:null});
const voices=[["D5.01","Sal"],["D5.08","Vince"],["D5.08a","Donnie"]];
it("B17010: existing silent clocks match private poses and yield without a second offer",()=>{
  const list=JSON.parse(readFileSync("public/audio/manifest.json"));
  assert.deepEqual(allowedGestures(list),[]);
  assert.equal(gestureAliases().size,0);
  assert.equal(liveGestures(list,c,()=>true),undefined);
  for(const id of ["F1.39","F1.40","F1.46"]) {
    assert.equal(list.items[id],undefined);
    const file=readPerformance(JSON.parse(readFileSync("public/faces/"+id+".json")));
    assert.ok(file.silent);
    giveActFile(file);
  }
  let starts=0,blocked=0,interruption=0;
  for(const r of [...prior,...cases]) {
    const w=project(r);
    assert.equal(advance(w,r.t,r.n),r.started,r.name+" "+r.t);
    if(!r.started) {blocked++; continue;}
    starts++;
    for(let age=1;age<=72;age++) {
      if(r.cut?.[0]===age) {
        interruption++;
        w.men.Donnie.action=r.cut[2];
        if(r.move?.[0]===age) w.game.happenings=[{kind:"ante_paid",tick:r.t+age-1}];
      }
      assert.equal(advance(w,r.t+age,72-age),age<r.active?r.started:null);
      w.game.happenings=[];
    }
    assert.equal(w.sound.events.length,0);
  }
  assert.deepEqual([starts,blocked,interruption],[8,19,5]);
  const examples=[cases.find(r=>r.started==="F1.39"),cases.find(r=>r.started==="F1.40"&&r.active===72)];
  let vetoes=0,cuts=0,reservations=0;
  for(const r of examples) {
    for(const n of [null,73,71,0]) {
      assert.equal(advance(project(r),r.t,n),null);
      vetoes++;
    }
    const blockers=[
      w=>w.shop.boomboxPlaying=true,
      w=>w.men.Donnie.action="fix his hair",
      w=>w.men.Donnie.tells=["donnie_goes_quiet"],
      w=>w.men.Donnie.cards="held",
      w=>w.game.happenings=[{kind:"ante_paid",tick:w.tick}],
      w=>w.room.radio={pieceId:r.radio?null:"radio.apero_hour",since:r.t},
      ...voices.map(([id,man])=>w=>w.talk.speaking=[speaking(id,man,r.t-1)]),
    ];
    // Radio off/on determines the identity at onset. A new station on
    // that exact draw cannot support humming along yet.
    for(const block of blockers) {
      const off=project(r);
      block(off);
      const expected=off.room.radio.pieceId===null&&r.radio?"F1.39":null;
      assert.equal(advance(off,r.t,72),expected);
      if(!expected) vetoes++;
      const w=project(r);
      assert.equal(advance(w,r.t,72),r.started);
      block(w);
      assert.equal(advance(w,r.t+1,71),null);
      assert.equal(w.men.Donnie.witness.cut,r.t+1);
      assert.equal(advance(w,r.t+2,70),null);
      cuts++;
    }
    const resume=project(r);
    assert.equal(advance(resume,r.t,72),r.started);
    assert.equal(advance(resume,r.t+1,70),null);
    assert.equal(advance(resume,r.t+2,70),null);
    assert.equal(advance(project(r),r.t,72,true),null);
    for(const [id,man] of voices) {
      const w=project(r);
      assert.equal(advance(w,r.t,72),r.started);
      w.talk.coming=[speaking(id,man,r.t+15)];
      assert.equal(speechReserved(w,"Donnie",c,[],26400,"table"),true);
      // Competing speech can be published after the men stepped.
      w.talk.speaking=[speaking(id,man,r.t)];
      assert.deepEqual(gesturesAt(w,"Donnie",c),[]);
      assert.equal(w.sound.events.length,0);
      reservations++;
    }
  }
  console.log("GUARD10 "+JSON.stringify({starts,blocked,interruption,vetoes,cuts,reservations}));
});

it.skipIf(!process.env.B17010)("B17010: no intact yawn fits even if all exterior samples were removed",()=>{
  const meta=JSON.parse(pinned("audio/voice/cuts/F1.46.json","dff0229b32ef71999e166b575dd5adcb504dcb0de9e1415e83e958088696bfae"));
  const take=JSON.parse(pinned("audio/voice/source/F1.46.take1.json","3dba749bcab9129c4f4b7938781ab70a02d5709b7e883995d1c733f93742c359"));
  assert.equal(take.take,meta.take);
  assert.equal(take.piece,meta.id);
  const path="audio/voice/cuts/F1.46.wav";
  pinned(path,"67e17a949cbe157ea525754df2a9c9578be25dde7d5f673ec412abefef685f11");
  pinned(meta.scene.file,"08b4bbafc18df98cb73d4799752f330218f7b9e4697958bda896ea9a577e614a");
  const raw=decode(meta.scene.file),cut=decode(path);
  for(const wav of [raw,cut]) assert.deepEqual([wav.rate,wav.channels],[48000,1]);
  const frames=s=>Math.round(48000*s);
  const origin=frames(meta.scene.start), end=frames(meta.scene.end);
  assert.equal(cut.mono.length,end-origin);
  assert.equal(meta.pulses.length,1);
  const {start,peak,end:stop}=meta.pulses[0];
  const burst=[start,peak,stop].map(frames);
  const intact=burst[2]-burst[0];
  assert.equal(intact,frames(meta.noWord.bursts.lengths[0]));
  const differences=cut.mono.reduce((n,x,i)=>n+Number(x!==raw.mono[i+origin]),0);
  const burstDifferences=cut.mono.subarray(burst[0],burst[2]).reduce((n,x,i)=>
    n+Number(x!==raw.mono[i+origin+burst[0]]),0);
  const hits=cases.filter(r=>r.started===meta.id);
  assert.equal(hits.length,1);
  const budget=hits[0].active*(48000/c.clock.tickHz);
  const report={take:meta.take,origin,end,rawFrames:raw.mono.length,cutFrames:cut.mono.length,
    differences,burstDifferences,burst,rawBurst:burst.map(f=>f+origin),intact,budget,
    shortAtOriginalOffset:burst[2]-budget,shortWithoutLead:intact-budget};
  console.log("BURST10 "+JSON.stringify(report));
  assert.equal(burstDifferences,0);
  assert.deepEqual([intact,budget,report.shortWithoutLead],[44640,42400,2240]);
});
