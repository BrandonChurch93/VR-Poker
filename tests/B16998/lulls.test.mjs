// Real waiting-player recipes from kit/notes/third_reader/backed22.ts.
// No synthetic markers, speech, radio edits, private audio or approvals.
import {it} from "vitest";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {startNight} from "../../src/capture/worldtake";
import {config} from "../../src/core/config";
import {giveActFile,ACT_SECONDS} from "../../src/faces/acts";
import {readPerformance} from "../../src/faces/performance";
import {gesturesAt} from "../../src/faces/gesture-cue";
import {witnessAt} from "../../src/faces/witness";
import {firstSpeech,ticksToFiller} from "../../src/talk/system";
import {readTheList} from "../../src/sound/testing/listread";

const rows=["F1.39","F1.40","F1.46"], hz=config.clock.tickHz;
const span=Math.round(ACT_SECONDS*hz);
const historical=[
  ["ante",2,9000,[[0,false]]],
  ["radio",2,15200,[[3569,false],[7852,true],[12915,false],[15113,true]]],
  ["late",1987,70700,[[68583,false],[70690,true]]],
];
const extended=[
  ["unpaid",2,17300,[[3569,false],[7852,true],[12915,false]]],
  ["first1",1,8800,[[0,false]]],
  ["first3",3,8800,[[0,false]]],
  ["first5",5,8800,[[0,false]]],
  ["late3",3,87000,[],"night.later"],
  ["late5",5,87000,[],"night.later"],
];
const line=l=>[l.lineId,l.speaker,l.what,l.startTick,l.endTick];
function watch([name,seed,end,input,preset="night.first"]) {
  const switches=input.slice();
  const {engine}=startNight({preset,mode:"live",autoplay:true,seed});
  const w=engine.world, records=[], seen=new Set();
  let lastVoice=null;
  while(!w.game.over&&w.tick<end) {
    if(preset==="night.later"&&!switches.length&&w.game.view?.phase==="late"&&
      w.game.pending?.actor==="You"&&w.game.pending.what==="ante") {
      switches.push([w.tick,false]);
      end=Math.min(end,w.tick+10500);
    }
    const control=switches.find(([t])=>t===w.tick);
    // Equivalent to setAutoplay in the input-free engine. No timing edits.
    if(control) w.hands.autoplay=control[1];
    const prior=w.men.Donnie.lastLullHand;
    const previous=ticksToFiller(w),from=w.sound.events.length;
    engine.step();
    const t=w.tick,s=w.men.Donnie,v=w.game.view,radio=w.room.radio.pieceId;
    const n=ticksToFiller(w),a=s.witness,started=a?.since===t&&rows.includes(a.id);
    if(n===span||started) {
      const candidate=v.phase==="late"?rows[2]:radio?rows[1]:rows[0];
      const action=switches.filter(([at])=>at<t).at(-1);
      records.push({name,seed,t,control:action,sinceControl:action?t-action[0]:null,hand:v.handNumber,
        stage:v.stage,phase:v.phase,radio,radioSince:w.room.radio.since,boombox:w.shop.boomboxPlaying,
        previous,n,candidate,started:started?a.id:null,prior:prior??null,action:s.action,cards:s.cards,
        busy:s.busyUntil,tells:s.tells,queue:s.queue.length,awaits:s.awaits.length,
        speaking:w.talk.speaking.map(line),first:firstSpeech(w),lastVoice,visible:0,active:0});
      if(started) {
        assert.equal(n,72);
        assert.equal(a.id,candidate);
        assert.ok(!seen.has(v.handNumber));
        assert.equal(s.lastLullHand,v.handNumber);
        seen.add(v.handNumber);
      }
    }
    const r=records.at(-1);
    if(r) {
      const age=t-r.t;
      if(!r.next&&w.talk.started.length) r.next=[age,...line(w.talk.started[0])];
      if(!r.nextSpeech&&w.talk.started.some(l=>l.what==="line"))
        r.nextSpeech=[age,...line(w.talk.started.find(l=>l.what==="line"))];
      if(!r.nextLog) {
        const e=w.sound.events.slice(from).find(e=>e.kind==="line"&&e.action==="play");
        if(e) r.nextLog=[age,e.id,e.tick];
      }
      if(r.change===undefined&&radio!==r.radio) r.change=[age,radio];
      if(r.move===undefined&&w.game.happenings.some(e=>["move","ante_paid","hand_ended"].includes(e.kind)))
        r.move=[age,w.game.happenings.map(e=>e.kind)];
      if(age<=span+4) {
        const cue=gesturesAt(w,"Donnie",config).find(g=>rows.includes(g.id));
        if(cue) {
          assert.equal(cue.id,r.started);
          assert.equal(cue.since,r.t);
          r.active++;
        }
        const face=witnessAt(w,"Donnie",t,config);
        if(face&&rows.includes(face.id)) {
          assert.equal(face.id,r.started);
          r.visible++;
          r.firstVisible??=age;
          r.lastVisible=age;
          assert.ok(!Object.keys(face.values).some(k=>/^(jaw|mouth)/.test(k)));
        }
        if(a?.since===r.t&&a.cut!=null) r.cut??=[age,a.cut-r.t,s.action,n];
        if(r.started&&a?.since!==r.t) r.gone??=age;
        if(age===span) r.atBoundary={n,action:s.action,radio,speaking:w.talk.speaking.map(line)};
      }
      r.followed=age;
    }
    if(w.talk.speaking.length) lastVoice=[t,...line(w.talk.speaking[0])];
  }
  assert.ok(!w.sound.events.some(e=>rows.includes(e.id)));
  console.log("LULL98 "+JSON.stringify({name,preset,seed,switches,end:w.tick,records}));
  return records;
}

it.skipIf(!process.env.B16998)("B16998: measure quiet edges without enabling playback",async()=>{
  const manifest=JSON.parse(readFileSync("public/audio/manifest.json"));
  await readTheList();
  assert.equal(span,72);
  for(const id of rows) {
    assert.equal(manifest.items[id],undefined);
    const file=readPerformance(JSON.parse(readFileSync("public/faces/"+id+".json")));
    assert.ok(file.silent);
    giveActFile(file);
  }
  const originals=process.env.B16998==="historical";
  const all=(originals?historical:extended).flatMap(watch);
  const hits=all.filter(r=>r.started);
  console.log("TOTAL98 "+JSON.stringify({edges:all.length,hits:hits.map(r=>[r.started,r.t,r.active,r.visible])}));
  for(const r of hits) {
    assert.ok(r.visible>0&&r.active>0&&r.active<=span);
    assert.equal(r.active,r.cut?.[1]??span);
    assert.equal(r.nextLog?.[1]??null,r.next?.[1]??null);
    assert.ok(r.nextLog===undefined||r.nextLog[0]>=r.active);
    if(r.active===span) assert.equal(r.gone,span);
  }
  if(originals) {
    assert.deepEqual(hits.map(r=>[r.started,r.t,r.active]),[["F1.40",5735,65],["F1.40",5735,65],["F1.39",15077,37]]);
    assert.ok(all.some(r=>r.candidate==="F1.46"&&!r.started&&r.action==="fix his hair"));
  } else {
    assert.ok(hits.some(r=>r.started==="F1.46"));
    assert.ok(hits.some(r=>r.active===72));
  }
  assert.ok(all.some(r=>!r.started&&r.hand===r.prior));
  for(const r of all.filter(r=>!r.started)) assert.equal(r.active+r.visible,0);
},460000);
