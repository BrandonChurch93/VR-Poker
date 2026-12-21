import {openPage,pngOf,freeDiskGb,record} from "../../tools/lib/page.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";

const dir=process.argv[2],read=name=>JSON.parse(readFileSync(dir+"/"+name+".json","utf8"));
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const width=1280,height=720,tier="rough",seed=877;
const meta=record({width,height,tier,seed});
assert(!meta.commit.includes("+changes") && freeDiskGb()>=5);
const run=await openPage({width,height,tier,seed,query:{preset:"night.first",view:"eyes"},timeoutMs:90000});
try{
  console.log(meta,run.site.sha256);
  for(const name of ["before","contact","reply","ante","held","approach","pour","shuffle","second"]){
    const take=read(name);
    const {url,drawn,men,hashes}=await run.page.evaluate(async t=>{
      const v=window.vrPoker;
      const load=await v.loadTake(t);
      const url=v.still("eyes",load.frames-1);
      return {url,drawn:v.drawn(),men:v.info().men,hashes:v.info().hashes};
    },take);
    if(name==="before")console.log({drawn,men,hashes});
    const png=pngOf(url),path=dir+"/"+name;
    assert(png.readUInt32BE(16)===width && png.readUInt32BE(20)===height);
    writeFileSync(path+".png",png,{flag:"wx"});
    const jpg=execFileSync("convert",["png:-","-sampling-factor","4:2:0","-quality","88","jpg:-"],{input:png});
    writeFileSync(path+".jpg",jpg,{flag:"wx"});
    console.log(name,take.startTick+take.ticks,sha(png),sha(jpg),jpg.length);
    assert(drawn.built.length===3 && drawn.fellBack.length===0);
  }
  // Measure non-silence in the shipped variant of scheduled cues; no synthetic playback.
  const events=read("events");
  const ids=["tonic.open","tonic.splash","tonic.grow","money.push","cards.deal"];
  const wanted=ids.map(id=>events.findLast(o=>o.id===id));
  const measured=await run.page.evaluate(async rows=>{
    const manifest=await (await fetch("/audio/manifest.json")).json();
    const ctx=new OfflineAudioContext(2,1,48000);
    return Promise.all(rows.filter(Boolean).map(async ({id,tick,take,gain})=>{
      const piece=manifest.items[id].pieces[take];
      const clip=await ctx.decodeAudioData(await (await fetch("/audio/mp3/"+piece.file+".mp3")).arrayBuffer());
      let peak=0;for(const s of clip.getChannelData(0))peak=Math.max(peak,Math.abs(s));
      return {tick,id,take,gain,peak,duration:clip.duration};
    }));
  },wanted);
  console.log(measured);
  assert(measured.length===ids.length && measured.every(o=>o.peak>0&&o.gain>0));
}finally{
  console.log("missing",run.missing.slice(0,10),"errors",run.consoleLines.filter(l=>/error/i.test(l)).slice(-6));
  await run.close();
}
