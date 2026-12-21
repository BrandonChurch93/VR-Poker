# B16144 — Page output of five isolated SFX, two decodes each

All ten rendered outputs were below −1 dB on both measures. Camera was closest (Opus true peak −1.311114560707153 dBTP); it is also the only fixture for which the pre-guard counter registered a hold. These are page-output results, not revised raw peaks or clearance for other scenes. No cuts, manifest entries, runtime selection rules, settings, checks, or product files changed.

## Measurements

Each row uses one forced piece in one synthetic event. The stereo true peak is the project's 4× estimate, and sample peak is the maximum absolute value of all final left and right samples in dBFS. No display rounding was used in either decision. Tick is the stock highest **sample** tick, not an intersample timestamp. Exit is the unmodified stock verdict.

| Piece | Decode | True dBTP | Sample dBFS | Tick | Holds | Exit |
|---|---|---:|---:|---:|---:|---:|
| camera.shot.1 | Opus | -1.311114560707153 | -1.3499990775341528 | 407 | 1 | 0 |
| camera.shot.1 | MP3 | -1.3430369554595813 | -1.3500002870857264 | 407 | 1 | 0 |
| money.drop.3 | Opus | -3.8735747500030144 | -3.8735747500030144 | 355 | 0 | 0 |
| money.drop.3 | MP3 | -4.042967015599889 | -4.042967015599889 | 355 | 0 | 0 |
| money.rake.2 | Opus | -15.19975083668157 | -15.311199224656987 | 439 | 0 | 0 |
| money.rake.2 | MP3 | -15.705253170776272 | -15.852650174044463 | 439 | 0 | 0 |
| peanut.crack.2 | Opus | -12.032570626264887 | -12.032570626264887 | 355 | 0 | 0 |
| peanut.crack.2 | MP3 | -12.411996732040462 | -12.411996732040462 | 355 | 0 | 0 |
| rocket.launch.1 | Opus | -3.642511606356478 | -3.644542320169615 | 458 | 0 | 0 |
| rocket.launch.1 | MP3 | -4.126291931314138 | -4.152839204480375 | 458 | 0 | 0 |

[Full receipt](proof.json) includes both per-ear readings, peak sample frame indices, Float32 hashes, source file and response identity, render settings, player stats, actual rows, direct comparisons and stock verdicts. Receipt SHA-256: `79e7604dfc4ece5151d5cdbc3b267a0bf27fd570490ce15248557de5f041e621`. Every render reported one file and one start, limiter on, guard watched, no unseen seconds, no missing, skipped, late or unlevelled rows, no samples above −1 dBFS, and no sample hair invoked.

