// Offline snapshot draw only. Run from the project root after the one instrumented hand.
import { createServer } from "vite";
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const server=await createServer({configFile:false,appType:"custom",server:{host:"127.0.0.1",hmr:false},
  optimizeDeps:{entries:[],include:["three"]}});
server.middlewares.use("/seat",(_req,res)=>{
  res.setHeader("Content-Type","text/html");
  res.end("<!doctype html><canvas></canvas>");
});
await server.listen();
let browser;
try{
  browser=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  const page=await browser.newPage({viewport:{width:960,height:540}});
  page.on("pageerror",e=>console.error(e.message));
  page.on("response",r=>{if(r.status()>=400)console.log("http",r.status(),new URL(r.url()).pathname)});
  await page.goto(server.resolvedUrls.local[0]+"seat");
  for(const name of process.argv.slice(2)){
    assert(/^(placed|return|travel|rest|grip)$/.test(name));
    const data=readFileSync("out/B16816/"+name+".json","utf8");
    const {png,drawn,assets,tick}=await page.evaluate(async text=>{
      const {createStage}=await import("/src/capture/api.ts");
      const take=JSON.parse(text);
      const stage=window.seat??=createStage({canvas:document.querySelector("canvas"),mode:"capture",
        tier:"rough",seed:take.seed,preset:take.preset,width:960,height:540,view:"eyes",
        captions:take.captions,diagnostic:"",seedNamed:true,presetNamed:true});
      const loaded=await stage.loadTake(take);
      const png=stage.still("eyes",loaded.frames-1);
      return {png,drawn:stage.drawn(),assets:stage.info().assets,tick:take.startTick+take.ticks};
    },data);
    console.log({name,tick,assets,drawn});
    assert(drawn && drawn.built.length>=3 && !drawn.fellBack.length);
    const file="tests/B16816/"+name+".png";
    const bytes=Buffer.from(png.split(",")[1],"base64");
    writeFileSync(file,bytes,{flag:"wx"});
    console.log(createHash("sha256").update(bytes).digest("hex"),file);
  }
}finally{
  await browser?.close();
  await server.close();
}
