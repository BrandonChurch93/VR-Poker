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
const run=await openPage({width,height,tier,seed,query:{preset:"night.later",view:"eyes"},timeoutMs:90000});
try{
  console.log(meta,run.site.sha256);
  for(const name of ["closed","open","closing","playing"]){
    const take=read(name);
    const {url,drawn,men,hashes}=await run.page.evaluate(async t=>{
      const v=window.vrPoker;
      const load=await v.loadTake(t);
      const url=v.still("eyes",load.frames-1);
      return {url,drawn:v.drawn(),men:v.info().men,hashes:v.info().hashes};
    },take);
    if(name==="closed")console.log({drawn,men,hashes});
    const png=pngOf(url),path=dir+"/"+name;
    assert(png.readUInt32BE(16)===width && png.readUInt32BE(20)===height);
    writeFileSync(path+".png",png,{flag:"wx"});
    const jpg=execFileSync("convert",["png:-","-sampling-factor","4:2:0","-quality","82","jpg:-"],{input:png});
    writeFileSync(path+".jpg",jpg,{flag:"wx"});
    console.log(name,take.startTick+take.ticks,sha(png),sha(jpg),jpg.length);
    assert(drawn.built.length===3 && drawn.fellBack.length===0);
  }
}finally{
  console.log("missing",run.missing.slice(0,10),"errors",run.consoleLines.filter(l=>/error/i.test(l)).slice(-6));
  await run.close();
}
