import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { build } from "vite";
import { serveDirs } from "../../tools/lib/frozen.mjs";
import { launch } from "../../tools/lib/browser.mjs";

const out=resolve(process.argv[2]);
const sha=path=>createHash("sha256").update(readFileSync(path)).digest("hex");
await build({configFile:false,publicDir:false,logLevel:"error",build:{target:"es2022",
  outDir:out,emptyOutDir:false,minify:false,lib:{entry:resolve("tests/B16793/page.mjs"),
    name:"benchLead",formats:["iife"],fileName:()=>"page.js"}}});
writeFileSync(out+"/index.html",'<meta charset="utf-8"><link rel="icon" href="data:,"><script src="page.js"></script>',{flag:"wx"});
const site=await serveDirs([out,resolve("public")]);
const session=await launch({width:640,height:360,frameLimit:true});
const {page,browser}=session;
try {
  console.log("native",browser.version(),"seed 1","manifest sha256",sha("public/audio/manifest.json"));
  const downloads=[];
  page.on("response",r=>{
    const file=new URL(r.url()).pathname;
    if(/^\/audio\/[^/]+\/voice\/A10\.(20|22a?)\./.test(file)){
      const d={file,status:r.status(),bytes:r.headers()["content-length"],sha256:sha("public"+file)};
      downloads.push(d);
      console.log("download",JSON.stringify(d));
    }
  });
  page.on("console",m=>{if(m.text().startsWith("B16793")) console.log(m.text());});
  page.on("pageerror",e=>console.log("pageerror",e.message));
  await page.goto(site.address);
  const cdp=await page.context().newCDPSession(page),scripts=[];
  cdp.on("Debugger.scriptParsed",s=>{if(s.url.endsWith("/page.js"))scripts.push(s);});
  await cdp.send("Debugger.enable");
  const scriptId=scripts[0].scriptId;
  const {scriptSource}=await cdp.send("Debugger.getScriptSource",{scriptId});
  const lines=scriptSource.split("\n");
  const watch=async(tag,select,test,body)=>{
    const lineNumber=lines.findIndex(select);
    if(lineNumber<0){console.log("missing logpoint",tag);return;}
    const condition='(()=>{try{if('+test+'){'+body+';}}catch(error){console.log("B16793 observer-error '+tag+' "+String(error));}return false;})()';
    const {actualLocation}=await cdp.send("Debugger.setBreakpoint",{location:{scriptId,lineNumber,columnNumber:0},condition});
    console.log("logpoint",tag,actualLocation.lineNumber,lines[actualLocation.lineNumber].trim().slice(0,140));
  };
  const targets='["A10.20","A10.22","A10.22a"]';
  await watch("arm",s=>s.includes("source.start(startAt, offset)"),targets+".includes(row.id)",
    "globalThis.armLead(row,source,panner,startAt,offset,lateTicks,fromFirstSample)");
  await watch("decode",s=>s.includes("const running = decoding.get(key)"),targets+".includes(id)",
    'globalThis.inspectLead("decode",{id,makeRoom,borrowedAttempt:!!prospect,joining:decoding.has(key),decodedLineBytes,lineBudget})');
  await watch("admit",s=>s.includes("triedReplies.add(e.id)"),"true",
    'globalThis.inspectLead("admit",{id:e.id,decodedLineBytes,expected,lineBudget})');
  await watch("budget",s=>s.includes("if (!checked() || decodedLineBytes"),"true",
    'globalThis.inspectLead("budget",{id:e.id,decodedLineBytes,expected,lineBudget,estimate:Math.ceil(piece.seconds*rate)})');
  await watch("buffer",s=>s.includes("const found = buffers.get(key)"),targets+".includes(id)",
    'globalThis.inspectLead("buffer",{id,hit:buffers.has(key),decodedLineBytes})');
  await watch("demand",(s,i,a)=>i>=3 && a[i-3].includes("demand(id, piece = 0)"),targets+".includes(id)",
    'globalThis.inspectLead("demand",{id,decodedLineBytes})');
  const result=await page.evaluate(()=>globalThis.runLead());
  console.log("summary",JSON.stringify({rows:result.checked.length,errors:result.errors.length,
    starts:result.starts.length,taps:result.observations.length,downloads:downloads.length,missing:site.missing.slice(0,10)}));
  if(result.errors.length) process.exitCode=1;
} finally {
  await session.close();
  await site.close();
}
