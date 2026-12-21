// From repo root: node tests/B16370/serve.mjs. Local test only; never a site build.
import {createHash} from "node:crypto";
import {createServer} from "node:http";
import {mkdtempSync,readFileSync,symlinkSync,statfsSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {execFileSync} from "node:child_process";
import {build} from "vite";
import {packDistAssets} from "../../tools/pack-assets.mjs";
const pin="ec1ae6db99ab41a1a05ff7e6ecb04c64c1e4c37b";
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
if(git("rev-parse","HEAD")!==pin||git("rev-parse","HEAD^{tree}")!=="2da2f58b2829fbba125e46687223602d44b9e7ff")throw Error("pin");
const sha=b=>createHash("sha256").update(b).digest("hex");
const check=phase=>{
  const {bavail,bsize}=statfsSync("."),free=bavail*bsize;
  console.log(JSON.stringify({phase,free,utc:new Date().toISOString()}));
  if(free<5*2**30)throw Error("space");
};
const dir=mkdtempSync(resolve("out/b16370-"));
const read=file=>readFileSync(join(dir,file));
for(const name of ["audio","faces"])symlinkSync(resolve("public",name),join(dir,name),"dir");
check("compact pack");
const built=packDistAssets({distDir:dir,commitSha:pin,compact:true,holdForWorker:false});
const idx=JSON.parse(read(built.audioIndexRel));
const p=JSON.parse(read("packs/manifest.json"));
const bytes=idx.packs.map(read);
const files=new Map(),hashes={},slow=new Set();
for(const [f,[n,o,l]] of Object.entries(idx.entries)){
  if(!/\.(ogg|mp3)$/.test(f))continue;
  const slice=bytes[n].subarray(o,o+l);
  if(!read(f).equals(slice))throw Error("slice mismatch "+f);
  const id=f.split("/").at(-1).replace(/\.(ogg|mp3)$/,"");
  hashes[sha(slice)]={id,n};
  if(f.includes("/sfx/")&&!f.includes("/bed.")&&n!==idx.entries["audio/"+f.split("/")[1]+"/decode-test."+f.split(".").at(-1)][0])
    files.set(n,(files.get(n)||0)+1);
}
// The immediate next pack after the first-night group is effects, for each codec.
for(const [codec,ext] of [["opus","ogg"],["mp3","mp3"]]){
  const [group]=idx.entries["audio/"+codec+"/voice/D1.08."+ext];
  if(!files.has(group+1))throw Error("no following effects group");
  slow.add(idx.packs[group+1]);
}
console.log(JSON.stringify({pin,shaIndex:sha(read(built.audioIndexRel)),members:[built.packedOggCount,built.packedMp3Count],slow:[...slow],packs:idx.packs.map((name,i)=>[i,name,bytes[i].length,sha(bytes[i])])}));
check("native entry bundle");
await build({logLevel:"warn",publicDir:false,define:{__VR_POKER_EMBEDDED__:"true",__VR_POKER_PLAY_ONLY__:"false"},
  build:{outDir:dir,emptyOutDir:false,copyPublicDir:false,rollupOptions:{input:resolve("tests/B16370/native.mjs"),output:{entryFileNames:"native.js"}}}});
const arms=["normal","slow","mp3"],routes=new Set([p.faces,p.facesLater,"audio/manifest.json","packs/manifest.json",built.audioIndexRel,...idx.packs]);
const records=new Map();
const server=createServer(async(req,res)=>{
  const [,arm,...rest]=new URL(req.url,"http://127.0.0.1").pathname.split("/");
  const path=rest.join("/"),send=(type,body)=>{res.setHeader("Content-Type",type);res.end(body)};
  res.setHeader("Cache-Control","no-store");
  if(!arms.includes(arm)||req.headers.host!=="127.0.0.1:18670"){res.writeHead(404).end();return;}
  if(!path){
    if(records.has(arm)){res.writeHead(409).end("already launched");return;}
    check(arm);
    records.set(arm,[]);
    return send("text/html",'<meta charset="utf-8"><meta name="vr-poker-packs" content="1"><p id="status">Preparing</p><button hidden>Sit down</button><script>window.meta='+JSON.stringify({arm,hashes})+'</script><script type="module" src="./native.js"></script>');
  }
  if(!records.has(arm)){res.writeHead(404).end();return;}
  if(path==="native.js")return send("text/javascript",read(path));
  if(path==="receipt"&&req.method==="POST"){
    let text="";
    for await(const chunk of req){text+=chunk;if(text.length>500000){res.writeHead(413).end();return;}}
    const requests=records.get(arm);
    console.log(JSON.stringify({arm,utc:new Date().toISOString(),requests,transfer:requests.reduce((n,x)=>n+x.sent,0),report:JSON.parse(text)}));
    send("text/plain","recorded");
    if(arm==="mp3")server.close();
    return;
  }
  if(!routes.has(path)||!existsSync(join(dir,path))){res.writeHead(404).end();return;}
  const data=read(path),entry={path,sent:0,total:data.length,at:Date.now()};
  records.get(arm).push(entry);
  res.writeHead(200,{"Content-Type":path.endsWith(".json")?"application/json":"application/octet-stream","Content-Length":data.length});
  if(arm!=="normal"&&slow.has(path)){
    const progress=()=>{
      const b=data.subarray(entry.sent,entry.sent+4096);
      entry.sent+=b.length;entry.last=Date.now();res.write(b);
      if(entry.sent>=data.length){clearInterval(timer);res.end();}
    };
    const timer=setInterval(progress,1000);
    res.once("close",()=>{clearInterval(timer);entry.closed=Date.now()});
    progress();
  }else{entry.sent=data.length;res.end(data);}
});
server.listen(18670,"127.0.0.1",()=>console.log("READY normal slow mp3"));
