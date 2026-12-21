// Private, opt-in: re-open the combined output, compare the native gain
// and independent post-gain samples against the pre-fix five receipts.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fromSrc } from "../../tools/lib/src.mjs";
import { truePeakDb } from "../../tools/lib/mixer.mjs";

const stage = resolve(process.argv[2]);
assert.ok(stage.startsWith(resolve("out/work")+sep));
const read = p => { assert.equal(realpathSync(p),resolve(p)); return readFileSync(p); };
const json = p => JSON.parse(read(p));
const hash = p => createHash("sha256").update(read(p)).digest("hex");
const baseline = json("tests/B16885/baseline.json");
const selected = json("tests/B16885/selection.json");
const {mix} = json("config/showcase.json");
const {gainDbOf} = await fromSrc("sound","levels.ts");
const {readManifest} = await fromSrc("sound","manifest.ts");
const raw = json(stage+"/public/audio/manifest.json");
const {manifest,problems} = readManifest(raw);
assert.deepEqual(problems,[]);
assert.deepEqual(json(stage+"/capsule.json").inputs.selected,selected);
assert.equal(mix.truePeakMaxDb,-1);
assert.equal(baseline.length,5);
// The union index and each per-row index have different inventories.
// Pin both to their respective pre-change outputs.
assert.equal(hash(stage+"/public/faces/index.json"),"4757d87129f3f265f13ed0ed79d21be7788922e0979b293952b64c13f93116b2");
for (const {id,output,levels} of baseline) {
  const dir = stage+"-"+id;
  const receipt = json(dir+"/receipt.json");
  const {level} = receipt;
  for (const [file,digest] of Object.entries(output)) {
    assert.equal(hash(dir+"/"+file),digest);
    assert.equal(receipt.output[file],digest);
    if (file==="public/faces/index.json") {
      const key = receipt.pulse;
      assert.deepEqual(json(stage+"/"+file).rows[key],json(dir+"/"+file).rows[key]);
    } else if (file.startsWith("public/")) assert.equal(hash(stage+"/"+file),digest);
  }
  const entry = raw.record.voice.find(e=>e.id===id);
  const first = manifest.items[id].pieces[0];
  const prior = gainDbOf("voice",{lufs:levels.opus[0],peakDb:levels.opus[1]},mix).gainDb;
  const gain = gainDbOf("voice",first,mix).gainDb;
  assert.equal(level.before,prior);
  assert.equal(level.after,gain);
  assert.equal(level.correctionDb,gain-prior);
  assert.equal(level.playbackPeakDb,first.peakDb);
  assert.equal(level.limit,mix.truePeakMaxDb);
  assert.equal(first.lufs,levels.opus[0]);
  if (id==="F1.11" || id==="F1.14") {
    assert.ok(Math.abs(gain-prior+.1)<1e-9);
    assert.equal(entry.files.opus.samplePeakDb,levels.opus[1]);
    assert.match(entry.files.opus.peakBasis,/upper bound/);
  } else assert.equal(gain,prior);
  for (const codec of ["opus","mp3"]) {
    const f=entry.files[codec], meter=level.readings.find(x=>x.codec===codec);
    assert.deepEqual([f.lufs,f.samplePeakDb??f.peakDb],levels[codec]);
    assert.ok(f.readBack.pass && meter.boundDb+gain<=mix.truePeakMaxDb);
    assert.equal(output[f.file],hash(stage+"/"+f.file));
    const bytes=execFileSync("ffmpeg",["-v","error","-i",stage+"/"+f.file,"-f","f32le","-"]);
    const pcm=Float32Array.from({length:bytes.length/4},(_,i)=>bytes.readFloatLE(i*4));
    const peak=20*Math.log10(pcm.reduce((a,b)=>Math.max(a,Math.abs(b)),0));
    const before=truePeakDb([pcm])+prior;
    const adjusted=pcm.map(x=>x*10**(gain/20));
    const after=truePeakDb([adjusted]);
    assert.equal(meter.mixerDb,truePeakDb([pcm]));
    assert.equal(meter.sampleDb,peak);
    assert.ok(after<=mix.truePeakMaxDb && peak+gain<=mix.truePeakMaxDb);
    if (id==="F1.11" && codec==="opus") assert.ok(peak+prior>mix.truePeakMaxDb && before>mix.truePeakMaxDb);
    if (id==="F1.14" && codec==="opus") assert.ok(peak+prior<mix.truePeakMaxDb && before>mix.truePeakMaxDb);
    console.log(JSON.stringify({id,codec,prior,gain,oldSample:peak+prior,newSample:peak+gain,
      oldTrue:before,newTrue:after,ebuUpper:meter.ebuDb+.05+gain}));
  }
}
console.log("PASS 5 cuts / 10 decodes: unchanged content, corrected shared peaks");
