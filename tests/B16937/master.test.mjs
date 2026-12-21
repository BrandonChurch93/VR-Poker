import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {levels,draft} from "./master.mjs";
import {run,review} from "../B16917/stage.mjs";
import {readFileSync} from "node:fs";

const commit="972dea7b5b09b22cc258c7ea5838497421865f52";
const ledger="a1ed3acae82be763bc9fff1ff31950dd99a2d6ac820c953eb98c363f439177ab";
test("real row 857 cannot create a master",()=>assert.throws(()=>draft(commit,ledger,[]),/missing parts: T2, T3/));
test("stale ledger pin rejected",()=>assert.throws(()=>draft(commit,
  "546caf6ff7a64ff25f58bdea74b1715cc533438fc15ec0ebcceb09d5060f3d26",[]),/SHA256/));
test("no moving ref",()=>assert.throws(()=>draft("HEAD",ledger,[]),/immutable/));
test("measured T1 only, non-rendering stereo and fold level probe",()=>{
  const wav=execFileSync("git",["cat-file","blob",commit+":audio/sfx/source/tape.load.T1.take1.wav"]);
  assert.equal(createHash("sha256").update(wav).digest("hex"),"698b9206544d8ff70f8a7312830999a2f5edb450a582e168bc4e48685ad3bf19");
  const channels=[0,1].map(c=>Float32Array.from({length:48000},(_,i)=>wav.readInt16LE(44+4*i+2*c)/32768));
  const p=levels(channels);
  assert(Math.abs(p.stereo.lufs+30)<.2 && Math.abs(p.stereo.peakDb+8.8)<.15);
  assert(Math.abs(p.mono.peakDb+13.2)<.15);
  console.log(p);
});

// Deliberately separate; real private packets are not committed or fabricated.
if(process.env.B16937_PRIVATE==="1"){
  const custody="f8e79215df89f807abae4cad83bcde01d6555184c502ec45d495b5c99306b249";
  const blind="b30921a211a6d8802644392bc43050181f8746dcf767680fd752a1084d5529f9";
  const packet=readFileSync("out/work/B16917/evidence/T1.blind.json");
  test("lead unavailable ruling preserves review HOLD and no assembly",()=>{
    const r=run(commit,ledger,[custody,blind]);
    assert.equal(r.blind[0].verdict,"NOT RUN");
    assert(r.blind[0].review && r.blind[0].measurementOnly && r.blind[0].listenFirst);
    assert.equal(r.blind[0].real,0);
    assert(!r.mix&&!r.pending&&!r.authorized);
  });
  test("wrong key cannot reuse unavailable packet",()=>assert.throws(()=>
    review("T2",JSON.parse(packet).sha256,packet,blind,new Set()),/binding/));
  test("edited even under its own new pin is not a lead disposition",()=>{
    const edited=Buffer.concat([packet,Buffer.from("\n")]);
    assert.throws(()=>review("T1",JSON.parse(packet).sha256,edited,
      createHash("sha256").update(edited).digest("hex"),new Set()));
  });
}
