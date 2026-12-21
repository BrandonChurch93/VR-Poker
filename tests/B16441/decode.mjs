// From the clean build root: node --import tsx tests/B16441/decode.mjs NEW_OUTPUT_DIR
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { findBrowser } from "../../tools/lib/paths.mjs";
import { embeddedMembers } from "../../tools/lib/embedded-packs.mjs";
import { SET_NAMES, readManifest, urlOfFile, urlOfProbe } from "../../src/sound/manifest.ts";

const out = process.argv[2], root = "out/work/play/site", manifestUrl = "audio/manifest.json";
mkdirSync(out);
const save = (file, data) => writeFileSync(join(out,file), JSON.stringify(data,null,2)+"\n", { flag: "wx" });
const text = file => JSON.parse(readFileSync(file,"utf8"));
const digest = data => createHash("sha256").update(data).digest("hex");
const stamp = text(join(root,"../dist.stamp.json"));
assert.equal(stamp.changes, "");
assert.equal(stamp.commit, "cece056a0cf90915b5db718778a6035ee3182cf6");
const meta = text(join(root,"packs/manifest.json"));
assert(meta.compact && stamp.commit.startsWith(meta.commit));
const index = text(join(root,meta.audioIndex));
const fileHashes = {};
for (const name of ["packs/manifest.json",meta.audioIndex,manifestUrl,meta.faces,meta.facesLater,...index.packs]) {
  const raw = readFileSync(join(root,name));
  fileHashes[name] = [raw.length,digest(raw)];
}
save("archives.json",{stamp,fileHashes});
// Stock verifier covers hash prefixes, all ranges, exact contiguous coverage,
// duplicate index copies and the two directly available probe files.
const members = embeddedMembers(root);
assert(members.length);
const raw = text(join(root,manifestUrl));
const source = text(join("public",manifestUrl));
const { manifest, problems } = readManifest(raw);
assert.deepEqual(problems,[]);
assert.deepEqual(raw.items,source.items);
assert.deepEqual(raw.sets,source.sets);
const record = source.record, encoded = new Map();
for (const item of [...record.sfx,...record.voice,...record.music]) {
  for (const f of Object.values(item.files)) encoded.set(f.file,f);
}
const needed = new Map(), duplicates = [];
function add(url, data) {
  if (needed.has(url)) duplicates.push(url);
  needed.set(url,data);
}
for (const key of SET_NAMES) {
  const codec = manifest.sets[key].dir;
  for (const [id,item] of Object.entries(manifest.items)) {
    item.pieces.forEach((piece,i) => {
      const url = urlOfFile(manifest,key,piece.file,manifestUrl);
      add(url,{id,i,codec,kind:item.kind,seconds:piece.seconds,ref:encoded.get("public/"+url)});
    });
  }
  const probe = record.decodeTest[codec];
  add(urlOfProbe(manifest,key,manifestUrl),{id:"probe",i:0,codec,kind:"probe",seconds:probe.seconds,
    ref:{...encoded.get(probe.copyOf),...probe}});
}
const entries = Object.entries(index.entries);
const audio = entries.filter(([url]) => /\.(ogg|mp3)$/.test(url));
const unexpected = audio.map(([url])=>url).filter(url=>!needed.has(url));
const missing = [...needed.keys()].filter(url=>!Object.hasOwn(index.entries,url));
const errors = [], requests = [], rows = [];
const summary = { stamp:stamp.commit, items:Object.keys(manifest.items).length, named:needed.size,
  entries:entries.length, audio:audio.length, timing:entries.length-audio.length, duplicates, unexpected, missing,
  archiveBytes:0, byteMismatches:[], requests, codecs:{}, errors };
const tsv = join(out,"slices.tsv");
writeFileSync(tsv,"url\titem\tpiece\tkind\tarchive\toffset\tbytes\tsha256\tmanifest_s\trecord_s\trecord_channels\tframes\thz\tchannels\tpcm_nonfinite\tchannel_peaks\tchannel_nonzero\tdelta_ms\tfaults\n",{flag:"wx"});
const browser = await chromium.launch({executablePath:findBrowser(),headless:true,
  args:["--disable-gpu","--mute-audio","--disable-background-networking"]});
