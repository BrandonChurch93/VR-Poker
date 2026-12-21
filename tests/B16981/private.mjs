// No private media in this branch. Only the pack transport is substituted;
// the store, script/identity gate and disabled production register are real.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { afterAll, beforeAll, describe, it, vi } from "vitest";
import { getFacesPack } from "../../src/core/packs";
import { loadPerformance } from "../../src/faces/store";
import { gesturePairReady, installGesturePairs } from "../../src/faces/gesture-pulse";
import { allowedGestures, gestureAliases } from "../../src/sound/gesture-approval";
import { readManifest } from "../../src/sound/manifest";
import { liveGestures } from "../../src/sound/wordless";
import { config } from "../../src/core/config";
import { preparePulseReview } from "../../tools/lib/prepare-pulse-review.mjs";

vi.mock("../../src/core/packs", async original => ({
  ...await original(), getFacesPack: vi.fn(), needsPacks: async () => false,
}));
const archive = process.env.B16981_ARCHIVE;
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const blob = path => execFileSync("git",["--no-lazy-fetch","show",
  "8e9c338827acdd516d1521b6add11df9f8ead89a:tests/B16933/private/" + path]);
const bad = file => {
  const b = Buffer.from(file);
  b[b.length-1] ^= 1;
  return b;
};
const ids = ["F1.10","F1.11","F1.12","F1.14","F1.42","F1.43"];
it("zero shipped approvals or alias discovery", () => {
  const {manifest} = readManifest(JSON.parse(readFileSync("public/audio/manifest.json")));
  assert.deepEqual(allowedGestures(manifest), []);
  assert.equal(gestureAliases().size, 0);
  assert.equal(liveGestures(manifest,config,()=>true), undefined);
  for(const id of ids) assert.equal(manifest.items[id],undefined);
});

