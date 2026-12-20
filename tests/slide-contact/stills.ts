// Local-only Vite fixture. Run node --import tsx tests/slide-contact/stills.ts.
// No copies or changes to the page, shader, poses or camera implementation.
// Open the printed address, then run the printed JS in the sandbox browser.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "vite";
import { TAKE_SLICES, type WorldTake } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { replay } from "./replay";

const requested=process.argv.length>2?process.argv.slice(2).map(Number):[6279,6280,6287,6288,6284,6272,6273,6210,5395,5396];
if(requested.some(t=>!Number.isInteger(t)||t<5300||t>6340))throw Error("Use ticks in the measured window");
const {night}=await replay();
const {engine}=night;
const worlds=new Map<number,typeof engine.world>();
while(engine.world.tick<=Math.max(...requested)) {
  engine.step(1);
  if(requested.some(t=>engine.world.tick>=t-8 && engine.world.tick<=t+1))
    worlds.set(engine.world.tick,structuredClone(engine.world));
}
// Frame four is the requested state, not the nearest even world tick.
function snapshot(t:number):WorldTake {
  const recent=Array.from({length:10},(_,i)=>worlds.get(t-8+i)!);
  const slices=Object.fromEntries(TAKE_SLICES.map(k=>[k,recent.map((w,i)=>[i,w[k]])])) as WorldTake["slices"];
  return {
    format:"vr-poker-world-take",version:1,preset:night.preset,seed:night.seed,mode:"capture",
    startTick:t-8,ticks:9,clock:clockNumbers(config),autoplay:true,cards:null,line:null,
    captions:recent[8].ui.captionsOn,script:[],slices,sound:recent[9].sound.events,
    soundCount:recent.map((w,i)=>[i,w.sound.events.length]),disturbances:[],standIns:[...night.set.standIns],
  };
}
const wide=process.env.B14756_WIDE==="1";
const out="deliver/looks/B14756"+(wide?"/wide":"");
mkdirSync(out,{recursive:true});
const origin="http://127.0.0.1:5176";
const server=await createServer({server:{host:"127.0.0.1",port:5176,strictPort:true,watch:{ignored:["**/deliver/**"]}},
  plugins:[{name:"b14756-snapshots",configureServer(s) {
    s.middlewares.use(async(req,res,next)=>{
      const match=/^\/b14756\/(\d+)$/.exec(req.url??"");
      if(!match || !requested.includes(+match[1])) return next();
      const t=+match[1];
      if(req.method==="GET") {
        res.setHeader("Content-Type","application/json");
        return res.end(JSON.stringify(snapshot(t)));
      }
      if(req.method!=="POST" || req.headers.origin!==origin || req.headers["content-type"]!=="image/png") return next();
      const parts:Buffer[]=[];
      for await (const part of req) parts.push(part);
      const bytes=Buffer.concat(parts);
      if(bytes.length>6e6 || bytes.readUInt32BE(0)!==0x89504e47 || bytes.readUInt32BE(16)!==1280 || bytes.readUInt32BE(20)!==720) {
        res.statusCode=400;
        return res.end("invalid frame");
      }
      const file=out+"/rough-"+t+".png";
      writeFileSync(file,bytes,{flag:"wx"});
      console.log(file,bytes.length,createHash("sha256").update(bytes).digest("hex"));
      return res.end(file);
    });
  }}]});
await server.listen();
console.log(origin+"/?mode=capture&tier=rough&preset=night.later&seed=2&w=1280&h=720");
console.log(`(async()=>{const api=window.vrPoker;await api.ready;
${wide?"api.setCaptions(false);api.setCamera([0.02,1.41,0.93],[0,0.91,-0.19],47);":"api.setCamera([0.02,1.18,0.63],[0,0.87,-0.24],37);"}
for(const t of [${requested}]) {
  const url='/b14756/'+t;
  await api.loadTake(await (await fetch(url)).json());
  const blob=await (await fetch(api.still('eyes',4))).blob();
  const sent=await fetch(url,{method:'POST',body:blob});
  if(!sent.ok) throw Error(await sent.text());
}})()`);
