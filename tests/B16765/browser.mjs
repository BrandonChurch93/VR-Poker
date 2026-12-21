import { build } from "vite";
import { resolve } from "node:path";
import { readFileSync,writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { launch } from "../../tools/lib/browser.mjs";
import { serveDirs } from "../../tools/lib/frozen.mjs";

const dir=resolve("out/B16765"),dest="tests/B16765/",sha=b=>createHash("sha256").update(b).digest("hex");
const bundle=(entry,name)=>build({configFile:false,logLevel:"error",publicDir:false,
  build:{target:"es2022",outDir:dir,emptyOutDir:false,minify:false,
    lib:{entry:resolve(entry),formats:["iife"],name,fileName:()=>name+".js"}}});
function wav([left,right]){
  const b=Buffer.alloc(56+2*left.length);
  b.write("RIFF"); b.writeUInt32LE(b.length-8,4); b.write("WAVEfmt ",8);
  b.writeUInt32LE(16,16); b.writeUInt16LE(3,20); b.writeUInt16LE(2,22);
  b.writeUInt32LE(48000,24); b.writeUInt32LE(384000,28);
  b.writeUInt16LE(8,32); b.writeUInt16LE(32,34);
  b.write("fact",36); b.writeUInt32LE(4,40); b.writeUInt32LE(left.length/4,44);
  b.write("data",48); b.writeUInt32LE(2*left.length,52);
  for(let i=0;i<left.length;i+=4){
    left.copy(b,56+2*i,i,i+4); right.copy(b,60+2*i,i,i+4);
  }
  return b;
}
function metrics(b){
  const x=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  return {sha:sha(b),first:x.findIndex(v=>v!==0),first60:x.findIndex(v=>Math.abs(v)>=.001),
    first45:x.findIndex(v=>Math.abs(v)>=10**(-45/20)),nonfinite:x.filter(v=>!Number.isFinite(v)).length};
}
await bundle("src/sound/testing/offline.ts","offline");
writeFileSync(dir+"/index.html",'<meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
const served=await serveDirs([dir,resolve("public")]);
const opened=await launch({width:1152,height:864});
const {page,browser}=opened;
try{
  console.log("Chromium",browser.version());
  page.on("response",r=>{
    const path=new URL(r.url()).pathname;
    if(path.startsWith("/audio/")&&r.ok()) console.log("audio",path,sha(readFileSync("public"+decodeURIComponent(path))));
  });
  await page.goto(served.address);
  console.log("HRTF proof ms",await page.evaluate(()=>soundOffline.loadPlaces(4000)));
  for(const label of ["prior","free"]){
    const take=readFileSync(dir+"/"+label+".json");
    const res=await page.evaluate(label=>soundOffline.renderTake(label+".json",new URL("audio/manifest.json",location.href).href,
      {tap:true,guard:true,rate:48000,room:true,tailSeconds:1}),label);
    console.log("render",label,sha(take),JSON.stringify(res));
    for(const which of ["guarded","pre"]){
      if(which==="pre")await page.evaluate(()=>soundOffline.swapTap());
      const pair=(await page.evaluate(n=>[0,1].map(ch=>soundOffline.chunk(ch,0,n)),res.frames)).map(s=>Buffer.from(s,"base64"));
      console.log(label,which,JSON.stringify(pair.map(metrics)));
      if(which==="guarded"){
        const file=wav(pair);
        writeFileSync(dest+label+".wav",file);
        console.log(label,"wav",sha(file));
      }
    }
  }
  console.log("audio complete",new Date().toISOString());
  await bundle(dest+"scene.mjs","picture");
  await page.addScriptTag({url:served.address+"picture.js"});
  await page.evaluate(()=>openScene());
  for(const name of ["prior3224","free3224","prior3236","free3236"]){
    const {png,...info}=await page.evaluate(n=>drawOne(n),name);
    const body=Buffer.from(png.split(",")[1],"base64");
    writeFileSync(dest+name+".png",body);
    console.log("picture",sha(body),JSON.stringify(info));
  }
}finally{
  console.log("console",JSON.stringify(opened.consoleLines),"missing",JSON.stringify(served.missing));
  await opened.close(); await served.close();
}
