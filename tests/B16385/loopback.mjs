// Serve the clean local embedded build with observer scripts in the HTML response only.
import {createServer} from "node:http";
import {readFileSync,writeFileSync,existsSync,statSync,mkdirSync,statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {resolve,extname} from "node:path";
const site=resolve("out/work/embedded/site"),out=resolve("out/work/B16385-visit");
const tests=resolve("tests/B16385");
const sha=b=>createHash("sha256").update(b).digest("hex");
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
const pin="a8dd5ed500cfca3a0bcc298665adf6ec59ed7639";
if(git("rev-parse","HEAD")!==pin||git("rev-parse","HEAD^{tree}")!=="d4805c80a7cc901873487f1260fa5bbea83142f9")throw Error("pin");
const index=readFileSync(site+"/index.html","utf8");
const manifest=JSON.parse(readFileSync(site+"/packs/manifest.json"));
const audio=JSON.parse(readFileSync(site+"/"+manifest.audioIndex));
const voice=id=>"audio/opus/voice/"+id+".ogg";
const fx=audio.packs[audio.entries[voice("D1.08")][0]+1];
if(fx!=="packs/audio-3.f3a21145.bin")throw Error(fx);
const wanted=["D1.08","D1.09","D1.10","A6.23","B6.01"],ids={};
for(const id of wanted){
  const [p,o,n]=audio.entries[voice(id)],slice=readFileSync(site+"/"+audio.packs[p]).subarray(o,o+n);
  if(!slice.equals(readFileSync("public/"+voice(id))))throw Error("slice "+id);
  ids[sha(slice)]=id;
}
const mime={".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".glb":"model/gltf-binary",".json":"application/json",".html":"text/html; charset=utf-8",".ogg":"audio/ogg",".mp3":"audio/mpeg",".wasm":"application/wasm"};
const log=o=>console.log(JSON.stringify({utc:new Date().toISOString(),...o}));
let started=false,count=0,parts=0,effects=null;
const space=()=>{const {bavail,bsize}=statfsSync(".");log({free:bavail*bsize});if(bavail*bsize<5*2**30)throw Error("space")};
mkdirSync(out);
log({pin,ids,fx,index:sha(index),files:[...index.matchAll(/src="\.\/(assets\/[^"]+\.js)"/g)].map(m=>[m[1],sha(readFileSync(site+"/"+m[1]))])});
const server=createServer(async(req,res)=>{
  if(req.headers.host!=="127.0.0.1:18685"){res.writeHead(403).end();return;}
  const path=new URL(req.url,"http://127.0.0.1").pathname.slice(1);
  res.setHeader("Cache-Control","no-store");
  if(req.method==="POST"){
    if(req.headers.origin!=="http://127.0.0.1:18685"||!/^witness\/(?:pcm-\d+\.raw|pic-\d+\.png|progress|receipt|fault)$/.test(path)){res.writeHead(403).end();return;}
    const arr=[];let n=0;
    for await(const buf of req){n+=buf.length;if(n>5000000){res.writeHead(413).end();return;}arr.push(buf);}
    const data=Buffer.concat(arr),name=path.slice(8);
    if(name==="progress"||name==="fault"){log({[name]:JSON.parse(data),fxBytes:effects?.sent});}
    else if(name==="receipt"){
      const record={...JSON.parse(data),effects,count,parts};
      writeFileSync(out+"/receipt.json",JSON.stringify(record,null,2)+"\n",{flag:"wx"});
      log({result:record.end,parts,effects,errors:record.errors});
      res.end("recorded");
      server.close();return;
    }else{
      writeFileSync(out+"/"+name,data,{flag:"wx"});
      if(name.startsWith("pic"))log({name,bytes:n,sha:sha(data)});else parts++;
    }
    res.end("ok");return;
  }
  if(!path){
    if(started){res.writeHead(409).end("one visit only");return;}
    space();started=true;
    res.setHeader("Content-Type",mime[".html"]);
    res.end(index.replace("<head>",'<head><script>window.clipIds='+JSON.stringify(ids)+'</script><script src="/watch.js"></script>'));
    return;
  }
  if(path==="watch.js"||path==="tap.js"){
    res.setHeader("Content-Type",mime[".js"]);res.end(readFileSync(tests+"/"+path));return;
  }
  const file=resolve(site,path);
  if(!file.startsWith(site+"/")||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404).end();return;}
  count++;
  const data=readFileSync(file);
  if(path.startsWith("packs/")||path.endsWith(".glb"))log({asset:path,bytes:data.length});
  res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream","Content-Length":data.length});
  if(path!==fx){res.end(data);return;}
  effects={path,total:data.length,sent:0,began:Date.now()};
  const step=()=>{
    const b=data.subarray(effects.sent,effects.sent+1024);
    effects.sent+=b.length;effects.last=Date.now();res.write(b);
    if(effects.sent>=data.length){clearInterval(timer);res.end();}
  };
  const timer=setInterval(step,1000);
  res.once("close",()=>{clearInterval(timer);effects.closed=Date.now();log({closed:effects});});
  step();
});
server.listen(18685,"127.0.0.1",()=>log({ready:true}));
