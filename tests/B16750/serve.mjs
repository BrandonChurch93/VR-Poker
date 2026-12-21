// Loopback only; files in the checked-out tree.
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { build } from "esbuild";

const sha=data=>createHash("sha256").update(data).digest("hex");
console.log(execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),"player",sha(readFileSync("src/sound/player.ts")));
const js=(await build({
  entryPoints:["tests/B16750/ab.js"],bundle:true,write:false,format:"esm",
  define:{"import.meta.env.BASE_URL":'"/"'},
  loader:{".ttf":"dataurl"},
})).outputFiles[0].contents;
const files=new Map();
for(const path of ["manifest.json",...["opus","mp3"].flatMap(dir=>
  ["decode-test","sfx/spray.stream"].map(name=>dir+"/"+name+(dir==="opus"?".ogg":".mp3")))]) {
  const bytes=readFileSync("public/audio/"+path);
  files.set("/audio/"+path,bytes);
  console.log(path,bytes.length,sha(bytes));
}
const host="127.0.0.1:18750";
const server=createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Connection","close");
  if(req.headers.host!==host) return res.writeHead(403).end();
  if(req.url==="/") return res.writeHead(200,{"Content-Type":"text/html"}).end(
    '<button disabled>Run spray</button><pre>Loading</pre><script type="module" src="/ab.js"></script>');
  if(req.url==="/ab.js") return res.writeHead(200,{"Content-Type":"text/javascript"}).end(js);
  if(files.has(req.url)) return res.writeHead(200).end(files.get(req.url));
  if(req.url==="/result" && req.method==="POST" && req.headers.origin==="http://"+host) {
    let body="";
    for await(const s of req) {
      body+=s;
      if(body.length>2000000) return res.writeHead(413).end();
    }
    const report=JSON.parse(body);
    console.log(JSON.stringify(report,null,2));
    process.exitCode=report.pass===true?0:1;
    res.end("done",()=>{server.close();server.closeAllConnections();});
    return;
  }
  res.writeHead(404).end();
});
server.listen(18750,"127.0.0.1",()=>console.log("http://"+host+"/"));
