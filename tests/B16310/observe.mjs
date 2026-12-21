// From project root: node_modules/.bin/tsx tests/B16310/observe.mjs R.json NEW_OUTPUT_DIR
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, mkdirSync, writeFileSync, statfsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { Vector3, Quaternion } from "three";
import { worldAt } from "../../src/capture/worldtake.ts";
import { config, clockNumbers } from "../../src/core/config.ts";
import { headOf } from "../../src/faces/head.ts";
import { headDrawnAt as Donnie } from "../../src/scenes/donnie/built/headdrawn.ts";
import { headDrawnAt as Vince } from "../../src/scenes/vince/built/headdrawn.ts";
import { headDrawnAt as Sal } from "../../src/scenes/sal/built/headdrawn.ts";
import { lipsReaderOf } from "../../src/scenes/men/holds.tool.ts";
import { parseGlb, joinFromDisk, builtPaths } from "../../src/scenes/sal/built/testing.ts";
import { placesOf } from "../../src/scenes/sal/built/places.tool.ts";
import { cigarRootOf, cigarTipNow } from "../../src/scenes/sal/built/measure.ts";
import { createPlayer } from "../../src/sound/player.ts";
import { FakeAudio, FakeBuffer, FakePanner } from "../../src/sound/testing/fake-audio.ts";

const product = "e021abdcc50dc6de3d84a903b261fc0502514b12";
const tree = "c1985023b34f4e961de945a7b70ab92b5bb64c11";
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const read = path => JSON.parse(readFileSync(path));
const file = path => {
  const blob = git("rev-parse", product + ":" + path);
  assert.equal(git("hash-object", path), blob);
  return {path, blob, sha256:sha(readFileSync(path))};
};
const free = statfsSync(".");
assert(free.bavail * free.bsize > 5 * 2**30);
assert.equal(git("rev-parse", product+"^{tree}"), tree);
assert.equal(git("diff", "--name-only", product, "--", ".", ":(exclude)tests/B16310"), "");
const raw = readFileSync(process.argv[2]), takeHash = sha(raw);
assert.equal(takeHash,"e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80");
const take = JSON.parse(raw), {tickHz:hz} = take.clock;
assert.deepEqual([take.startTick,hz],[2078,60]);
assert.equal(clockNumbers().tickHz,hz);
const manifest = read("public/audio/manifest.json");
const lips = read("src/scenes/men/lips.measured.json");
const dist = (a,b) => Math.hypot(...a.map((v,i)=>v-b[i]));
const mm = (a,b) => dist(a,b)*1000;
const round = n => +n.toFixed(6);
const results = {product,tree,takeHash,manifest:file("public/audio/manifest.json"),
  measured:file("src/scenes/men/lips.measured.json"),cases:[]};
const csv = ["id,worldTick,offsetTicks,rowX_m,rowY_m,rowZ_m,pannerX_m,pannerY_m,pannerZ_m,rigX_m,rigY_m,rigZ_m,gap_mm,rigFromFirst_mm,headTurnFromFirst_deg"];

async function landmark(man) {
  const name = man.toLowerCase();
  const head = file("public/assets/men/"+name+"-head.film.glb");
  const rough = file("public/assets/men/"+name+"-head.rough.glb");
  const table = file("src/scenes/"+name+"/built/"+(man==="Sal"?"headsteps":"head")+".json");
  let measuredMm,anchorMm,extra;
  if (man==="Sal") {
    const body = file("public/assets/men/sal-body.film.glb");
    const paths = builtPaths("film");
    assert.equal(paths.head,resolve(head.path));
    assert.equal(paths.body,resolve(body.path));
    const sal = await joinFromDisk("film");
    placesOf(sal,{body:"",head:""});
    sal.root.updateMatrixWorld(true);
    const bone = sal.body.head;
    const p = new Vector3(...cigarTipNow(sal.head,cigarRootOf(sal.head)));
    measuredMm = p.sub(bone.getWorldPosition(new Vector3())).applyQuaternion(
      bone.getWorldQuaternion(new Quaternion()).invert()).multiplyScalar(1000).toArray();
    anchorMm = read(table.path).cigarRootOwn.map(x=>1000*x);
    extra = {body,method:"near cigar end in Sal head bone axes"};
    sal.dispose();
  } else {
    const rig = headOf(man,"film",(await parseGlb(head.path)).scene);
    rig.root.updateMatrixWorld(true);
    const at = lipsReaderOf(rig)().mouth;
    measuredMm = rig.root.worldToLocal(at).multiplyScalar(1000).toArray();
    anchorMm = lips[man].film.lipsInHeadMm;
    extra = {method:"roll-shape front lip in head root axes",
      measurementFilmSha:lips[man].film.head,measurementRoughSha:lips[man].rough.head,
      roughAnchorMm:lips[man].rough.lipsInHeadMm};
  }
  return {head,rough,table,...extra,anchorMm,measuredMm,deltaMm:dist(measuredMm,anchorMm)};
}

