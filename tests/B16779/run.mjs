import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {createHash} from "node:crypto";
import {build} from "vite";
import {serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
const dir=resolve(process.argv[2]),sha=b=>createHash("sha256").update(b).digest("hex");
await build({configFile:false,publicDir:false,logLevel:"error",build:{target:"es2022",outDir:dir,
  emptyOutDir:false,minify:false,lib:{entry:resolve("tests/B16779/page.mjs"),name:"siren",formats:["iife"],fileName:()=>"page.js"}}});
writeFileSync(dir+"/index.html",'<meta charset="utf-8"><link rel="icon" href="data:,"><script src="page.js"></script>');
const served=await serveDirs([dir,resolve(dir,"../public")]);
const session=await launch({width:320,height:180});
const {page,browser}=session;
async function pcm(key,size){
  const pieces=[];
  for(let off=0;off<size;off+=8192)pieces.push(Buffer.from(await page.evaluate(([key,off])=>readPCM(key,off,8192),[key,off]),"base64"));
  const b=Buffer.concat(pieces);
  console.log(key,b.length,sha(b));
  return b;
}
function stereo(l,r){
  const b=Buffer.alloc(56+l.length*2);
  b.write("RIFF");b.writeUInt32LE(b.length-8,4);b.write("WAVEfmt ",8);
  b.writeUInt32LE(16,16);b.writeUInt16LE(3,20);b.writeUInt16LE(2,22);
  b.writeUInt32LE(48000,24);b.writeUInt32LE(384000,28);b.writeUInt16LE(8,32);b.writeUInt16LE(32,34);
  b.write("fact",36);b.writeUInt32LE(4,40);b.writeUInt32LE(l.length/4,44);
  b.write("data",48);b.writeUInt32LE(l.length*2,52);
  for(let i=0;i<l.length;i+=4){l.copy(b,56+2*i,i,i+4);r.copy(b,60+2*i,i,i+4);}
  return b;
}
try{
  console.log("Chromium",browser.version());
  page.on("response",r=>{
    const path=new URL(r.url()).pathname;
    if(path.startsWith("/audio/")&&r.ok())console.log(path,sha(readFileSync(resolve(dir,"../public")+path)));
  });
  await page.goto(served.address);
  await page.evaluate(()=>sirenReady());
  for(const codec of ["opus","mp3"])for(const how of ["immediate","late"]){
    const label=codec+"-"+how;
    const info=await page.evaluate(x=>arm(x),{codec,late:how==="late"});
    console.log(label,JSON.stringify(info));
    writeFileSync(dir+"/"+label+".json",JSON.stringify(info));
    const file=stereo(await pcm("out0",info.frames),await pcm("out1",info.frames));
    writeFileSync(dir+"/"+label+".wav",file);
    console.log(label,"wav",file.length,sha(file));
    for(const d of info.decodes)writeFileSync(dir+"/"+label+d.id+".f32",await pcm(d.id,d.frames));
  }
}finally{
  console.log("console",JSON.stringify(session.consoleLines),"missing",JSON.stringify(served.missing));
  await session.close();await served.close();
}
