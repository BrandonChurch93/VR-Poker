// Read-only capture from CHAIN_SNAPSHOTS; no step, input or world edits here.
import { readFileSync, writeFileSync, statfsSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { openSite, siteHash } from "../../tools/lib/frozen.mjs";
import { pngOf } from "../../tools/lib/page.mjs";
const [site,folder,out]=process.argv.slice(2);
const sha=b=>createHash("sha256").update(b).digest("hex");
const free=()=>{
  const s=statfsSync(out), gb=s.bavail*s.bsize/2**30;
  if(gb<5)throw Error("disk");
  return gb;
};
const tickWorld=t=>JSON.parse(gunzipSync(readFileSync(join(folder,t+".json.gz"))));
const cfg=JSON.parse(readFileSync("config/showcase.json","utf8"));
const frame=1, ticks=3, hz=cfg.clock.tickHz, fps=cfg.clock.captureFps;
if(hz/fps!==2)throw Error("not 60/30");
const windowOf=t=>{
  const rows=[-2,-1,0,1].map(k=>tickWorld(t+k));
  const worlds=rows.map(r=>r.world), w=worlds[2];
  if(worlds.some((v,i)=>v.tick!==t-2+i||v.seed!==1987||v.mode!=="live"||v.preset!=="night.later"))throw Error("window mismatch");
  const slices=Object.fromEntries(["game","things","hands","men","room","talk","ui","shop"].map(k=>[k,worlds.map((v,i)=>[i,v[k]])]));
  return {format:"vr-poker-world-take",version:1,preset:w.preset,seed:w.seed,mode:w.mode,startTick:t-2,ticks,
    clock:{...cfg.clock,faceStepHz:cfg.faces.stepHz},autoplay:w.hands.autoplay,cards:null,line:null,captions:w.ui.captionsOn,
    script:[],slices,sound:worlds[3].sound.events,soundCount:worlds.map((v,i)=>[i,v.sound.events.length]),disturbances:[],standIns:rows[2].standIns};
};
const opts={width:1280,height:720,tier:"rough",seed:1987,query:{preset:"night.later"},timeoutMs:90000,beside:[resolve("public")]};
console.log({free:free(),site:siteHash(site),opts});
const opened=await openSite(resolve(site),opts);
try{
  const p=opened.page;
  const info=await p.evaluate(()=>{const i=window.vrPoker.info();return {men:i.men,drawn:window.vrPoker.drawn(),renderer:i.renderer,tier:i.tier};});
  console.log("BUILT",JSON.stringify(info));
  if(!info.drawn||info.drawn.built.length!==3||info.drawn.fellBack.length)throw Error("not all built");
  for(const t of [877,250,419,428,600,867,885,891,1100,1415,1521,1785]){
    const gb=free(),take=windowOf(t),w=tickWorld(t).world;
    const image=await p.evaluate(async take=>{
      const a=window.vrPoker;await a.loadTake(take);
      return {png:a.still("eyes",1),drawn:a.drawn(),stats:a.stats()};
    },take);
    if(!image.drawn||image.drawn.built.length!==3||image.drawn.fellBack.length)throw Error("stand-in");
    const bytes=pngOf(image.png);
    writeFileSync(join(out,t+".png"),bytes,{flag:"wx"});
    console.log("FRAME",JSON.stringify({t,gb,startTick:take.startTick,frame,head:w.hands.head,
      lamp:w.room.lamp,held:w.hands.left.holds,drawn:image.drawn,stats:image.stats,
      world:sha(JSON.stringify(w)),png:sha(bytes)}));
  }
}finally{
  console.log("missing",opened.missing,"browser",opened.consoleLines.filter(s=>/^(warning|error|pageerror)/.test(s)).slice(-8));
  await opened.close();
}
