import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
// @ts-expect-error the helpers are plain ESM
import { checkMedia, chunkMode, complete, contractOf, exportPart, pack, rangeOf, readParts, reconcile, saveState, stageNew, unpack, validateRow, verifyImported, withJobLock } from "../tools/lib/clip-chunks.mjs";
// @ts-expect-error the recorder is plain ESM
import { expectedReadings, mouthsRecordOf, planOf, platesOfChunks, wordsSeenOf } from "../tools/clip.mjs";

const sha = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");
const settings = { width:32, height:32, startTick:80, request:"request", take:"take", site:"site", samples:4, commit:"commit" };
const plan = planOf({ticks:8,tickHz:60,fps:30,width:32,height:32,chunk:2});
const line = {lineId:"a",speaker:"Sal",startTick:75,endTick:90};
const caption = {...line, text:"Hello", place:true, fromTick:80};
const take = {startTick:80, slices:{
  talk:[[0,{speaking:[]}],[2,{speaking:[line]}],[6,{speaking:[]}]],
  ui:[[0,{captions:[]}],[2,{captions:[caption]}],[6,{captions:[]}]],
}};
const expected = expectedReadings(take,plan,()=>[{from:0,to:15,w:"Hello"}]);
const contract = {...contractOf(settings,plan), expected};
const row = (index:number, data = Buffer.from("video")) => {
  const from = index*2, frames = [from,from+1], plate = index === 0 ? 1 : 2;
  return {index, from, frames:2, file:"chunk-000"+index+".mp4", sha256:sha(data), drawSeconds:1,
    plates:[plate], words:[expected[plate].word([{box:[1,2,3,4],seen:1}])],
    mouths:frames.map(frame=>({frame,jaw:{Sal:frame/4}})),
    readings:frames.map(frame=>({frame, tick:80+2*frame, png:sha(String(frame)), captions:true, men:1,
      plates:Number(frame===plate),sounds:Number(frame===plate), ...(frame===plate?{}:{standIns:[]})}))};
};
let dir:string, folder:string, target:string;
beforeEach(()=>{
  dir = mkdtempSync(join(tmpdir(),"clip-chunks-"));
  folder = join(dir,"parts");
  target = join(dir,"new");
  mkdirSync(folder);
});
afterEach(()=>rmSync(dir,{recursive:true,force:true}));
const film = (index:number,rate=30) => {
  const file = join(dir,row(index).file);
  execFileSync("ffmpeg",["-v","error","-y","-f","lavfi","-i","color="+(index?"red":"blue")+":s=32x32:r="+rate,
    "-frames:v","2","-c:v","libx264","-bf","0","-pix_fmt","yuv420p","-an","-video_track_timescale","15360",file]);
  return row(index, readFileSync(file));
};
const stage = () => stageNew(target,(tmp:string)=>complete(folder,contract,tmp));

