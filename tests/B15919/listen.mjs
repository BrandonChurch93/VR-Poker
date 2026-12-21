// One browser night, no footage or source-file recombination. No network server.
import { chromium } from "playwright";
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statfsSync, writeFileSync, existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { execFileSync } from "node:child_process";
const dir = "out/B15919";
const free = () => {
  const { bavail, bsize } = statfsSync(".");
  if (bavail * bsize < 5 * 2 ** 30) throw Error("space");
};
free();
if (existsSync(dir)) throw Error("one run only");
mkdirSync(dir, {recursive:true});
const copy = process.env.VRPOKER_REFERENCE_COPY;
if (!copy || !resolve(copy).includes("/out/")) throw Error("separate copy required");
const names = readFileSync(resolve(copy,"MANIFEST.sha256"),"utf8").trimEnd().split("\n");
if (names.length !== 15 || !names.every(n=>/^[a-f0-9]{64}  [^/]+$/.test(n))) throw Error("inventory");
execFileSync("sha256sum",["-c","MANIFEST.sha256"],{cwd:copy});
const sha = b => createHash("sha256").update(b).digest("hex");
const head = execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
free();
const pageCode = (await build({entryPoints:["tests/B15919/seat.mjs"],bundle:true,write:false,
  platform:"browser",format:"esm",target:"es2022",define:{"import.meta.env.BASE_URL":'"/"'},
  loader:{".ttf":"dataurl",".woff2":"dataurl"}})).outputFiles[0].contents;
free();
const browser = await chromium.launch({headless:true});
try {
  const page = await browser.newPage();
  page.on("console",m=>{if(m.text().startsWith("B15919")) console.log(m.text())});
  page.on("pageerror",e=>console.error(e.message));
  const origin = "http://127.0.0.1";
  await page.route("**/*", async route=>{
    const u=new URL(route.request().url());
    if (u.origin!==origin) return route.abort();
    if(u.pathname==="/") return route.fulfill({contentType:"text/html",body:'<button disabled>Sit down</button><script type="module" src="/seat.js"></script>'});
    if(u.pathname==="/seat.js") return route.fulfill({contentType:"application/javascript",body:Buffer.from(pageCode)});
    const path=resolve("public","."+decodeURIComponent(u.pathname));
    if(!path.startsWith(resolve("public")+sep) || !existsSync(path)) return route.fulfill({status:404,body:""});
    return route.fulfill({path});
  });
  await page.goto(origin,{waitUntil:"domcontentloaded",timeout:25000});
  await page.waitForFunction(()=>window.ready||window.problem,null,{timeout:42000});
  const error=await page.evaluate(()=>window.problem);
  if(error) throw Error(error);
  await page.click("button");
  await page.waitForFunction(()=>window.done||window.problem,null,{timeout:135000});
  const result=await page.evaluate(()=>window.done);
  if(!result) throw Error(await page.evaluate(()=>window.problem));
  const report={head,browser:browser.version(),...result,files:[]};
  const save=()=>writeFileSync(dir+"/receipt.json",JSON.stringify(report,null,2)+"\n");
  save();
  const pcm=[];
  for(let i=0;i<result.frames;i+=131072) pcm.push(Buffer.from(await page.evaluate(i=>window.read(i),i),"base64"));
  const raw=Buffer.concat(pcm), rate=result.rate;
  if(raw.length!==result.frames*8) throw Error("length");
  report.rawHash=sha(raw);
  const wav=(name,a,b)=>{
    const samples=raw.subarray(a*8,b*8);
    const h=Buffer.alloc(56);
    h.write("RIFF");h.writeUInt32LE(48+samples.length,4);h.write("WAVEfmt ",8);h.writeUInt32LE(16,16);
    h.writeUInt16LE(3,20);h.writeUInt16LE(2,22);h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*8,28);
    h.writeUInt16LE(8,32);h.writeUInt16LE(32,34);h.write("fact",36);h.writeUInt32LE(4,40);
    h.writeUInt32LE(b-a,44);h.write("data",48);h.writeUInt32LE(samples.length,52);
    const file=Buffer.concat([h,samples]);
    if(file.length>20*2**20) throw Error("size");
    writeFileSync(dir+"/"+name,file,{flag:"wx"});
    const peak=[0,0],sum=[0,0];
    for(let i=0;i<samples.length;i+=4){
      const v=samples.readFloatLE(i), c=(i/4)%2;
      if(!Number.isFinite(v)) throw Error("nonfinite");
      peak[c]=Math.max(peak[c],Math.abs(v));sum[c]+=v*v;
    }
    report.files.push({name,bytes:file.length,sha256:sha(file),first:a+result.firstFrame,exclusive:b+result.firstFrame,
      peakDb:peak.map(v=>20*Math.log10(v)),rmsDb:sum.map(v=>10*Math.log10(v/(b-a)))});
  };
  for(let i=0,n=1;i<result.frames;i+=rate*45) wav("full-"+n+++".wav",i,Math.min(i+rate*45,result.frames));
  let n=0;
  for(const s of result.starts) if(["tonic.open","tonic.splash","shop.under"].includes(s.id)){
    const k=s.frame-result.firstFrame;
    const a=Math.max(0,k-rate),b=Math.min(result.frames,k+rate*5);
    if(b>a) wav(++n+"-"+s.id+"."+(s.piece+1)+".wav",a,b);
  }
  save();
  console.log("B15919",report.status,report.frames,report.gaps,report.files.length,report.rawHash);
  if(report.status!=="complete"||report.gaps||report.stats.limiter!=="on") process.exitCode=1;
} finally {await browser.close()}
