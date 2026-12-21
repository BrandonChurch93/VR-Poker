import assert from "node:assert/strict";
import {test} from "node:test";
import {execFileSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {PART_ROWS} from "../../pipeline/sound/lib/parts.mjs";
import {run,review} from "../B16917/stage.mjs";
import {source} from "../B16917/dsp.mjs";
import {pair,profile,interval,solve} from "./solve.mjs";

const commit="a4cb864f6ffd730ef845d5c4946593d9669c6273";
const ledger="68f28bf6b80cfdfe2bd46c0ca1dd8aa343a84ba67f59e64da1d0c4a01753d670";
const pin="69501d8a52d61dc64fd81e89cf5958d42340cfdad57fb10ead634c3a1357a2f9";
const seen=new Set();
const parts=PART_ROWS["tape.load"].parts.slice(0,2).map((p,i)=>source(p,
  execFileSync("git",["cat-file","blob",commit+":audio/sfx/source/tape.load."+p.key+".take1.wav"]),857+i,seen));
const [a,b]=parts.map(profile);
test("measured pair bounds exclude default equal peaks",()=>{
  const proof=pair(a,b);
  assert(proof.feasible && proof.lo<proof.hi && proof.hi<0);
  assert(Math.abs(proof.lo+2.098)<.001 && Math.abs(proof.hi+.913)<.001);
  console.log(JSON.stringify({a,b,proof}));
});
test("two actual profiles: interval boundary algebra only, no invented closing event",()=>{
  const d=interval(a,b);
  assert(!d.feasible && d.hi<d.lo && d.marginDb<0);
  for(const bound of d.bounds)assert(Math.abs(bound.hi-bound.lo-3)<1e-10);
});
test("no assembly from a pair",()=>assert.throws(()=>solve(parts),/three authenticated/));
if(process.env.B16951_PRIVATE==="1"){
  const raw=readFileSync("out/work/B16917/evidence/T2.blind.json");
  test("exact T2 minute and original responses bound; no acceptance",()=>{
    const pins=["f8e79215df89f807abae4cad83bcde01d6555184c502ec45d495b5c99306b249",
      "b30921a211a6d8802644392bc43050181f8746dcf767680fd752a1084d5529f9",
      "1eccc3980b0a3702a467ff6e1dbf9c715d6f6fc760eee087df2cc0a2d7143b35",pin];
    const r=run(commit,ledger,pins);
    assert.equal(r.blind.length,2);
    assert(r.blind.every(x=>x.review && x.measurementOnly && x.verdict==="NOT RUN" && x.real===0));
    assert(!r.authorized && !r.mix && !r.pending && r.remaining===1);
    assert(JSON.parse(raw).asks.every(x=>x.when==="2026-12-21T12:17-07:00"));
  });
  test("T2 cannot bind to another key or source",()=>{
    assert.throws(()=>review("T3",b.sha256,raw,pin,new Set()),/binding/);
    assert.throws(()=>review("T2",a.sha256,raw,pin,new Set()),/binding/);
  });
  test("invented second precision rejected under its own fresh hash",()=>{
    const edited=Buffer.from(raw.toString().replace("12:17-","12:17:00-"));
    assert.throws(()=>review("T2",b.sha256,edited,createHash("sha256").update(edited).digest("hex"),new Set()));
  });
}
