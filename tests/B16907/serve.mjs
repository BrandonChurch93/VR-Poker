// Run from repository root. Loopback only; no normal game server, public writes or Vite config.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
const base="eeb14daf2d29e2a9a6bde77ae0c423382c692865";
const blob=p=>execFileSync("git",["show",base+":public/audio/"+p],{maxBuffer:20e6});
const {sets,items}=JSON.parse(blob("manifest.json"));
if(items["tape.load"]) throw Error("Recheck fixture");
const files=new Map();
const clips=["tape.buttons","tape.hiss","tape.donnie"];
const standIn={...items["money.rake"].pieces[0],id:"tape.load.1"};
const subset=Object.fromEntries(clips.map(id=>[id,items[id]]));
subset["tape.load"]={kind:"sound",pieces:[standIn]};
files.set("/audio/manifest.json",JSON.stringify({version:1,sets,items:subset}));
for(const {dir,ext,probe} of Object.values(sets)){
  for(const name of [probe,...Object.values(subset).flatMap(i=>i.pieces.map(p=>p.file))]){
    const path=dir+"/"+name+"."+ext;
    files.set("/audio/"+path,blob(path));
  }
}
files.set("/run.js",(await build({entryPoints:["tests/B16907/live.mjs"],bundle:true,write:false,platform:"browser",format:"esm"})).outputFiles[0].contents);
files.set("/",'<button>Measure</button><pre></pre><script type="module" src="/run.js"></script>');
const server=createServer((req,res)=>{
  if(!files.has(req.url)){res.writeHead(404);return res.end();}
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Content-Type",req.url==="/"?"text/html":req.url==="/run.js"?"text/javascript":"application/octet-stream");
  res.end(files.get(req.url));
});
server.listen(47108,"127.0.0.1",()=>console.log("http://127.0.0.1:47108/"));
setTimeout(()=>server.close(),120000).unref();
