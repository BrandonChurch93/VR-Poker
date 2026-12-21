// Test-only, single-use loopback capability. No link or file leaves the sandbox.
import {createServer} from "node:http";
import {createHash,randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
const root="out/work/B16959-final/";
const digest=b=>createHash("sha256").update(b).digest("hex");
const receipt=readFileSync(root+"technical.json");
if(digest(receipt)!=="e5bfa0122f30965cdbfd0235de7dfb89cf740d9a62822269c2e6e937f26ba191")throw Error("receipt mismatch");
const {pcm,results}=JSON.parse(receipt);
const files=new Map([["",["text/html",'<pre>pending</pre><script type="module" src="./native.mjs"></script>']]]);
for(const name of ["math.mjs","native.mjs"])files.set(name,["text/javascript",readFileSync(new URL(name,import.meta.url))]);
["master.wav","proof.ogg","proof.mp3"].forEach((name,i)=>{
  const b=readFileSync(root+name);
  if(digest(b)!==[pcm,...results][i].sha256)throw Error("byte mismatch");
  files.set(name,["application/octet-stream",b]);
});
const prefix="/"+randomUUID()+"/";
const server=createServer((req,res)=>{
  const name=req.url.startsWith(prefix)?req.url.slice(prefix.length):null;
  const item=files.get(name);
  if(!item||req.method!=="GET"||req.headers.host!=="127.0.0.1:"+server.address().port){
    res.writeHead(404);res.end();return;
  }
  files.delete(name);
  res.writeHead(200,{"Content-Type":item[0],"Cache-Control":"no-store","Referrer-Policy":"no-referrer",
    "Content-Security-Policy":"default-src 'self'; frame-ancestors 'none'","Cross-Origin-Resource-Policy":"same-origin"});
  res.end(item[1]);
  if(!files.size)server.close();
});
server.listen(0,"127.0.0.1",()=>console.log("http://127.0.0.1:"+server.address().port+prefix));
setTimeout(()=>server.close(),90000).unref();
