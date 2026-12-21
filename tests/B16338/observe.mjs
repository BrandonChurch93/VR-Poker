import {build} from "vite";
import {readFileSync,writeFileSync,mkdirSync,statfsSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {serveDirs} from "../../tools/lib/frozen.mjs";
import {launch} from "../../tools/lib/browser.mjs";
const gate=label=>{
  const {bavail,bsize}=statfsSync(".");
  console.log(label,new Date().toISOString(),bavail*bsize);
  if(bavail*bsize<=5368709120)throw Error("disk");
};
const sha=b=>createHash("sha256").update(b).digest("hex");
const [, ,work,out]=process.argv;
const save=(file,data)=>writeFileSync(resolve(out,file),Buffer.isBuffer(data)?data:JSON.stringify(data,null,2)+"\n",{flag:"wx"});
function stereo(pcm){
  if(pcm.length!==8*48000*8)throw Error("length");
  const h=Buffer.alloc(58);
  h.write("RIFF");h.writeUInt32LE(50+pcm.length,4);h.write("WAVEfmt ",8);
  h.writeUInt32LE(18,16);h.writeUInt16LE(3,20);h.writeUInt16LE(2,22);
  h.writeUInt32LE(48000,24);h.writeUInt32LE(384000,28);h.writeUInt16LE(8,32);h.writeUInt16LE(32,34);
  h.write("fact",38);h.writeUInt32LE(4,42);h.writeUInt32LE(pcm.length/8,46);
  h.write("data",50);h.writeUInt32LE(pcm.length,54);
  const wav=Buffer.concat([h,pcm]),file=resolve(work,"B16338-Donnie-rail.wav");
  writeFileSync(file,wav,{flag:"wx",mode:0o600});
  if(!readFileSync(file).subarray(58).equals(pcm))throw Error("payload");
  let peak=0,l=0,r=0,d=0;
  for(let i=0;i<pcm.length;i+=8){
    const a=pcm.readFloatLE(i),b=pcm.readFloatLE(i+4);
    peak=Math.max(peak,Math.abs(a),Math.abs(b));l+=a*a;r+=b*b;d+=(a-b)**2;
  }
  const db=x=>10*Math.log10(x/(pcm.length/8));
  return {wavSha256:sha(wav),pcmSha256:sha(pcm),samples:pcm.length/8,peakDbFS:20*Math.log10(peak),
    leftDbFS:db(l),rightDbFS:db(r),differenceDbFS:db(d)};
}
gate("build");
mkdirSync(work,{recursive:true});mkdirSync(out);
const dir=resolve(work,"bundle");
await build({base:"/",publicDir:false,build:{outDir:dir,emptyOutDir:false,rollupOptions:{input:resolve("tests/B16338/index.html")}}});
const server=await serveDirs([dir,resolve("public")]);
let b;
try{
  gate("launch");b=await launch({width:1280,height:720});
  const {page,browser}=b;
  page.on("pageerror",e=>console.error(e.message));
  page.on("console",m=>{if(["error","log"].includes(m.type()))console.log(m.text().slice(0,400))});
  await page.route("**/*",route=>route.request().url().startsWith(server.address)?route.continue():route.abort());
  await page.goto(server.address+"tests/B16338/index.html");
  await page.waitForFunction(()=>Boolean(window.listen));
  gate("stereo");
  const {pcm,...data}=await page.evaluate(()=>window.listen());
  const levels=stereo(Buffer.from(pcm,"base64"));
  console.log(JSON.stringify({levels,ticks:[data.lo,data.hi],taps:data.taps.map(t=>t.row),pans:data.pans,stats:data.stats}));
  for(const item of data.files)item.sha256=sha(readFileSync(resolve("public",item.url.replace(/^\//,""))));
  save("audio.json",{browser:browser.version(),levels,...data});
  gate("stage");await page.evaluate(()=>window.stage());
  const frames=[];
  for(const f of data.picks){
    gate("eyes "+f);
    const {png,...frame}=await page.evaluate(n=>window.still(n),f);
    const image=Buffer.from(png.split(",")[1],"base64");
    save("eyes-f"+f+".png",image);
    frames.push({...frame,sha256:sha(image)});
    console.log("eyes",f,sha(image));
  }
  save("eyes.json",{frames,missing:server.missing,errors:b.consoleLines.filter(x=>/error/i.test(x))});
}finally{
  await b?.close();
  await server.close();
}
gate("done");
