// One attempt, no retry. Run from a clean repo root with pinned tools and local Git objects.
import {build} from "esbuild";
import {launch} from "../../tools/lib/browser.mjs";
import {execFileSync} from "node:child_process";
import {statfsSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const base="d8a0d5513b025d26397e7275f453e69c736a6820";
const utc=()=>new Date().toISOString(), start=Date.now();
const git=(...args)=>execFileSync("git",args,{maxBuffer:32*1024*1024,env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
const line=(...args)=>git(...args).toString().trim();
const free=()=>{
  const fs=statfsSync("."), bytes=fs.bavail*fs.bsize;
  assert(bytes>=5*2**30);
  return bytes;
};
assert.equal(line("status","--porcelain"),"");
assert.equal(line("merge-base",base,"HEAD"),base);
assert.equal(line("diff","--name-only",base,"HEAD","--",".",":!tests/B15915"),"");
const log={base,observer:line("rev-parse","HEAD"),free:free(),utc:utc(),files:[],results:[]};
console.log(log);
const files=new Map();
function hold(path) {
  const data=git("show",base+":public/audio/"+path);
  files.set("/audio/"+path,data);
  log.files.push({path,bytes:data.length,sha256:createHash("sha256").update(data).digest("hex")});
  return data;
}
const manifest=JSON.parse(hold("manifest.json"));
const ids=["camera.shot","camera.print","camera.charge","tape.buttons",
  "ball.wall","ball.table","ball.floor","shop.under","shop.slide","C14.07"];
for(const set of Object.values(manifest.sets)) {
  for(const file of [set.probe,...ids.flatMap(id=>manifest.items[id].pieces.map(p=>p.file))])
    hold(set.dir+"/"+file+"."+set.ext);
}
const {outputFiles}=await build({entryPoints:["tests/B15915/observe.mjs"],bundle:true,write:false,
  platform:"browser",format:"esm",target:"es2022",define:{"import.meta.env.BASE_URL":'"/"'},
  plugins:[{name:"omit-uninvoked-lazy-graphics",setup(b){
    b.onResolve({filter:/.*/},a=>a.kind==="dynamic-import"?{path:a.path,external:true}:undefined);
  }}]});
const origin="https://localhost";
const job=await launch({extraArgs:["--host-resolver-rules=MAP * ~NOTFOUND","--disable-background-networking",
  "--disable-component-update","--disable-sync","--disable-gpu"]});
const brief=e=>String(e).split("\n")[0].replace(/https?:\S+|\/\S+/g,"[omitted]");
try {
  const page=job.page;
  log.browser=job.browser.version();
  await page.route("**/*",route=>{
    const u=new URL(route.request().url());
    if(u.origin!==origin) return route.abort();
    if(u.pathname==="/") return route.fulfill({contentType:"text/html",body:"<!doctype html><title>Measurement</title>"});
    if(u.pathname==="/entry.js") return route.fulfill({contentType:"text/javascript",body:Buffer.from(outputFiles[0].contents)});
    const body=files.get(u.pathname);
    return body?route.fulfill({body}):route.abort();
  });
  await page.goto(origin+"/");
  log.plan=await page.evaluate(async()=>{
    const m=await import("/entry.js");
    window.render=m.render;
    return m.prepare();
  });
  console.log(log.plan.windows.map(w=>[w.name,w.rows.length]),log.plan.gaps.map(g=>g.name??g.error));
  assert(log.plan.ticks>0);
  for(const choice of ["first","second"]) for(const mode of ["legacy","K"]) {
    const stamp={utc:utc(),free:free(),choice,mode};
    console.log(stamp);
    const t=Date.now();
    const r=await page.evaluate(args=>window.render(...args),[choice,mode]);
    log.results.push({...stamp,ms:Date.now()-t,...r});
    console.log(Date.now()-t,r.stats,r.faults);
  }
  log.pageErrors=job.consoleLines.filter(x=>x.startsWith("pageerror:")).map(brief);
} catch(e) {
  log.error=brief(e);
  console.log(log.error);
} finally {
  await job.close();
  log.ms=Date.now()-start;
  log.end=utc();
  console.log(log.ms,log.end);
  writeFileSync("tests/B15915/numbers.json",JSON.stringify(log,null,2)+"\n",{flag:"wx"});
}
if(log.error || log.plan.gaps.length || log.pageErrors.length || log.results.some(r=>r.faults.length)) process.exitCode=1;