try {
  summary.browser = browser.version();
  const context = await browser.newContext({offline:true,serviceWorkers:"block"});
  context.on("request",r=>requests.push(r.url()));
  for (const [n,name] of index.packs.entries()) {
    const data = readFileSync(join(root,name));
    summary.archiveBytes += data.length;
    const plan = [];
    for (const [url,[k,off,len]] of entries) {
      if (k !== n) continue;
      const buf = data.subarray(off,off+len);
      if (!buf.equals(readFileSync(join("public",url)))) summary.byteMismatches.push(url);
      if (/\.(ogg|mp3)$/.test(url)) plan.push({url,off,len,sha:digest(buf)});
    }
    if (!plan.length) { console.log(name,"timing only"); continue; }
    // No navigation, fetch, source node, graph connection, playback or renderer.
    // Each page owns one archive; decode serially and retain only scalar results.
    const page = await context.newPage();
    const result = await page.evaluate(async ({base64,plan}) => {
      const bytes = Uint8Array.fromBase64(base64);
      const ctx = new AudioContext({sampleRate:48000});
      const results = [];
      for (const {off,len} of plan) {
        try {
          const clip = await ctx.decodeAudioData(bytes.slice(off,off+len).buffer);
          const peaks = [], nonzero = [];
          let bad = 0;
          for (let c=0; c<clip.numberOfChannels; c++) {
            const samples = clip.getChannelData(c);
            let peak = 0, nz = 0;
            for (let j=0; j<samples.length; j++) {
              const v = samples[j];
              if (!Number.isFinite(v)) { bad++; continue; }
              if (v !== 0) nz++;
              peak = Math.max(peak,Math.abs(v));
            }
            peaks.push(peak); nonzero.push(nz);
          }
          results.push({frames:clip.length,hz:clip.sampleRate,channels:clip.numberOfChannels,bad,peaks,nonzero});
        } catch (e) { results.push({error:String(e)}); }
      }
      await ctx.close();
      return results;
    },{base64:data.toString("base64"),plan});
    await page.close();
    assert.equal(result.length,plan.length);
    for (const [i,{url,off,len,sha}] of plan.entries()) {
      const r = result[i], item = needed.get(url) ?? {}, ref = item.ref ?? {};
      const faults = [];
      const delta = (r.frames/r.hz - item.seconds)*1000;
      if (r.error) faults.push(r.error);
      if (!ref.file || ref.file !== "public/"+url || len !== ref.bytes || (ref.sha256 && !sha.startsWith(ref.sha256))) faults.push("record");
      if (!r.channels || r.channels !== ref.channels) faults.push("channels");
      if (!r.frames || r.hz !== 48000 || !Number.isFinite(delta) || Math.abs(delta)>30 ||
          !(Math.abs(r.frames/r.hz-ref.seconds)<=.030)) faults.push("duration");
      if (r.bad !== 0 || !r.peaks?.every(peak=>peak>0)) faults.push("PCM");
      if (faults.length) errors.push({url,faults});
      rows.push({codec:item.codec,kind:item.kind,r,delta,url});
      appendFileSync(tsv,[url,item.id,item.i,item.kind,n,off,len,sha,item.seconds,ref.seconds,ref.channels,
        r.frames,r.hz,r.channels,r.bad,r.peaks?.join(","),r.nonzero?.join(","),delta.toFixed(6),faults.join(";")].join("\t")+"\n");
    }
    console.log(name,plan.length,"slices",rows.length,"total",errors.length,"faults");
  }
  await context.close();
} finally { await browser.close(); }
for (const key of SET_NAMES) {
  const codec = manifest.sets[key].dir, subset = rows.filter(t=>t.codec===codec);
  const ok = subset.filter(t=>!t.r.error);
  const worst = ok.slice().sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))[0];
  summary.codecs[codec] = {slices:subset.length,decoded:ok.length,
    kinds:Object.fromEntries([...new Set(subset.map(t=>t.kind))].map(k=>[k,subset.filter(t=>t.kind===k).length])),
    mono:ok.filter(t=>t.r.channels===1).length,stereo:ok.filter(t=>t.r.channels===2).length,
    samples:ok.reduce((s,t)=>s+t.r.frames*t.r.channels,0),nonfinite:ok.reduce((s,t)=>s+t.r.bad,0),
    minimumChannelPeak:Math.min(...ok.flatMap(t=>t.r.peaks)),worstDeltaMs:worst?.delta,worstUrl:worst?.url,
    over1ms:ok.filter(t=>Math.abs(t.delta)>1).length,over30ms:ok.filter(t=>Math.abs(t.delta)>30).length};
}
summary.tsvSha256 = digest(readFileSync(tsv));
save("summary.json",summary);
console.log(JSON.stringify({...summary,errors:errors.slice(0,4),faultCount:errors.length}));
if (duplicates.length || unexpected.length || missing.length || requests.length || errors.length ||
    summary.byteMismatches.length || rows.length!==audio.length || !rows.length) process.exitCode = 1;
