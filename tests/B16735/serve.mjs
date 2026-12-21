// Local native A/B. No network beyond loopback. The A player is the exact
// original TypeScript source, not a feature flag in the B player.
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { build } from "esbuild";

const base="edca8df729a99e8aea8b23bd44518634c69ebfeb";
const original=execFileSync("git",["show",base+":src/sound/player.ts"],{encoding:"utf8"});
const sha=data=>createHash("sha256").update(data).digest("hex");
console.log("A",base,sha(original),"B",sha(readFileSync("src/sound/player.ts")));
const js=(await build({
  entryPoints:["tests/B16735/ab.js"],bundle:true,write:false,format:"esm",
  define:{"import.meta.env.BASE_URL":'"/"'},
  plugins:[{name:"original",setup(b){
    b.onResolve({filter:/^original-player$/},()=>({path:"A.ts",namespace:"base"}));
    b.onLoad({filter:/.*/,namespace:"base"},()=>({contents:original,resolveDir:resolve("src/sound"),loader:"ts"}));
  }}],
})).outputFiles[0].contents;
const files=new Map();
for(const path of ["manifest.json",...["opus","mp3"].flatMap(dir=>
  ["decode-test","sfx/pour.stream","sfx/ext.blast"].map(name=>dir+"/"+name+(dir==="opus"?".ogg":".mp3")))]) {
  const bytes=readFileSync("public/audio/"+path);
  files.set("/audio/"+path,bytes);
  console.log(path,bytes.length,sha(bytes));
}
const host="127.0.0.1:18735";
const server=createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Connection","close");
  if(req.headers.host!==host) return res.writeHead(403).end();
  if(req.url==="/") return res.writeHead(200,{"Content-Type":"text/html"}).end(
    '<button disabled>Run pour A/B</button><pre>Loading</pre><script type="module" src="/ab.js"></script>');
  if(req.url==="/ab.js") return res.writeHead(200,{"Content-Type":"text/javascript"}).end(js);
  if(files.has(req.url)) return res.writeHead(200).end(files.get(req.url));
  if(req.url==="/result" && req.method==="POST" && req.headers.origin==="http://"+host) {
    let body="";
    for await(const s of req) {
      body+=s;
      if(body.length>800000) return res.writeHead(413).end();
    }
    const report=JSON.parse(body);
    console.log(JSON.stringify(report,null,2));
    process.exitCode=report.pass===true?0:1;
    res.end("done",()=>{server.close();server.closeAllConnections();});
    return;
  }
  res.writeHead(404).end();
});
server.listen(18735,"127.0.0.1",()=>console.log("http://"+host+"/"));
