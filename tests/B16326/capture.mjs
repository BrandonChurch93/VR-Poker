import {build} from "vite";
import {readFileSync,writeFileSync,mkdirSync,statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
const gate=label=>{
  const {bavail,bsize}=statfsSync(".");
  if(label)console.log(label,new Date().toISOString(),bavail*bsize);
  if(bavail*bsize<=5368709120)throw Error("disk");
};
const hash=b=>createHash("sha256").update(b).digest("hex");
const [, ,path,work,out]=process.argv;
gate("take");
const raw=readFileSync(path),sha=hash(raw);
if(sha!=="e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80")throw Error(sha);
const r=JSON.parse(raw);
if(r.startTick!==2078||!r.captions||r.clock.captureFps!==30||r.clock.tickHz!==60)throw Error("clock");
// Preserve the entire needed recorded prefix, including extra future states.
for(const k in r.slices) r.slices[k]=r.slices[k].filter(([t])=>t<=800);
mkdirSync(work,{recursive:true});
mkdirSync(out);
const dir=resolve(work,"bundle");
gate("build");
await build({base:"/",publicDir:false,build:{outDir:dir,emptyOutDir:false,rollupOptions:{input:resolve("tests/B16326/index.html")}}});
const server=await serveDirs([dir,resolve("public")]);
let b;
try{
  gate("launch");
  b=await launch({width:1280,height:720});
  const {page,browser}=b;
  page.on("pageerror",e=>console.error(e.message));
  page.on("console",m=>{if(m.type()==="error")console.error(m.text().slice(0,400))});
  await page.route("**/*",route=>route.request().url().startsWith(server.address)?route.continue():route.abort());
  await page.goto(server.address+"tests/B16326/index.html");
  await page.waitForFunction(()=>Boolean(window.openR));
  gate("load");
  const stage=await page.evaluate(t=>window.openR(t),r);
  console.log(browser.version(),JSON.stringify(stage));
  const frames=[];
  for(let f=150;f<369;f++){
    gate(f%10===0||f===151?f:null);
    const {png,...data}=await page.evaluate(i=>window.frameR(i),f);
    const bytes=Buffer.from(png.split(",")[1],"base64");
    writeFileSync(resolve(work,f+".png"),bytes,{flag:"wx"});
    frames.push({...data,sha256:hash(bytes)});
    if(f===150||f===368||frames.at(-2)?.plates!==data.plates)console.log(f,data.tick,data.plates,data.lines);
  }
  writeFileSync(resolve(out,"capture.json"),JSON.stringify({sha,browser:browser.version(),stage,
    missing:server.missing,errors:b.consoleLines.filter(x=>/error/i.test(x)),frames},null,2)+"\n",{flag:"wx"});
}finally{
  await b?.close();
  await server.close();
}
gate("complete");