describe.skipIf(!archive)("private B16980 + B16942", () => {
  let dir, root, five, one, sets;
  beforeAll(() => {
    const bytes = readFileSync(archive);
    assert.equal(hash(bytes),"181de66193bc3baf3e15b0f4fbe628bc35bb1f0d4bac2514b42eb0ac33ccc143");
    dir = mkdtempSync(resolve("out/work/B16981-"));
    execFileSync("tar",["--no-same-owner","--no-same-permissions","-xzf","-","-C",dir],{input:bytes});
    root = join(dir,"B16980-pack");
    const a = readFileSync(join(root,"delta.json")), b = blob("delta.json");
    assert.equal(hash(a),"f94c3fd5646ce0f701ebe0c74c44849c4ccd01c9b6349f1fa8fd87bea7d3313a");
    assert.equal(hash(b),"31fe0dcb87002a6d512bd1241ffdfce5d5a8d3299eb2c603580cd81a7cc7a1e3");
    five = JSON.parse(a); one = JSON.parse(b);
    const stock = readFileSync("public/audio/manifest.json");
    assert.equal(hash(stock),one.receipt.inputs.manifest);
    assert.equal(hash(stock),five.capsule.inputs.manifest);
    sets = JSON.parse(stock).sets;
    const put = (path,data) => {
      mkdirSync(dirname(join(root,path)), {recursive:true});
      writeFileSync(join(root,path),data,{flag:"wx"});
    };
    for(const [path,pin] of Object.entries(one.receipt.output)){
      if(path==="public/audio/manifest.json"||path==="public/faces/index.json")continue;
      const data=blob(path);
      assert.equal(hash(data),pin);
      put(path,data);
    }
    for(const p of [...five.capsule.inputs.selected,...one.receipt.inputs.selected]){
      for(const ext of ["wav","json"]){
        const path="audio/voice/cuts/"+p.id+"."+ext, data=readFileSync(path);
        assert.equal(hash(data),p[ext]);
        put(path,data);
      }
    }
  });
  afterAll(() => {
    if(dir)rmSync(dir,{recursive:true,force:true});
    installGesturePairs();
    vi.unstubAllGlobals();
  });
  it.each(ids)("%s: exact review only, regenerated marks and face, both formats",async id=>{
    const r=five.add.find(x=>x.id===id), receipt=r?five.capsule:one.receipt;
    const selection=receipt.proposals.find(x=>x.id===id);
    const item=r?r.item[1]:one.item, voice=r?r.voice[1]:one.voice;
    const alias=id+"."+selection.cut, face="public/faces/"+alias+".json";
    const read=path=>readFileSync(join(root,path));
    const {manifest,problems}=readManifest({version:1,sets,items:{[id]:item}});
    assert.deepEqual(problems,[]);
    assert.deepEqual(allowedGestures(manifest),[]);
    assert.equal(liveGestures(manifest,config,()=>true),undefined);
    const review=preparePulseReview(root,selection,item,voice,sets,read);
    const paths=[...Object.values(voice.files).flatMap(f=>[f.file,f.timing]),face];
    if(id==="F1.42")paths.push(voice.source);
    for(const p of paths)assert.equal(hash(read(p)),receipt.output[p]);
    const baked=JSON.parse(read(face)), sidecars={};
    for(const f of Object.values(voice.files))sidecars[f.timing.slice(7)]=JSON.parse(read(f.timing));
    const silent=JSON.parse(readFileSync("public/faces/"+id+".json"));
    const pack={v:1,index:null,rows:{[alias]:baked,[id]:silent},sidecars};
    getFacesPack.mockResolvedValue(pack);
    const canonical=await loadPerformance("/faces",id);
    assert.ok(canonical?.silent);
    const load=(change={},key=alias)=>loadPerformance("/faces",key,{manifest,set:"first",review,...change});
    for(const set of ["first","second"]){
      const perf=await load({set});
      assert.ok(perf?.id===alias && perf.man===selection.man && perf.frames===baked.frames && perf.sound.bursts.length);
      installGesturePairs(new Map([[id,canonical],[alias,perf]]));
      assert.equal(gesturePairReady(id),false);
    }
    // Real loose route reads a row, never asks for unrelated public media.
    getFacesPack.mockResolvedValue(null);
    vi.stubGlobal("fetch",async url=>{
      assert.equal(url,"/faces/"+alias+".json");
      return Response.json(baked);
    });
    try { assert.equal((await load())?.id,alias); }
    finally { vi.unstubAllGlobals(); getFacesPack.mockResolvedValue(pack); }
    const refuse=async (change={},key=alias)=>assert.equal(await load(change,key),null);
    await refuse({manifest:null});
    await refuse({set:null});
    await refuse({},id);
    await refuse({},id+"."+"0".repeat(64));
    for(const selection of [{...review.selection,cut:"a".repeat(64)},{...review.selection,man:"Vince"},
      {...review.selection,role:"toothpick"}])await refuse({review:{...review,selection}});
    const changed=structuredClone(manifest);
    changed.items[id].pieces[0].seconds+=.01;
    await refuse({manifest:changed});
    await refuse({review:{...review,voice:{...voice,source:"audio/voice/cuts/other.wav"}}});
    await refuse({review:{...review,read:()=>undefined}});
    for(const p of [...paths,"audio/voice/cuts/"+id+".wav","audio/voice/cuts/"+id+".json"]){
      await refuse({review:{...review,read:path=>path===p?bad(read(path)):read(path)}});
    }
    for(const field of ["timing","face"])await refuse({review:{...review,
      regenerated:{...review.regenerated,[field]:bad(review.regenerated[field])}}});
    const old=sidecars[voice.files.mp3.timing.slice(7)];
    sidecars[voice.files.mp3.timing.slice(7)]={...old,bursts:[]};
    await refuse();
    sidecars[voice.files.mp3.timing.slice(7)]=old;
    pack.rows[alias]={...baked,marks:[["open",0,0,0],...baked.marks]};
    await refuse();
    if(id==="F1.42"){
      assert.equal(await loadPerformance("/faces",alias),null);
      const fake={...baked,made:{...baked.made,sound:selection.cut.slice(0,16)}};
      delete fake.made.pcmSha256;
      pack.rows[alias]=fake;
      assert.equal(await loadPerformance("/faces",alias),null);
      await refuse();
    }
    assert.equal(gestureAliases().size,0);
    console.log("PROOF "+JSON.stringify({id,cut:selection.cut,pcm:hash(read(voice.source)),gain:voice.gainDb,
      timing:hash(review.regenerated.timing),face:hash(review.regenerated.face),frames:baked.frames,
      codecs:Object.values(voice.files).map(f=>hash(read(f.file))),ready:false}));
  });
});