describe("verified distributed pre-mix chunks",()=>{
  it("requires the whole kept captioned preview, explicit half-open indices and an exact plan",()=>{
    const options = {name:"job",take:"file",tier:"preview",format:"preview",view:"eyes",shipped:true,
      captions:true,attached:true,chunk:"15","chunk-range":"0:1","plan-sha":contract.id};
    expect(chunkMode(options)).toBe("chunk-range");
    expect(rangeOf("1:2",2)).toEqual({first:1,end:2});
    for(const change of [{fresh:true},{detached:true},{from:"0"},{seconds:"1"},{tier:"rough"},{name:"../x"},
      {captions:false},{shipped:false},{"chunk-plan":true},{"plan-sha":"bad"}])
      expect(()=>chunkMode({...options,...change})).toThrow();
    for(const span of ["0:0","1:1","0:3","-1:2","0:1.5","01:2","0-2"])
      expect(()=>rangeOf(span,2)).toThrow();
  });
  it("binds the packet to every plan setting, timebase, metadata and video byte",()=>{
    const data = Buffer.from("video"), packet = pack(contract,row(0),data);
    expect(unpack(contract,packet)).toEqual({row:row(0),video:data});
    for(const key of Object.keys(settings))
      expect(()=>unpack(contractOf({...settings,[key]:"other"},plan),packet)).toThrow(/wrong plan/);
    expect(()=>unpack(contractOf(settings,{...plan,fps:60}),packet)).toThrow(/wrong plan/);
    for(const i of [0,35,40,packet.length-1]){
      const changed = Buffer.from(packet);
      changed[i]^=1;
      expect(()=>unpack(contract,changed)).toThrow(/SHA/);
    }
    expect(()=>pack(contract,row(0),Buffer.from("wrong"))).toThrow(/video SHA/);
  });
  it("does not accept missing or inconsistent per-frame evidence, offsets, or times",()=>{
    const r = row(0);
    for(const change of [{from:1},{frames:1},{index:2},{file:"../chunk-0000.mp4"},{plates:[]},{words:[]},
      {readings:[]},{mouths:[]},{mouths:[r.mouths[0],{frame:1,jaw:{Sal:-1}}]}])
      expect(()=>validateRow(contract,{...r,...change})).toThrow();
    for(const change of [{tick:2},{frame:3},{png:"x"},{captions:false},{men:0},{standIns:null},{sounds:2}])
      expect(()=>validateRow(contract,{...r,readings:[{...r.readings[0],...change},r.readings[1]]})).toThrow();
    const altered = row(0);
    altered.words[0].plates[0].text = "Not the line";
    expect(()=>validateRow(contract,altered)).toThrow(/lettering/);
    expect(()=>validateRow(contract,{...r,words:[],plates:[],readings:r.readings.map(a=>({...a,sounds:0,plates:0}))})).toThrow(/take evidence/);
  });
  it("publishes whole packets once and recovers a crash before the state update without overdrawing",()=>{
    const r = film(1), receipt = exportPart(dir,contract,r);
    expect(()=>exportPart(dir,contract,r)).toThrow(/EEXIST/);
    const state = {plan,done:[]};
    reconcile(state,readParts(folder,contract));
    expect(state).toMatchObject({done:[receipt],lastFrameSha256:sha("3"),captionsLast:true});
    saveState(dir,state);
    expect(JSON.parse(readFileSync(join(dir,"clip.state.json"),"utf8"))).toEqual(state);
    expect(()=>reconcile(state,[])).toThrow(/missing/);
    expect(()=>reconcile(state,[receipt,receipt])).toThrow();
    expect(()=>reconcile(state,[{...receipt,sha256:sha("other")}])).toThrow();
  });
  it("rejects a hole, duplicate, junk file or symlink without publishing partial state",()=>{
    exportPart(dir,contract,film(0));
    expect(()=>stage()).toThrow(/missing chunks: 1/);
    const packet = join(folder,"chunk-0000.vpc"), other = join(folder,"chunk-0001.vpc");
    copyFileSync(packet,other);
    expect(()=>stage()).toThrow(/duplicate/);
    rmSync(other);
    symlinkSync(packet,other);
    expect(()=>stage()).toThrow(/invalid packet/);
    rmSync(other);
    writeFileSync(join(folder,"junk"),"broken");
    expect(()=>stage()).toThrow(/unexpected/);
    expect(existsSync(target)).toBe(false);
    expect(readdirSync(dir).filter(n=>n.startsWith("."))).toEqual([]);
  });
  it("decodes before publishing, including when a bad clock has a valid file SHA",()=>{
    const bad = film(1,25);
    expect(()=>exportPart(dir,contract,bad)).toThrow(/wrong video/);
    expect(readdirSync(folder)).toEqual([]);
    exportPart(dir,contract,film(0));
    writeFileSync(join(folder,"chunk-0001.vpc"),pack(contract,bad,readFileSync(join(dir,bad.file))));
    expect(()=>stage()).toThrow(/wrong video/);
    expect(existsSync(target)).toBe(false);
    expect(()=>checkMedia(join(dir,row(0).file),contract,3)).toThrow(/decoded count/);
  });
  it("imports in absolute order and keeps the native jaw, plate, word and boundary readings",()=>{
    const last = exportPart(dir,contract,film(1)), first = exportPart(dir,contract,film(0));
    const rows = stage();
    expect(rows).toEqual([first,last]);
    expect(()=>stage()).toThrow(/replace/);
    expect(mouthsRecordOf(rows).jaw.Sal).toEqual([0,0.25,0.5,0.75]);
    expect(platesOfChunks(rows)).toMatchObject({frames:2});
    expect(wordsSeenOf(rows).state).toBe("words shown whole");
    const state = {plan,done:[]};
    reconcile(state,rows);
    expect(state).toMatchObject({firstFrameSha256:sha("0"),lastFrameSha256:sha("3"),standInsFirst:[],standInsLast:[]});
    for(const d of rows) expect(sha(readFileSync(join(target,d.file)))).toBe(d.sha256);
    verifyImported(target,rows);
    writeFileSync(join(target,last.file),"changed after import");
    expect(()=>verifyImported(target,rows)).toThrow(/video changed/);
  });
  it("keeps the exact video and AAC clocks through the recorder's 15+15 frame stream copy",()=>{
    const ff = (...args:string[]) => execFileSync("ffmpeg",["-v","error","-nostdin",...args],{cwd:dir});
    for(const color of ["red","blue"]){
      ff("-f","lavfi","-i","color="+color+":s=32x32:r=30","-frames:v","15","-c:v","libx264",
        "-bf","0","-g","30","-pix_fmt","yuv420p","-video_track_timescale","15360","-an",color+".mp4");
      checkMedia(join(dir,color+".mp4"),contract,15);
    }
    writeFileSync(join(dir,"list"),"file 'red.mp4'\nfile 'blue.mp4'\n");
    const mux = (seconds:string,file:string) => ff("-f","concat","-safe","0","-i","list","-f","lavfi","-t",seconds,
      "-i","anullsrc=r=48000:cl=stereo","-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac",
      "-b:a","192k","-ar","48000","-ac","2","-movflags","+faststart",file);
    mux("1","joined.mp4");
    checkMedia(join(dir,"joined.mp4"),contract,30,true);
    expect(()=>checkMedia(join(dir,"joined.mp4"),contract,30)).toThrow();
    mux("0.9","truncated.mp4");
    expect(()=>checkMedia(join(dir,"truncated.mp4"),contract,30,true)).toThrow(/audio clock/);
  });
  it("serializes competing writers and releases the lock even on failure",async()=>{
    await expect(withJobLock(target,async()=>{
      await expect(withJobLock(target,()=>null)).rejects.toThrow(/lock/);
      throw new Error("cancelled");
    })).rejects.toThrow(/cancelled/);
    expect(await withJobLock(target,()=>42)).toBe(42);
  });
});
