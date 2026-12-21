// Offline snapshot draw only. Run from the project root after the one instrumented hand.
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

// Do not run the app's reference setup. The stage uses facts for reports only;
// the sparse checkout has no parts register, not a claim of zero flagged rows.
const hash=f=>createHash("sha256").update(readFileSync(f)).digest("hex");
const facts={configSha256:hash("config/showcase.json"),lookSha256:hash("config/look.json"),
  commit:execFileSync("git",["-c","gc.auto=0","-c","maintenance.auto=false","rev-parse","--short","HEAD"],{encoding:"utf8"}).trim(),
  sdk:JSON.parse(readFileSync("node_modules/@iwsdk/core/package.json","utf8")).version,register:null,files:[]};
const id="virtual:vr-poker-facts";
const server=await createServer({configFile:false,appType:"custom",server:{host:"127.0.0.1",hmr:false},
  plugins:[{name:"seat-metadata",resolveId:s=>s===id?"\0"+id:null,
    load:s=>s==="\0"+id?"export default "+JSON.stringify(facts):null}],
  optimizeDeps:{noDiscovery:true,include:["three"]}});
server.middlewares.use("/seat",(_req,res)=>{
  res.setHeader("Content-Type","text/html");
  res.end("<!doctype html><canvas></canvas>");
});
await server.listen();
let browser;
try{
  browser=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  // Active reply in clip-reply. Keep the sparse checkout sparse; the game's
  // own exported performance is read into memory and checked by Git blob ID.
  const sha="9fe58de15513d217da014511ce2beb2b2cb8911d";
  const blob=JSON.parse(execFileSync("gh",["api","repos/BrandonChurch93/VR-Poker/git/blobs/"+sha],
    {encoding:"utf8",maxBuffer:16*1024*1024}));
  const body=Buffer.from(blob.content,"base64");
  assert.equal(createHash("sha1").update("blob "+body.length+"\0").update(body).digest("hex"),sha);
  await page.route("**/faces/G5.13.json*",route=>{
    console.log("Sal reply",sha);
    return route.fulfill({status:200,contentType:"application/json",body});
  });
  await page.route("**/audio/**",route=>route.fulfill({status:404,body:""}));
  page.on("pageerror",e=>console.error(e.message));
  const missing={};
  page.on("response",r=>{
    if(r.status()<400)return;
    const path=new URL(r.url()).pathname;
    const key=path.startsWith("/faces/")?"faces":path.startsWith("/audio/")?"audio":path;
    missing[key]=(missing[key]??0)+1;
  });
  await page.goto(server.resolvedUrls.local[0]+"seat");
  for(const name of process.argv.slice(2)){
    assert(/^(plain|clip)-[a-z-]+$/.test(name));
    const data=readFileSync("out/B16834/"+name+".json","utf8");
    const {png,drawn,assets,tick}=await page.evaluate(async text=>{
      const {createStage}=await import("/src/capture/api.ts");
      const take=JSON.parse(text);
      const stage=window.seat??=createStage({canvas:document.querySelector("canvas"),mode:"capture",
        tier:"rough",seed:take.seed,preset:take.preset,width:1280,height:720,view:"eyes",
        captions:take.captions,diagnostic:"",seedNamed:true,presetNamed:true});
      const loaded=await stage.loadTake(take);
      const png=stage.still("eyes",loaded.frames-1);
      return {png,drawn:stage.drawn(),assets:stage.info().assets,tick:take.startTick+take.ticks};
    },data);
    console.log({name,tick,assets,drawn,missing});
    assert(drawn && drawn.built.length>=3 && !drawn.fellBack.length);
    const file="tests/B16834/"+name+".png";
    const bytes=Buffer.from(png.split(",")[1],"base64");
    writeFileSync(file,bytes,{flag:"wx"});
    console.log(createHash("sha256").update(bytes).digest("hex"),file);
  }
}finally{
  await browser?.close();
  await server.close();
}