for (const [id,man] of [["E1.19","Vince"],["E1.20","Donnie"],["E1.21","Sal"]]) {
  const rig = await landmark(man);
  console.log(man,JSON.stringify(rig));
  const rows = take.sound.filter(e=>e.id===id);
  assert.equal(rows.length,1);
  const row = rows[0];
  assert.deepEqual([row.action,row.source,row.offsetTicks,row.rate,row.loop],["play",man+".mouth",0,1,false]);
  const line = take.slices.talk.flatMap(([,t])=>t.started).find(l=>l.lineId===id);
  assert(line && line.cutTick==null);
  const item = manifest.items[id], piece = item.pieces[row.take];
  const opus = file("public/audio/opus/"+piece.file+".ogg");
  // Real shipped file, in memory only. No mixing or audio output.
  const pcm = execFileSync("ffmpeg",["-v","error","-nostdin","-i",opus.path,"-ac","1","-ar","48000","-f","f32le","-"],{maxBuffer:8*1024*1024});
  const buffer = new FakeBuffer(1,pcm.length/4,48000);
  buffer.getChannelData(0).set(new Float32Array(pcm.buffer,pcm.byteOffset,pcm.length/4));
  assert(Math.abs(buffer.duration-piece.seconds)<0.001);
  const loader = {
    pieces:k=>manifest.items[k]?.pieces??[], buffer:k=>k===id?buffer:null,
    fileState:k=>k===id?"loaded":"absent", want:()=>{}, lineTiming:k=>manifest.items[k]?.timing
  };
  const audio = new FakeAudio();
  const player = createPlayer({audio,loader,config,clock:clockNumbers()});
  await player.resume();
  const get = tick=>worldAt(take,tick-take.startTick);
  const headAt = w=>({Donnie,Sal,Vince})[man](w,w.tick,config);
  const events = [];
  const before = get(row.tick);
  assert(!before.sound.events.includes(row));
  player.sync({...before,sound:{events}});
  const observed = [];
  const first = row.tick+1;
  for (let i=0;i/hz<buffer.duration;i++) {
    const tick = first+i, w = get(tick);
    assert(w.sound.events.includes(row));
    assert(!w.men[man].headDrawn);
    if (i===0) events.push(row);
    audio.currentTime = i/hz;
    player.sync({...w,sound:{events}});
    assert(player.sounding().includes(row.key));
    const starts = audio.starts.filter(s=>s.buffer===buffer);
    assert.equal(starts.length,1);
    const pans = audio.made.filter(n=>n instanceof FakePanner && starts[0].reaches(n) && n.reaches(audio.destination));
    assert.equal(pans.length,1);
    const p = pans[0].at;
    const {mouth:m,q} = headAt(w);
    const init = observed[0];
    const turn = init?new Quaternion(...q).angleTo(new Quaternion(...init.q))*180/Math.PI:0;
    const gap = mm(p,m), travel = init?mm(m,init.m):0;
    assert(Number.isFinite(gap+travel+turn));
    observed.push({tick,p,m,q,gap,travel,turn});
    csv.push([id,tick,i,...row.at,...p,...m.map(x=>+x.toFixed(9)),round(gap),round(travel),round(turn)].join(","));
  }
  for (const {tick,m} of observed.slice().reverse()) assert.deepEqual(headAt(get(tick)).mouth,m);
  const peak = k=>observed.reduce((a,b)=>a[k]>=b[k]?a:b);
  const gaps = observed.map(x=>x.gap).sort((a,b)=>a-b), n = gaps.length;
  const summary = {first,through:observed.at(-1).tick,n,medianMm:(gaps[(n-1)>>1]+gaps[n>>1])/2,
    minMm:gaps[0],maxMm:peak("gap").gap,maxAt:peak("gap").tick,
    rigFromFirstMm:peak("travel").travel,maxTurnDeg:peak("turn").turn,
    panFromRowMm:Math.max(...observed.map(x=>mm(x.p,row.at))),reverseSeeks:n};
  console.log(id,JSON.stringify(summary));
  results.cases.push({id,man,row,talk:[line.startTick,line.endTick],opus,seconds:buffer.duration,rig,summary});
}
const text = csv.join("\n")+"\n";
results.csvSha256 = sha(text);
const out = process.argv[3];
mkdirSync(out);
writeFileSync(resolve(out,"ticks.csv"),text,{flag:"wx"});
writeFileSync(resolve(out,"observed.json"),JSON.stringify(results,null,2)+"\n",{flag:"wx"});
