// Disposable one-use loopback probe; nothing in public/ or any site.
import {build} from "esbuild";
import {createServer} from "node:http";
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import {schedules} from "./events.mjs";
import {dir,inputs,digest} from "./input.mjs";
import {pin} from "./verify.mjs";
import assert from "node:assert/strict";
const js=await build({entryPoints:["tests/B16990/native.mjs"],format:"esm",bundle:true,write:false});
const receipt=readFileSync(dir+"/encoded.json");
assert.equal(digest(receipt),pin);
const files=new Map([["",["text/html",'<pre>pending</pre><script type="module" src="./probe"></script>']],
  ["probe",["text/javascript",js.outputFiles[0].contents]],
  ["plan",["application/json",JSON.stringify({runs:schedules(inputs()),
    gains:[0.651573036605017,0.6196548659376586,0.6237348354824193]})]]]);
for(const r of JSON.parse(receipt).records){
  const data=readFileSync(dir+"/"+r.name);
  assert.equal(digest(data),r.sha256);
  files.set(r.name,["application/octet-stream",data]);
}
const prefix="/"+randomUUID()+"/";
const server=createServer((req,res)=>{
  const name=req.url.startsWith(prefix)?req.url.slice(prefix.length):null;
  const item=files.get(name);
  if(!item||req.method!=="GET"||req.headers.host!=="127.0.0.1:"+server.address().port){
    res.writeHead(404);res.end();return;
  }
  files.delete(name);
  res.writeHead(200,{"Content-Type":item[0],"Connection":"close","Cache-Control":"no-store",
    "Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'self'; frame-ancestors 'none'",
    "Cross-Origin-Resource-Policy":"same-origin"});
  res.end(item[1]);
  if(!files.size)server.close();
});
server.listen(0,"127.0.0.1",()=>console.log("http://127.0.0.1:"+server.address().port+prefix));
setTimeout(()=>{server.close();server.closeAllConnections();},60000).unref();
