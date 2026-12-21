import assert from "node:assert/strict";
import { readFileSync as read, writeFileSync, statfsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const side = process.argv[2];
const product = {fixed:"19b82184f539829c1687e3b59c53908bf08add60", moving:"7277055fd0daadca3338b1c7d66e66cf7031cd8d"}[side];
const git = (...a) => execFileSync("git", a, {encoding:"utf8"}).trim();
const sha = b => createHash("sha256").update(b).digest("hex");
const write = (name,b) => writeFileSync(new URL("../../out/work/B16256/"+name,import.meta.url), b, {flag:"wx"});
assert.equal(git("status","--porcelain"),"");
assert(git("diff","--name-only",product,"HEAD").split("\n").every(s=>!s||s.startsWith("tests/B16256/")));
const raw = read(process.env.SLIDE_TAKE);
const takeSha256 = sha(raw);
assert.equal(takeSha256,"5bf2bb1fdbc6eb41198ce1489bfded9f74beceae2bc78c832bb505faf689ebac");
const r = JSON.parse(raw);
const sound = r.sound.filter(x=>x.id==="shop.slide");
assert.equal(sound.length,1);
const [row] = sound;
assert.deepEqual([r.startTick,row.tick,row.take,row.source,row.rate,row.action],[0,1056,1,"Sal",1,"play"]);
const startTick=1044, ticks=174, slices={};
// Preserve each stream's last pre-roll state and every recorded change within the cut.
for (const key of ["hands","things","game","shop"]) {
  const stream=r.slices[key];
  const i=stream.findLastIndex(([t])=>t<=startTick);
  assert(i>=0);
  slices[key]=stream.slice(i).filter(([t])=>t<=startTick+ticks).map(([t,v])=>[Math.max(0,t-startTick),v]);
}
const state=(key,t)=>slices[key].findLast(([u])=>u<=t-startTick)[1];
const serve=state("shop",1057).serve;
assert.deepEqual([serve.uid,serve.item,serve.phase,serve.since],["bought.1","hairspray","sliding",1057]);
const head=state("hands",1056).head;
const path=[];
for(let t=1058;t<=1126;t++){
  assert.deepEqual(state("hands",t).head,head);
  const o=state("things",t).list.find(x=>x.id===serve.uid);
  assert.deepEqual([o.data.bought,o.data.pathT0,o.data.path,o.heldBy],[serve.uid,1057,true,null]);
  path.push([t,o.p]);
}
const input={format:r.format,startTick,ticks,clock:r.clock,sound,slices};
const digest=()=>sha(JSON.stringify(input));
const projection=digest();
const file="public/audio/opus/sfx/shop.slide.2.ogg";
const sourceSha256=sha(read(file));
assert.equal(sourceSha256,"aae18fc12a34d03a270d77c29db76800fc13949129c311c0a6b7c47a9ab4f4ba");
const {mixTake}=await import(pathToFileURL(resolve("tools/mix.mjs")));
const {wavBytes}=await import(pathToFileURL(resolve("tools/lib/mixer.mjs")));
const fs=statfsSync("."), free=fs.bavail*fs.bsize;
console.log({side,product,projection,free,head,serve});
assert(free>5*2**30);
const m=mixTake(input,JSON.parse(read("config/showcase.json")),{shipped:true});
assert.equal(digest(),projection);
assert.deepEqual([m.stats.played,m.stats.skipped,m.stats.room.on,m.stats.duck.on],[1,0,true,true]);
const used=Object.values(m.used)[0];
assert.equal(used.sha256,sourceSha256);
const bytes=wavBytes(m.left,m.right);
const name="VR-Poker-Paid-Hairspray-Slide-"+(side==="fixed"?"Fixed-at-Sal":"Following-the-Can")+".wav";
const receipt={product,tree:git("rev-parse",product+"^{tree}"),observer:git("rev-parse","HEAD"),free,
  takeSha256,projection,startTick,ticks,row,serve,head,path,sourceSha256,used,played:m.played,stats:m.stats,
  name,sha256:sha(bytes),bytes:bytes.length};
write(name,bytes);
write(side+".json",JSON.stringify(receipt,null,2)+"\n");
console.log(name,receipt.sha256,used,m.stats.lufs,m.stats.truePeakDb);
assert.equal(git("status","--porcelain"),"");