The camera counter recorded 2.5416666666666665 ms (Opus) and 2.5 ms (MP3). It watches samples **before** the guard and computes a counter via the static curve; it is not a trace of AudioWorklet gain reduction ([player.ts:134–156](../../src/sound/player.ts#L134-L156), [counter](../../src/sound/player.ts#L269-L302)). Final peaks above came from the rendered destination channels, not that counter.

## Scope and row provenance

Base AA [38b065a970f7f1f2a908da40ab3e6cd4b804015d](https://github.com/BrandonChurch93/VR-Poker/commit/38b065a970f7f1f2a908da40ab3e6cd4b804015d), tree `36da0f28c816cb65581df3c699bbafd348f63392`. Manifest blob `c6816c8153126ecab13ea1157950b1a9bbeb37aa`. The five inputs were fixed by [B16139](https://github.com/BrandonChurch93/VR-Poker/blob/138290d67e1f3fe970e45463bb770b2c352d64cb/tests/B16139/README.md), not selected after playback. No raw rescan, glass, extinguisher, or additional SFX. No scene or full night was launched.

Each [MadeUpTake](../../src/sound/testing/offline.ts#L211-L225) uses identity head rotation at [0, 1.2, 0.9] m, event tick 350 of 600 at 60 Hz, with one second extra tail. This is an imposed event time, not a captured gameplay timestamp. A new row is visible after its own tick per the harness. There was no physical action simulation: shop positions and felt and peanut events are specified examples, not measured thing poses. Rake position is resolved by the game's own table lookup.

Each row came from a fresh seed-1987 world, real manifest book and first production level draw. Only the fixture copy's zero-based take index was set to target the requested piece after checking eligibility. Four of five draws differ from the forced piece. The gain field is the game's actual logged gain (including its own six-place convention), not the measured peak. Both sets receive exactly the same fixture.

| Piece | Position m | Level input | Gain | First index → proof |
|---|---|---|---:|---:|
| camera.shot.1 | [−0.3, 1.2, 0.9] | Shop camera 30 cm left, no measured speed, nominal 1 plus seeded spread and cap | 1 | 1 → 0 |
| money.drop.3 | [0, 0.74, 0.1] | Landing on felt at 1 m/s, full force 1 | 0.95105 | 3 → 2 |
| money.rake.2 | [0, 0.74, 0] | Table, pot push rule, plain force 0.5 | 0.310904 | 0 → 1 |
| peanut.crack.2 | [0, 1.11, 0.7] | Held nut 20 cm in front of mouth, plain force 0.5 | 0.411141 | 0 → 1 |
| rocket.launch.1 | [0.2, 0.76, 0.14] | Bottle rocket, singleton default, no skitter | 1 | 0 → 0 |

- [Book ranking](../../src/sound/manifest.ts#L218-L235), [force pool](../../src/sound/log.ts#L78-L98), [row gain and placement](../../src/sound/log.ts#L151-L174), [speed table and spread](../../src/sound/tuning.ts#L17-L31).
- [Camera and rocket hooks](../../src/shop/items.ts#L421), [launch](../../src/shop/items.ts#L626), [shop row](../../src/shop/engine.ts#L2063-L2081), [item location](../../src/shop/engine.ts#L2352-L2356), [shop playback](../../src/sound/shop.ts#L9-L29), [singleton defaults](../../src/core/world.ts#L1478-L1501). Item coordinates are supplied to the row, not resolved from a live shop run.
- [Felt landing](../../src/scenes/table/moneydrop.ts#L24-L35), [pot push](../../src/sound/system.ts#L254-L255), [table](../../src/sound/places.ts#L50), [crack radius](../../src/scenes/table/crack.ts#L15-L29), [mouth](../../src/scenes/table/peanut.ts#L38-L51), [activity rule](../../src/sound/things.ts#L858), [placement and speed](../../src/sound/things.ts#L940-L951). The crack cue has no speed-based level, and is inside 25 cm but outside the 10 cm eating radius.

## Measurement chain and limits

The temporary entry imports the unchanged [offline page](../../src/sound/testing/offline.ts#L263-L392) and adds fixture assembly only. The [takepeak build and HRTF pattern](../../src/sound/testing/takepeak.mjs#L57-L82) uses Vite library mode, an ephemeral loopback-only server, the existing Chromium software launch helper, and a 2 s HRTF warm-up with a 30 s stop. Node v20.20.2, Vite 8.4.1, Chromium 159.0.8154.6. Each render requested the manifest and exactly one designated file; HTTP status, ordered URLs, Git blob IDs and SHA-256 response bytes were checked. First means Ogg Opus; second means MP3. There is no fallback inference.

Native Chromium decodeAudioData and OfflineAudioContext, 48 kHz, stereo, 528,000 frames per channel, sequential. Real createPlayer, loaded buffers, master at player.masterLevel, room on and page guard true, limiter ready, default tail. No tap, guard clone, no-room comparison, stand-up fade or line timing. [Guard wiring](../../src/sound/player.ts#L420-L504) uses the shipped [tuning](../../src/sound/tuning.ts#L76-L127), including limiter threshold −1.35 dB. Full output was read with chunk, not from the rounded console summary. [Mixer truePeakDb](../../tools/lib/mixer.mjs#L184-L220) is the repository's short-sinc estimator, not a claim about every possible analog reconstruction. [takepeakVerdict](../../src/sound/testing/peaks.mjs#L114-L125) compares true peak to −1 dBTP and sample peak to −1 dBFS with 0.00001 dB hair. A separate strict flag requires both readings at or below −1 without that allowance.

This isolates the five cuts in the specified poses and gain history only. It cannot establish results for arbitrary heads, simultaneous sources, other playback rates, hardware, browsers, devices, fallback limiters or live loading. The [stock harness](../../src/sound/testing/offline.ts#L255-L262) explicitly warns that two offline renders can differ. Output hashes identify this observation, not a bit-exact reproduction requirement. Historical [B3654 shipped prints](../../pipeline/sound/scratch/look/mend/b3654/prints-shipped.txt) include different cases and an older page limit; they are not these results.

## Attempt ledger — exhausted, no further starts

All starts used a 5 GiB floor, GIT_NO_LAZY_FETCH=1 and a process-group SIGKILL timeout at twice the estimate. This was a deliberately partial no-checkout AA worktree, not a claim that an entire repository was clean. The in-memory index written to tree matched AA, measured paths had no Git diff, and unrelated tracked paths were absent on disk. Temporary probe/build products under out/B16144 and a link to the existing dependency installation were present outside the committed tree. Only evidence files are added to the AA parent. External work-copy checksum manifest verified 15/15 before both build attempts; the audio code needs no picture inputs.

| Attempt | Estimate / stop | Wall | Free bytes before | Outcome |
|---|---:|---:|---:|---|
| 1 | 60 / 120 s | 10.212 s | 15,886,897,152 | Exact AA preparation succeeded. Fresh explicit filtered shallow AA fetch; changed src paths, manifest and ten files verified. |
| 2 | 90 / 180 s | 1.004 s | 15,804,592,128 | Exit 1 at Vite. Three UNRESOLVED_IMPORT errors via dynamic room shapes → Sal → faces: src/sound/index.ts needed audio/FORMAT.json; src/faces/rest.ts needed pipeline/blender/sal/sal.json and pipeline/heads/vince/presets.json. No server, browser, decode or render. |
| 3 | 90 / 180 s | 12.116 s | 15,804,592,128 | Final approved group, only the three missing AA files materialized locally. 15,804,518,400 bytes immediately after; unchanged probe. Exit 0, all ten renders completed. |

Attempt 3 used existing AA blobs `32db6a0b515180eb46200ead3eaf40f857f2bd29`, `7e7ba138056f32391b296e71f7a1a1c7bfbdccfa` and `743de1d9656cd1f633bac61201ce3d2aa567c49f` in the order above, no additional fetch. The internal 11,281 ms in the receipt excludes materialization, setup and shutdown. Free space was rechecked before build, Chromium, HRTF, and each render (minimum 15,800,270,848 bytes). No fourth attempt.

## Exact temporary measurement code (archival text, not a registered test)

out/B16144/input.mjs — SHA-256 `a54e812d3e050fd9b99c1ae242d763a80451008f9591f0f3853faab59ac6e1ec`

```js
import "../../src/sound/testing/offline.ts";
import {config, clockNumbers} from "../../src/core/config.ts";
import {addSound, emptyWorld} from "../../src/core/world.ts";
import {createRandom} from "../../src/core/random.ts";
import {readManifest, bookFromManifest} from "../../src/sound/manifest.ts";
import {sounding, useBook, forceOfSpeed, poolOfForce} from "../../src/sound/log.ts";
import {shopPlayback} from "../../src/sound/shop.ts";
import {TUNING} from "../../src/sound/tuning.ts";

globalThis.makeFixtures = async () => {
  const {manifest, problems} = readManifest(await (await fetch("audio/manifest.json")).json());
  const book = bookFromManifest(manifest);
  useBook(book);
  const fixtures = [
    ["camera.shot",0,{source:"camera",at:[-.3,1.2,.9]},true],
    ["money.drop",2,{speed:1,at:[0,.74,.1]},false],
    ["money.rake",1,{source:"table",force:TUNING.plainForce},false],
    ["peanut.crack",1,{at:[0,1.11,.70]},false],
    ["rocket.launch",0,{source:"bottle_rocket",at:[.2,.76,.14]},true]
  ].map(([id,take,s,shop])=>{
    const ctx={config,clock:clockNumbers(config),random:createRandom(config.seed)};
    const w=emptyWorld(config,config.seed);
    w.tick=350;
    const hook={id,source:s.source,tick:w.tick};
    const playback=shop?shopPlayback(ctx)(w,hook):null;
    const natural=shop?addSound(w,{id,source:s.source,at:s.at,...playback}):sounding(w,ctx,{id,...s});
    const force=shop?null:s.speed==null?s.force??TUNING.plainForce:forceOfSpeed(id,s.speed);
    const ranked=book.ranked(id);
    const eligible=shop?ranked:poolOfForce(ranked,force,undefined);
    if(!eligible.includes(take)) throw Error("ineligible "+id);
    const row={...natural,take};
    return {input:s,force,ranked,eligible,naturalTake:natural.take,proofTake:take,
      method:shop?(playback?"shopPlayback + addSound":"addSound defaults"):"sounding",
      take:{head:{p:[0,1.2,.9],q:[0,0,0,1]},ticks:600,rows:[row]}};
  });
  return {problems,fixtures};
};
```

out/B16144/probe.mjs — SHA-256 `55bd9b41ec6799db86cce0735c63c6c7a5f24944e5b00242c500b7af549834b6`

```js
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,readFileSync,statfsSync} from "node:fs";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {build,version} from "vite";
import {launch} from "../../tools/lib/browser.mjs";
import {serveDirs} from "../../tools/lib/frozen.mjs";
import {root} from "../../tools/lib/paths.mjs";
import {truePeakDb} from "../../tools/lib/mixer.mjs";
import {takepeakVerdict} from "../../src/sound/testing/peaks.mjs";

const start=Date.now();
const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
const guard=()=>{
  const {bavail,bsize}=statfsSync(root);
  assert(bavail*bsize>=5*1024**3);
  return bavail*bsize;
};
const sha=b=>createHash("sha256").update(b).digest("hex");
const proof=f=>{
  const file="public/"+f, blob=git("rev-parse","HEAD:"+file);
  assert.equal(blob,git("hash-object",file));
  return {file,blob,sha256:sha(readFileSync(file))};
};
const manifest=proof("audio/manifest.json"), m=JSON.parse(readFileSync(manifest.file));
const base=git("rev-parse","HEAD"),tree=git("rev-parse","HEAD^{tree}");
assert.equal(base,"38b065a970f7f1f2a908da40ab3e6cd4b804015d");
assert.equal(tree,"36da0f28c816cb65581df3c699bbafd348f63392");
assert.equal(manifest.blob,"c6816c8153126ecab13ea1157950b1a9bbeb37aa");
const dir=mkdtempSync(join(root,"out/B16144/built-"));
console.log("proof folder",dir);
const records={base,tree,manifest,node:process.version,vite:version,buildFree:guard(),results:[]};
await build({root,configFile:false,logLevel:"silent",publicDir:false,build:{outDir:dir,emptyOutDir:false,minify:false,
  lib:{entry:join(root,"out/B16144/input.mjs"),formats:["iife"],name:"soundOfflinePage",fileName:()=>"offline.js"}}});
writeFileSync(join(dir,"index.html"),'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
const served=await serveDirs([dir,join(root,"public")]);
let browser;
try {
  records.launchFree=guard();
  const launched=await launch({width:320,height:200});
  browser=launched;
  const {page,consoleLines}=launched;
  records.chromium=launched.browser.version();
  const responses=[];
  page.on("response",r=>{if(r.url().startsWith(served.address+"audio/"))responses.push(r);});
  await page.goto(served.address,{waitUntil:"load"});
  records.hrtfFree=guard();
  records.hrtfMs=await Promise.race([page.evaluate(()=>soundOffline.loadPlaces(2000)),
    new Promise((_,reject)=>setTimeout(()=>reject(Error("HRTF timeout")),30000).unref())]);
  records.limits=await page.evaluate(()=>({takeMaxDb:soundOffline.mix.truePeakMaxDb,
    pageTruePeakMaxDb:soundOffline.tuning.pageTruePeakMaxDb,hairDb:soundOffline.tuning.pageSampleHairDb}));
  assert.deepEqual(records.limits,{takeMaxDb:-1,pageTruePeakMaxDb:-1,hairDb:.00001});
  const {fixtures,problems}=await page.evaluate(()=>globalThis.makeFixtures());
  console.log(JSON.stringify({fixtures,problems}));
  assert.deepEqual(problems,[]);
  assert.equal(fixtures.length,5);
  records.fixtures=fixtures;
  for(const {take} of fixtures) for(const [set,codec,ext] of [["first","opus","ogg"],["second","mp3","mp3"]]){
    const r=take.rows[0], id=r.id+"."+(r.take+1), piece=m.items[r.id].pieces[r.take];
    assert.equal(piece.id,id);
    assert.equal(piece.file,"sfx/"+id);
    assert.equal(m.sets[set].ext,ext);
    assert.equal(m.sets[set].dir,codec);
    const path="audio/"+codec+"/"+piece.file+"."+ext, input=proof(path);
    responses.length=0;
    const options={room:true,guard:true,set};
    const free=guard();
    const result=await page.evaluate(([t,o])=>soundOffline.renderTake(t,"audio/manifest.json",o),[take,options]);
    const s=result.stats;
    console.log(id,set,s.started,s.limiter,result.files,result.notFetched);
    assert.deepEqual(responses.map(x=>x.url().slice(served.address.length)),["audio/manifest.json",path]);
    for(const [i,f] of [manifest,input].entries()){
      assert.equal(responses[i].status(),200);
      assert.equal(sha(await responses[i].body()),f.sha256);
    }
    assert.equal(result.frames,528000);
    assert.deepEqual([result.rows,result.files,s.started,s.limiter],[1,1,1,"on"]);
    assert.deepEqual([result.notOnList,result.notFetched,s.skipped,s.lateRows],[[],[],[],[]]);
    assert.deepEqual([s.notLoaded,s.unknown,s.late,s.noLevel],[0,0,0,0]);
    const channels=[],ears=[];
    for(let ch=0;ch<2;ch++){
      const x=new Float32Array(result.frames);
      for(let from=0;from<x.length;from+=480000){
        const b=Buffer.from(await page.evaluate(([c,f])=>soundOffline.chunk(c,f,480000),[ch,from]),"base64");
        assert.equal(b.length,4*Math.min(x.length-from,480000));
        x.set(new Float32Array(b.buffer,b.byteOffset,b.length/4),from);
      }
      let top=0,frame=0,samplesOver=0;
      const line=Math.pow(10,records.limits.takeMaxDb/20);
      for(let i=0;i<x.length;i++){
        const v=Math.abs(x[i]);
        if(!Number.isFinite(v)) throw Error("bad sample");
        if(v>top){top=v;frame=i;}
        if(v>line)samplesOver++;
      }
      assert(top>0);
      const sampleDb=20*Math.log10(top);
      assert(Math.abs(sampleDb-result.samplePeakDb[ch])<1e-8);
      ears.push({ear:ch?"R":"L",float32Sha256:sha(x),sampleDb,frame,samplesOver,truePeakDb:truePeakDb([x])});
      channels.push(x);
    }
    const peak=truePeakDb(channels),topSampleDb=Math.max(...ears.map(x=>x.sampleDb));
    const verdict=takepeakVerdict({guard:true,truePeakDb:peak,topSampleDb,...records.limits});
    const entry={id,set,input,free,options,result,ears,truePeakDb:peak,topSampleDb,
      strict:peak<=records.limits.pageTruePeakMaxDb&&topSampleDb<=records.limits.takeMaxDb,verdict};
    records.results.push(entry);
    console.log(id,set,peak,topSampleDb,verdict.exit);
    writeFileSync(join(dir,id+"."+set+".json"),JSON.stringify(entry,null,2)+"\n",{flag:"wx"});
  }
  assert.deepEqual(served.missing,[]);
  assert.deepEqual(consoleLines.filter(s=>s.startsWith("pageerror:")),[]);
  assert.equal(records.results.length,10);
  records.elapsedMs=Date.now()-start;
  writeFileSync(join(dir,"proof.json"),JSON.stringify(records,null,2)+"\n",{flag:"wx"});
  if(records.results.some(e=>e.verdict.exit))process.exitCode=1;
} finally {
  if(browser)await browser.close();
  await served.close();
}
```
