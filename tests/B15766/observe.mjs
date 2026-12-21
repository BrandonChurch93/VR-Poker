// B15766: visible desktop controls only. No scripts installed in the game.
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,statfsSync,readdirSync,lstatSync} from 'node:fs';
import {join,extname} from 'node:path';
import {createHash} from 'node:crypto';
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
const server=createServer((req,res)=>{
 const k=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html';
 const data=files.get(k);
 if(!data)return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[extname(k).slice(1)]||'application/octet-stream','Content-Length':data.length,'Cache-Control':'no-store'});res.end(data);
});
let browser,page,target;
const guard=()=>{free();assert(page.url()===target&&elapsed()<244000&&!Object.values(evidence.errors).some(Boolean))};
async function shot(file){
 guard();const before=elapsed(),data=await page.screenshot({type:'jpeg',quality:83,timeout:6000});
 guard();assert(data.length>5000&&data.length<450000);
 writeFileSync(join(out,file),data,{flag:'wx'});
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
 evidence.phase='sit';guard();
 await sit.click({timeout:18000});evidence.sitReturned=elapsed();
 const view=page.locator('canvas#view:visible'),note=page.locator('#note:visible');
 await view.waitFor({timeout:12000});assert(!(await sit.count()));
 assert(await view.evaluate(()=>!document.hidden&&document.hasFocus()));

 await page.keyboard.press('Backquote');await note.waitFor();
 evidence.phase='table';save();console.log('seated');
 const rows=evidence.rows=[],captions=evidence.captions=[];
 const scan=async()=>{
   guard();
   const line=(await note.innerText()).split('\n').find(l=>l.startsWith('Hand '));
   if(!line)return null;
   const [stage,pot,you,...rest]=line.split(' | ');
   const cards=/^(?:[2-9]|10|[JQKA])[cdhs](?: (?:[2-9]|10|[JQKA])[cdhs]){4}$/.test(rest[0])?rest.shift():null;
   const actor=/^(Donnie|Sal|Vince|You): (ante|turn|shuffle|deal|finish deal|open round)$/.test(rest[0])?rest.shift():null;
   const key=[stage,pot,you,cards,actor].join('|');
   if(rows.at(-1)?.key!==key){assert(rows.length<150);rows.push({ms:elapsed(),key})}
   for(const text of rest){
     if(/^(Donnie|Sal|Vince): /.test(text)&&!captions.some(c=>c.text===text)){
       assert(captions.length<100&&text.length<500);
       captions.push({ms:elapsed(),text,stage});
     }
   }
   return {stage,pot,you,cards,actor,key};
 };
 const match=async(test,limit)=>{
   while(elapsed()<limit){const v=await scan();if(v&&test(v))return v;await wait(150)}
   throw Error('timeout');
 };
 const confirm=async(v,file)=>{
   await shot(file);
   assert.equal((await scan())?.key,v.key);
   assert(await view.evaluate(()=>!document.hidden&&document.hasFocus()));
   guard();
 };
 evidence.phase='ante';save();
 const ante=await match(v=>v.key==='Hand 1, ante|pot $30|you $200||You: ante',165000);
 await confirm(ante,'ante.jpg');
 evidence.ante=elapsed();await page.keyboard.press('a');
 const paid=await match(v=>v.stage==='Hand 1, ante'&&v.pot==='pot $40'&&v.you==='you $190'&&v.actor==='Sal: shuffle',elapsed()+18000);
 evidence.paid=elapsed();evidence.paidState=paid;
 evidence.phase='deal';save();
 let first;
 const turn=await match(v=>{
   if(v.stage!=='Hand 1, before draw'||!v.cards)return false;
   assert.equal(v.you,'you $190');
   assert.equal(new Set(v.cards.split(' ')).size,5);
   if(v.actor==='Donnie: turn'&&!first){
     assert.equal(v.pot,'pot $40');first=v;evidence.first=v;
     evidence.donnie=elapsed();
   }
   return v.actor==='You: turn';
 },214000);
 if(first)assert.equal(first.cards,turn.cards);
 evidence.phase='decision';evidence.turn=turn;save();
 const check=turn.pot==='pot $40';
 assert(check||(first&&turn.pot==='pot $50'));
 await confirm(turn,'decision.jpg');
 evidence.key=check?'Space':'a';evidence.action=elapsed();save();
 await page.keyboard.press(evidence.key);
 const next=await match(v=>v.actor!==turn.actor&&!!v.actor,elapsed()+20000);
 assert.equal(next.stage,'Hand 1, before draw');
 assert.equal(next.actor,'Vince: turn');assert.equal(next.cards,turn.cards);
 assert.equal(next.you,check?'you $190':'you $180');
 assert.equal(next.pot,check?'pot $40':'pot $60');
 evidence.next=next;evidence.advanced=elapsed();
 await confirm(next,'response.jpg');
 evidence.phase='follow';save();
 const limit=Math.min(elapsed()+9000,240000);
 while(elapsed()<limit){await scan();await wait(240)}
 guard();evidence.status='played';
}
try{await visit()}catch(e){evidence.failure=e.name;evidence.line=e.stack?.match(/observe\.mjs:(\d+)/)?.[1]}
finally{
 evidence.end=elapsed();save();
 console.log('visit',evidence.status,evidence.phase,evidence.end);
 await browser?.close().catch(()=>{});server.closeAllConnections();server.close();
}
