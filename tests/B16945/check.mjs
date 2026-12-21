import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { audit, ledger, cutProof, effects } from "./audit.mjs";

const json = f=>JSON.parse(readFileSync(f,"utf8"));
const report=audit();
test("one read-only ledger, 22 dispositions, no shipment authority",()=>{
  assert.equal(report.inventory.length,22);
  assert.equal(report.inventory.filter(x=>x.raw).length,13);
  assert.equal(report.inventory.filter(x=>x.observed).length,12);
  assert.deepEqual(report.inventory.filter(x=>x.observed?.starts && x.observed.starts===x.observed.whole).map(x=>x.id),["F1.42"]);
  assert.deepEqual([report.authorizedCalls,report.activation,report.listening],[0,false,"UNKNOWN"]);
  assert.equal(report.originalPlanned,87);
  assert.deepEqual(report.m50PaperOnly.map(x=>x.cost),[12,12,12,12,17,6]);
});
test("rejects older working ledger, changed reason or extra receipt",()=>{
  const csv=execFileSync("git",["--no-lazy-fetch","show",report.receipts+":audio/LEDGER.csv"],{encoding:"utf8"});
  for (const bad of [readFileSync("audio/LEDGER.csv","utf8"),csv.replace("T2 first part only","another part"),csv+csv.split("\n").at(-2)+"\n"])
    assert.throws(()=>ledger(bad,26400));
});
test("no raw original for the .41 alternate, no swapped voice, prompt, model or empty pulse",()=>{
  const cut=json("audio/voice/cuts/F1.41.json");
  const a=json("pipeline/sound/rest/first.json").rows.find(x=>x.id==="F1.41");
  for (const change of [{voice_id:"other"},{speaker:"Sal"},{take:"F1.41.take1"},{text_sent:a.sentAs},{pulses:[]},{model:"other"}])
    assert.throws(()=>cutProof({...cut,...change},a,cut.voice_id,true));
});
test("a partial exclusion must not hide loss of the retained piece or either codec",()=>{
  const sounds=json("sound/sounds.json").sounds;
  const manifest=json("public/audio/manifest.json");
  for (const id of ["beer.cap","rocket.launch"]) {
    const copy=structuredClone(manifest);
    copy.items[id].pieces=[];
    assert.throws(()=>effects(sounds,copy));
  }
  for (const key of ["opus","mp3"]) {
    const copy=structuredClone(manifest);
    delete copy.record.sfx.find(x=>x.row==="rocket.launch").files[key];
    assert.throws(()=>effects(sounds,copy));
  }
});
