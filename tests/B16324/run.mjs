import {build} from "vite";
import {readFileSync, mkdirSync, writeFileSync, statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
const gate = label => {
  const {bavail,bsize}=statfsSync(".");
  console.log(label,new Date().toISOString(),bavail*bsize);
  if (bavail*bsize<=5*1024**3) throw Error("disk gate");
};
const [, ,path,out]=process.argv;
gate("R");
const raw=readFileSync(path);
const sha=createHash("sha256").update(raw).digest("hex");
if(sha!=="e941aa3db14593a135a22e379e7d273d4bbd10a6149a41477026cff3a48c8e80") throw Error(sha);
const r=JSON.parse(raw);
console.log(sha,r.startTick,r.ticks,r.captions,r.clock);
// Restrict transport, not any poses, voices, caption rows or ticks.
for (const key in r.slices) r.slices[key]=r.slices[key].filter(([t])=>t<=717);
const dir=resolve("out/work/observer-"+process.pid);
mkdirSync(out);
const save=(name,data)=>writeFileSync(resolve(out,name),Buffer.isBuffer(data)?data:JSON.stringify(data,null,2)+"\n",{flag:"wx"});
gate("build");
await build({base:"/",publicDir:false,build:{outDir:dir,emptyOutDir:false,rollupOptions:{input:resolve("tests/B16324/index.html")}}});
const server=await serveDirs([dir,resolve("public")]);
let b;
try {
  gate("launch");
  b=await launch({width:1280,height:720});
  const {page,browser}=b;
  console.log(browser.version());
  page.on("pageerror",e=>console.error(e.message));
  page.on("console",m=>{if(m.type()==="error"||m.type()==="log") console.log(m.text().slice(0,500))});
  await page.route("**/*",route=>route.request().url().startsWith(server.address)?route.continue():route.abort());
  await page.goto(server.address+"tests/B16324/index.html");
  await page.waitForFunction(()=>Boolean(window.observe));
  gate("sync");
  const result=await page.evaluate(take=>window.observe(take),r);
  const {ticks,...summary}=result;
  save("ticks.json",ticks);
  save("audio.json",{sha,browser:browser.version(),...summary});
  console.log(JSON.stringify(summary));
  gate("stage");
  await page.evaluate(()=>window.prepare());
  const pictures=[];
  for(const [man,tick] of [["vince",2484],["donnie",2640],["sal",2774]]) {
    gate(man);
    const {png,...info}=await page.evaluate(x=>window.picture(...x),[man,tick]);
    save(man+"-"+tick+".png",Buffer.from(png.split(",")[1],"base64"));
    pictures.push(info);
    console.log(JSON.stringify(info).slice(0,700));
  }
  save("stage.json",{pictures,missing:server.missing,errors:b.consoleLines.filter(l=>/error/i.test(JSON.stringify(l)))});
} finally {
  await b?.close();
  await server.close();
}
gate("done");
