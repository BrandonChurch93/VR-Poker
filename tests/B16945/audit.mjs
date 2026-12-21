// Read-only. No buyer, network, credential, mutation or approval path.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { checkLedger, openRows, parseCsv } from "../../pipeline/sound/lib/ledger.mjs";
import { callCost, makePlan } from "../../pipeline/sound/lib/plan.mjs";
import { partsPlan } from "../../pipeline/sound/lib/parts.mjs";

const receipts = "a4cb864f6ffd730ef845d5c4946593d9669c6273";
const game = "8e9c338827acdd516d1521b6add11df9f8ead89a";
const sample = "ff8f8c4977d737b917239a0978a1bce24a260f4b";
const git = (...args) => execFileSync("git",["--no-lazy-fetch",...args],{encoding:"utf8",maxBuffer:16<<20}).trimEnd();
const text = path => readFileSync(path,"utf8");
const json = path => JSON.parse(text(path));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
export function ledger(csv, limit) {
  const rows = parseCsv(csv);
  assert.equal(rows.length,858);
  assert.deepEqual(openRows(rows),[]);
  assert.deepEqual(checkLedger(rows,limit),{total:25515,faults:[]});
  assert.equal(sha(csv),"68f28bf6b80cfdfe2bd46c0ca1dd8aa343a84ba67f59e64da1d0c4a01753d670");
  return rows;
}
export function effects(sounds,m) {
  assert.equal(sounds.length,133);
  assert.equal(new Set(sounds.map(s=>s.id)).size,133);
  assert.deepEqual(sounds.filter(s=>(m.items[s.id]?.pieces.length??0)<s.keep).map(s=>s.id),["tape.load"]);
  assert.equal(m.items["tape.load"],undefined);
  assert.equal(m.record.sfx.length,305);
  for (const s of sounds.filter(s=>s.id!=="tape.load")) {
    const files = m.record.sfx.filter(r=>r.row===s.id);
    assert.equal(files.length,m.items[s.id].pieces.length,s.id);
    for (const r of files) for (const codec of ["opus","mp3"]) assert.ok(r.files[codec].file);
  }
  assert.equal(m.record.sfx.find(r=>r.row==="rocket.launch").take_file,"rocket.launch.take1.third.wav");
  for (const id of ["rocket.launch","beer.cap"]) {
    assert.equal(m.items[id].pieces.length,1);
    assert.ok(m.notShipped.some(x=>x.row===id && x.take===2));
  }
}
export function cutProof(c,a,voice,alternate) {
  assert.equal(c.id,a.id);
  assert.equal(c.speaker,a.man);
  assert.equal(c.voice_id,voice);
  assert.equal(c.kind,"sound");
  assert.equal(c.model,"eleven_v4");
  assert.equal(c.take,a.id+".take1"+(alternate?".remake":""));
  assert.equal(c.text_sent,alternate?a.again:a.sentAs);
  assert.ok(c.pulses.length>0 && c.noWord.bursts.stopStart.named===false);
  assert.match(c.noWord.listenFirst,/UNKNOWN/);
}
const holds = {
  "13":"no triple-breath token; retain three cigar.draw marks",
  "15":"spent: two hum misses (2/0 notes); no third",
  "17":"excluded: fourth failed breath identity; no new fallback voice",
  "21":"held: no inhale token",
  "28":"catalog hold: whole idle toothpick accents, not V4",
  "30":"catalog hold: whole sip and swallow, not V4",
  "39":"no approved tune token; F1.38 is not a substitute",
  "40":"F1.15 prerequisite failed: no hum call",
  "44":"existing six table.fingertap marks; never double"
};
export function audit() {
  // Compare working inputs with the audited game; never use the shorter local ledger as current.
  const inputs = ["src/faces","src/sound","script/lines.json","config/showcase.json","parts/PARTS.json",
    "audio/voice/cuts","audio/voice/source","sound/sounds.json","public/audio/manifest.json","public/faces/index.json",
    "tools/pack-assets.mjs","pipeline/sound/lib","pipeline/sound/rest/first.json","pipeline/sound/proposals"];
  assert.equal(git("diff","--name-only",game,"--",...inputs),"","game changed; re-audit");
  assert.equal(git("rev-parse","refs/remotes/origin/agent/hearing-b16832"),receipts,"hearing advanced; re-audit");
  const csv = execFileSync("git",["--no-lazy-fetch","show",receipts+":audio/LEDGER.csv"],{encoding:"utf8"});
  assert.ok(csv.startsWith(text("audio/LEDGER.csv")));
  const config = json("config/showcase.json"), e = config.elevenlabs;
  assert.equal(e.paidCallsOpen,false);
  assert.equal(e.authorizedCredits,26400);
  const rows = ledger(csv,e.authorizedCredits);
  const m = json("public/audio/manifest.json"), s = json("sound/sounds.json");
  effects(s.sounds,m);
  const fx = json("pipeline/sound/proposals/sounds-vince-F1.28-F1.30.json").rows;
  const plan = makePlan({config,sounds:fx,pieces:[],lines:[],ledger:rows});
  const parts = partsPlan({sounds:s.sounds,price:plan.prices.sound,model:s.model});
  assert.equal(parts.open,false);
  const units = plan.rows.find(r=>r.key==="order3").units;
  const hypothetical = fx.map(f=>{
    assert.ok(!m.items[f.id] && !s.sounds.some(x=>x.id===f.id) && !rows.some(x=>x.row_id===f.id));
    return {id:f.script_row,effect:f.id,keep:f.keep,costs:units.filter(u=>u.id===f.id).map(u=>u.cost)};
  });
  assert.deepEqual(hypothetical.map(x=>x.costs),[[6,6,6],[34,34]]);
  assert.deepEqual(rows.slice(856).map(r=>[r.row_id,+r.credits_charged]),[["tape.load.T1",11],["tape.load.T2",11]]);
  const first = json("pipeline/sound/rest/first.json"), ordered=first.rows.filter(a=>a.ordered?.startsWith("B16826,"));
  assert.equal(ordered.length,13);
  assert.deepEqual(rows.slice(842,855).map(r=>r.row_id),ordered.map(a=>a.id));
  assert.equal(rows[855].row_id,"F1.41");
  assert.equal(first.rows.find(a=>a.id==="F1.40").after,"F1.15");
  assert.ok(!first.rows.some(a=>["F1.13","F1.39"].includes(a.id)));
  assert.deepEqual(first.heldByTheLead.map(a=>a.id),["F1.21","F1.28","F1.30"]);
  assert.match(text("src/sound/gesture-approval.ts"),/const approved: readonly Acceptance\[\] = \[\]/);
  assert.ok(m.notShipped.some(x=>x.row==="F1.17"&&x.outOnTheLeadsWord));
  const lines=json("script/lines.json").filter(x=>x.block==="F1"&&!m.items[x.id]);
  const ids=lines.map(l=>l.id);
  assert.equal(ids.length,22);
  assert.deepEqual(json("parts/PARTS.json").rows.filter(x=>x.unit==="sound"&&x.state==="stand-in").map(x=>x.id).sort(),
    ["sound.tape.load",...ids.map(id=>"sound.voice."+id)].sort());
  const index=json("public/faces/index.json").rows;
  const counts = git("show",sample+":tests/B16936/README.md").split("\n").filter(line=>line.startsWith("| F1."))
    .map(line=>line.split("|").slice(1,6).map(cell=>cell.trim().split("→").at(-1)));
  assert.equal(counts.length,13);
  const inventory=lines.map(l=>{
    const id=l.id,n=id.slice(-2),a=ordered.find(x=>x.id===id);
    assert.ok(l.kind==="sound" && l.spoken==="" && !l.sound_id && index[id].silent && index[id].man===l.speaker);
    assert.ok(text("src/faces/acts.ts").includes('id: "' + id + '", man: "' + l.speaker + '"'));
    const calls=rows.filter(r=>r.row_id===id);
    const prior=calls.map(r=>({planned:+r.planned_credits,charged:+r.credits_charged}));
    const effect=["28","30","44"].includes(n);
    const row={id,actor:l.speaker,cue:l.text,voice:effect?null:e.voices[l.speaker].name,prior};
    if (!a) {
      assert.ok(holds[n]);
      assert.equal(calls.length,n==="15"?2:n==="17"?4:0);
      return {...row,disposition:holds[n]};
    }
    const alternate=n==="41",voice=e.voices[l.speaker].id;
    assert.equal(calls.length,alternate?2:1);
    calls.forEach((r,i)=>{
      const idTake=id+".take1"+(i?".remake":"");
      const receipt=json("audio/voice/source/"+idTake+".json");
      assert.equal(receipt.take,idTake);
      assert.equal(receipt.history.model_id,"eleven_v4");
      assert.equal(receipt.history.charged,+r.credits_charged);
      assert.deepEqual(receipt.inputs,[{text:i?a.again:a.sentAs,voice_id:voice}]);
      assert.equal(r.note.endsWith("checks passed"),!alternate||i===1);
    });
    const stem="audio/voice/cuts/"+id,c=json(stem+".json");
    cutProof(c,a,voice,alternate);
    const [,starts,signal,whole,eof]=counts.find(x=>x[0]===id);
    return {...row,disposition:alternate?"alternate; not in original playback set":n==="42"?"private proof only":
      +whole?"mixed completion":+starts?"no whole first burst":"no observed start",
      seconds:c.seconds,raw:sha(readFileSync(stem+".wav")),side:sha(readFileSync(stem+".json")),
      observed:alternate?null:{starts:+starts,signal:+signal,whole:+whole,eof:+eof}};
  });
  const sum=(list,field)=>list.reduce((v,r)=>v+Number(r[field]),0);
  assert.equal(sum(inventory.filter(x=>x.observed).map(x=>x.observed),"whole"),59);
  assert.equal(sum(rows.slice(842,855),"credits_charged"),79);
  return {game,receipts,sample,authorizedCalls:0,activation:false,listening:"UNKNOWN",charged:25515,
    configured:e.statedPrices,measured:plan.prices,originalPlanned:sum(rows.slice(842,855),"planned_credits"),
    originalCharged:79,alternateCharged:7,blocked40Only:callCost(first.rows.find(x=>x.id==="F1.40").sentAs.length,plan.prices.voice),
    hypothetical,m50PaperOnly:parts.units.map(({key,cost})=>({key,cost})),inventory};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(audit(),null,2));
