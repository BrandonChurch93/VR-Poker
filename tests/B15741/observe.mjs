// B15741: visible desktop controls only. No scripts installed in the game.
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statfsSync,readdirSync,lstatSync} from 'node:fs';
import {join,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const [site,out,exe]=process.argv.slice(2);
const now=()=>Number(process.hrtime.bigint()/1000000n);
const start=now();
const elapsed=()=>now()-start;
const sha=b=>createHash('sha256').update(b).digest('hex');
function free(){const f=statfsSync(out);assert(f.bavail*f.bsize>5*2**30)}
free();
const evidence={status:'partial',images:[],errors:{page:0,http:0,transport:0,external:0},phase:'static'};
const save=()=>writeFileSync(join(out,'visit.json'),JSON.stringify(evidence));
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',wasm:'application/wasm',json:'application/json',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',ogg:'audio/ogg',mp3:'audio/mpeg',glb:'model/gltf-binary',ktx2:'image/ktx2',woff2:'font/woff2'};
const files=new Map();
for(const k of readdirSync(site,{recursive:true})){
  const file=join(site,k),s=lstatSync(file);
 assert(!s.isSymbolicLink());if(s.isFile())files.set(k,readFileSync(file));
}
const index=JSON.parse(files.get(JSON.parse(files.get('packs/manifest.json')).audioIndex));
const keys={opus:'audio/opus/voice/E1.01.ogg',mp3:'audio/mp3/voice/E1.01.mp3'};
evidence.packRequests={opus:[],mp3:[]};
const server=createServer((req,res)=>{
 const k=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html';
 const data=files.get(k);
 if(!data)return res.writeHead(404).end();
 for(const [format,key] of Object.entries(keys)){
   if(k===key||k===index.packs[index.entries[key][0]])evidence.packRequests[format].push(elapsed());
 }
 res.writeHead(200,{'Content-Type':mime[extname(k).slice(1)]||'application/octet-stream','Content-Length':data.length,'Cache-Control':'no-store'});res.end(data);
});
let browser,page,target,rec,done;
const guard=()=>{free();assert(page.url()===target&&elapsed()<218000&&!Object.values(evidence.errors).some(Boolean))};
async function shot(file){
 guard();const before=elapsed(),data=await page.screenshot({type:'jpeg',quality:83,timeout:6000});
 guard();assert(data.length>5000&&data.length<450000);
 if(file!=='table.jpg')writeFileSync(join(out,file),data,{flag:'wx'});
 evidence.images.push({file,before,after:elapsed(),sha:sha(data)});save();
}
const t4=x=>/NVIDIA/i.test(x)&&/ANGLE/.test(x)&&/T4/.test(x)&&!/llvmpipe|swiftshader|software/i.test(x);
async function visit(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 target='http://127.0.0.1:'+server.address().port+'/';
 evidence.phase='Chrome';save();free();
 browser=await chromium.launch({headless:true,executablePath:exe,
  ignoreDefaultArgs:['--mute-audio','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'],
  args:['--enable-automation','--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--disable-software-rasterizer','--disable-gpu-sandbox','--ozone-platform=headless','--ignore-gpu-blocklist','--enable-webgl','--disable-background-networking','--force-device-scale-factor=1','--force-color-profile=srgb']});
 evidence.version=browser.version();
 const session=await browser.newBrowserCDPSession();
 const flags=(await session.send('Browser.getBrowserCommandLine')).arguments;
 evidence.blockedSwitchCount=flags.filter(x=>/^--(mute-audio|autoplay-policy|disable-audio-output|use-fake-device-for-media-stream|use-file-for-fake-audio-capture|audio-output-channels|virtual-time-budget|alsa-output-device|audio-buffer-size)(=|$)/.test(x)||/^--(?:disable|enable)-features=.*(?:Autoplay|MediaEngagement)/i.test(x)).length;
 assert.equal(evidence.blockedSwitchCount,0);
 evidence.phase='T4';const {gpu}=await session.send('SystemInfo.getInfo');await session.detach();
 assert(t4(gpu.auxAttributes?.glRenderer));evidence.renderer=gpu.auxAttributes.glRenderer;
 const ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,acceptDownloads:false});
 await ctx.route('**/*',route=>{
   if(route.request().url().startsWith(target))return route.continue();
   evidence.errors.external++;return route.abort();
 });
 page=await ctx.newPage();
 page.setDefaultTimeout(6000);
 page.on('pageerror',()=>evidence.errors.page++);
 ctx.on('requestfailed',()=>evidence.errors.transport++);
 ctx.on('response',r=>{if(r.status()>=400)evidence.errors.http++});
 ctx.on('page',()=>{evidence.errors.external++;void browser.close().catch(()=>{})});
 assert.equal(page.url(),'about:blank');
 const unit=await page.evaluate(()=>{
   const gl=new OffscreenCanvas(4,4).getContext('webgl2');
   const ext=gl.getExtension('WEBGL_debug_renderer_info');
   const renderer=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
   const data=new Uint8Array(64);gl.clearColor(1,0,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.readPixels(0,0,4,4,gl.RGBA,gl.UNSIGNED_BYTE,data);
   return {renderer,ok:!gl.isContextLost()&&!gl.getError()&&data.every((x,i)=>x===(i%4===1?0:255))};
 });
 assert(unit.ok&&t4(unit.renderer));evidence.unit=unit;console.log('T4 verified');
 evidence.phase='lobby';save();free();
 assert((await page.goto(target,{timeout:45000,waitUntil:'domcontentloaded'})).ok());
 const sit=page.locator('button#sit:visible:enabled');
 await sit.waitFor({timeout:Math.max(1,90000-elapsed())});
 assert.equal(await sit.innerText(),'Sit down');
 assert(await sit.evaluate(el=>!document.hidden&&document.hasFocus()&&el.getAttribute('aria-busy')==='false'));
 await shot('lobby.jpg');
 const seen=Object.keys(keys).filter(k=>evidence.packRequests[k].length);
 evidence.selectedFormat=seen.length===1?seen[0]:'unknown';
 evidence.formatBasis='exclusive E1.01 pack before Sit';
 evidence.phase='monitor';save();free();
 rec=spawn('python',['-B','record.py',site,out,exe,evidence.selectedFormat],{stdio:['pipe','pipe','ignore']});
 rec.stdin.on('error',()=>{});
 done=new Promise(resolve=>{rec.once('error',()=>resolve(-1));rec.once('close',rc=>resolve(rc))});
 let armed=false;
 rec.stdout.on('data',chunk=>{if(chunk.toString().includes('armed'))armed=true});
 const limit=elapsed()+14000;
 while(!armed&&elapsed()<limit&&rec.exitCode===null)await wait(25);
 assert(armed&&rec.exitCode===null);guard();
 evidence.phase='sit';evidence.clickMs=now();rec.stdin.write(String(evidence.clickMs)+'\n');
 await sit.click({timeout:18000});evidence.sitReturned=elapsed();
 const view=page.locator('canvas#view:visible'),note=page.locator('#note:visible');
 await view.waitFor({timeout:12000});assert(!(await sit.count()));
 assert(await view.evaluate(()=>!document.hidden&&document.hasFocus()));
 await shot('opening.jpg');
 await page.keyboard.press('Backquote');await note.waitFor();
 evidence.phase='table';save();console.log('seated');
 const scan=async()=>{
   guard();
   const text=await note.innerText();
   if(text.includes('Donnie: There he is!'))evidence.visibleE101Cue=true;
   return text.split('\n').find(line=>line.startsWith('Hand '))||'';
 };
 await scan();await wait(1800);await scan();await shot('table.jpg');
 evidence.phase='ante';save();
 const prompt=/^Hand 1, ante \| pot \$30 \| you \$200 \| You: ante(?: \||$)/;
 while(elapsed()<188000){
   const line=await scan();
   if(prompt.test(line)){
     await shot('ante.jpg');assert(prompt.test(await scan()));
     evidence.beforeAnte={hand:1,pot:30,you:200,actor:'You'};
     evidence.ante=elapsed();await page.keyboard.press('a');break;
   }
   await wait(220);
 }
 assert(evidence.ante);
 const until=elapsed()+18000;
 while(elapsed()<until){
   const line=await scan();if(/^Hand 1, .+ \| pot \$40 \| you \$190(?: \||$)/.test(line)){
     evidence.afterAnte={hand:1,pot:40,you:190};evidence.paid=elapsed();break;
   }
   await wait(160);
 }
 assert(evidence.paid);await shot('paid.jpg');guard();evidence.status='played';
}
try{await visit()}catch(e){evidence.failure=e.name}
finally{
 if(rec){rec.stdin.end();evidence.recorderExit=await done}
 if(evidence.packRequests.opus.length&&evidence.packRequests.mp3.length)evidence.selectedFormat='unknown';
 evidence.end=elapsed();save();
 console.log('visit',evidence.status,evidence.phase,evidence.end);
 await browser?.close().catch(()=>{});server.closeAllConnections();server.close();
}
