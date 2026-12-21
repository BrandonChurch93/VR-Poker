// From the repository root. Serve only this in-memory fixture and seven
// named files; no page assets, background downloads or recordings.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { build } from "esbuild";

const control = process.argv[2] === "fixed";
const js = (await build({
  entryPoints: [control ? "tests/B16728/fixed.js" : "tests/B16728/live.js"], write: false, bundle: true,
  platform: "browser", format: "esm", define: {"import.meta.env.BASE_URL": '"/"'},
})).outputFiles[0].contents;
const files = new Map();
for (const path of ["manifest.json", ...["opus","mp3"].flatMap(dir =>
  ["decode-test","sfx/pour.stream","sfx/ext.blast"].map(n => dir+"/"+n+(dir==="opus"?".ogg":".mp3")))]) {
  const data = readFileSync("public/audio/"+path);
  files.set("/audio/"+path,data);
  console.log(path,data.length,createHash("sha256").update(data).digest("hex"));
}
const port = control ? 18729 : 18728;
const server = createServer(async(req,res)=>{
  res.setHeader("Cache-Control","no-store");
  if (req.headers.host !== "127.0.0.1:"+port) return res.writeHead(403).end();
  if (req.url==="/") return res.writeHead(200,{"Content-Type":"text/html"}).end(
    '<button disabled>Run native '+(control?"fixed controls":"handoffs")+'</button><pre>Loading</pre><script type="module" src="/live.js"></script>');
  if (req.url==="/live.js") return res.writeHead(200,{"Content-Type":"text/javascript"}).end(js);
  if (files.has(req.url)) {
    console.log("GET",req.url);
    return res.writeHead(200).end(files.get(req.url));
  }
  if (req.url==="/result" && req.method==="POST" && req.headers.origin==="http://127.0.0.1:"+port) {
    let body="";
    for await(const s of req) {
      body+=s;
      if(body.length>100000) return res.writeHead(413).end();
    }
    const report=JSON.parse(body);
    console.log(JSON.stringify(report,null,2));
    process.exitCode=report.pass===true ? 0 : 1;
    res.writeHead(200).end();
    server.close();
    return;
  }
  res.writeHead(404).end();
});
server.listen(port,"127.0.0.1",()=>console.log("http://127.0.0.1:"+port+"/"));
