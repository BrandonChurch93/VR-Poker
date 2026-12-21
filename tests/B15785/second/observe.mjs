// B15785: stock play, one native tab switch, no playback hooks.
import {spawn} from 'node:child_process';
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
const index=JSON.parse(files.get(JSON.parse(files.get('packs/manifest.json')).audioIndex));
const keys={opus:'audio/opus/voice/E1.04.ogg',mp3:'audio/mp3/voice/E1.04.mp3'};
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
 const args=['--enable-automation','--remote-debugging-pipe','--user-data-dir='+process.env.HOME+'/profile','--no-first-run','--no-default-browser-check','--no-startup-window','--disable-background-networking','--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer'];
 browser=await chromium.launch({headless:false,chromiumSandbox:true,executablePath:exe,ignoreDefaultArgs:true,args});
 evidence.version=browser.version();
 const session=await browser.newBrowserCDPSession();
 const flags=(await session.send('Browser.getBrowserCommandLine')).arguments;
 assert.equal(evidence.version,'159.0.8154.6');
 // Keep neither raw argv nor switch values. Reject malformed names and
 // path-like arguments from the diagnostic, never from the failure count.
 const names=xs=>xs.map(x=>/^--([a-z][a-z0-9-]{0,62})(?:=|$)/.exec(x)?.[1]??null).filter(Boolean);
 const extra=flags.filter(x=>x.startsWith('--')&&!args.includes(x)&&!['--flag-switches-begin','--flag-switches-end'].includes(x));
 evidence.blockedSwitchCount=extra.length;
 evidence.unlistedNames=names(extra);
 evidence.flags=names(flags.filter(x=>args.includes(x)));
 const spawned=browser._connection.toImpl(browser).options.browserProcess.process.spawnargs.slice(1);
 evidence.spawnExact=spawned.length===args.length&&spawned.every((x,i)=>x===args[i]);
 evidence.spawnUnlistedNames=names(spawned.filter(x=>!args.includes(x)));
 save();
 assert(evidence.spawnExact);
 assert(args.every(x=>flags.includes(x)));
 assert.equal(evidence.blockedSwitchCount,0);
 evidence.phase='T4';const {gpu}=await session.send('SystemInfo.getInfo');await session.detach();
 assert(t4(gpu.auxAttributes?.glRenderer));evidence.renderer=gpu.auxAttributes.glRenderer;
 const ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,acceptDownloads:false});
 await ctx.route('**/*',route=>{
   if(route.request().url().startsWith(target))return route.continue();
   evidence.errors.external++;return route.abort();
 });
 page=await ctx.newPage();
 const other=await ctx.newPage();
 evidence.phase='native blank';save();
 for(const tab of [page,other]){
   assert.equal(tab.url(),'about:blank');
   await tab._connection.toImpl(tab).delegate._mainFrameSession._client.send('Emulation.setFocusEmulationEnabled',{enabled:false});
 }
 const audio=await ctx.newCDPSession(page);
 const read=async fn=>{
    const v=await audio.send('Runtime.evaluate',{expression:'('+String(fn)+')()',returnByValue:true,userGesture:false});
    assert(!v.exceptionDetails);return v.result.value;
 };
 const state=()=>read(()=>document.hidden?'hidden':document.hasFocus()?'active':'blur');
 const until=async(fn,ms=6000)=>{
    const end=now()+ms;
    do{const value=await read(fn);if(value)return value;await wait(100)}while(now()<end);
    throw Error('timeout');
 };
 const select=async(tab,desired)=>{
    const t=now();await tab.bringToFront();
    while(await state()!==desired){assert(now()-t<1200);await wait(25)}
    assert(now()-t<1200&&other.url()==='about:blank');
    return now()-t;
 };
 evidence.blank=[await select(page,'active')];
 const blankEvents=evidence.blankEvents=[];
 const calibration=m=>{if(m.text().startsWith('blank-audit:'))blankEvents.push(JSON.parse(m.text().slice(12)))};
 page.on('console',calibration);
 await read(()=>document.addEventListener('visibilitychange',e=>console.info('blank-audit:'+JSON.stringify({trusted:e.isTrusted,hidden:document.hidden,time:performance.now()})),{passive:true}));
 evidence.blank.push(await select(other,'hidden'),await select(page,'active'));
 await wait(100);page.off('console',calibration);
 assert.deepEqual(blankEvents.map(e=>e.hidden),[true,false]);assert(blankEvents.every(e=>e.trusted));save();
 page.setDefaultTimeout(6000);
 page.on('pageerror',()=>evidence.errors.page++);
 ctx.on('requestfailed',()=>evidence.errors.transport++);
 ctx.on('response',r=>{if(r.status()>=400)evidence.errors.http++});
 ctx.on('page',()=>{evidence.errors.external++;void browser.close().catch(()=>{})});
 assert.equal(page.url(),'about:blank');
 free();const unit=await read(()=>{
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
 const sit=()=>{
   const el=document.querySelector('button#sit:enabled');
   if(!el||el.innerText!=='Sit down'||el.getAttribute('aria-busy')!=='false'||document.hidden||!document.hasFocus())return null;
   const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   return r.width&&r.height&&el.contains(document.elementFromPoint(x,y))?{x,y}:null;
 };
 await until(sit,Math.max(1,90000-elapsed()));
 evidence.phase='observe';save();
 const contexts=new Map(),changes=evidence.changes=[],samples=evidence.samples=[],events=evidence.events=[];
 for(const name of ['contextCreated','contextChanged'])audio.on('WebAudio.'+name,({context:c})=>{
   if(c.contextType==='realtime'){
     contexts.set(c.contextId,c.contextState);
     changes.push({ms:now(),state:c.contextState});
   }
 });
 await audio.send('WebAudio.enable');
 const sample=async tag=>{
    assert.equal(contexts.size,1);
    const [[contextId,status]]=contexts;
    const ms=now(),{realtimeData:{currentTime}}=await audio.send('WebAudio.getRealtimeData',{contextId});
    samples.push({tag,ms,status,currentTime,end:now()});save();
    return currentTime;
 };
 page.on('console',msg=>{
    const m=msg.text();
    if(m.startsWith('seat-audit:'))events.push({...JSON.parse(m.slice(11)),ms:now()});
    if(!evidence.sal&&m.startsWith('[vr-poker]')&&m.includes('Sal: Sit! You'))evidence.sal=now();
 });
 await read(()=>{
    for(const kind of ['visibilitychange','keydown','click'])document.addEventListener(kind,e=>{
      console.info('seat-audit:'+JSON.stringify({kind,key:e.code,trusted:e.isTrusted,hidden:document.hidden,focus:document.hasFocus(),time:performance.now()}));
    },{passive:true,capture:true});
 });
 const seen=Object.keys(keys).filter(k=>evidence.packRequests[k].length);
 evidence.selectedFormat=seen.length===1?seen[0]:'unknown';
 evidence.formatBasis='exclusive E1.04 pack before Sit';
 assert.notEqual(evidence.selectedFormat,'unknown');evidence.phase='monitor';save();free();
 rec=spawn('python',['-B','record.py',site,out,exe,evidence.selectedFormat],{stdio:['pipe','pipe','ignore']});
 rec.stdin.on('error',()=>{});
 done=new Promise(resolve=>{rec.once('error',()=>resolve(-1));rec.once('close',rc=>resolve(rc))});
 let armed=false;
 rec.stdout.on('data',chunk=>{if(chunk.toString().includes('armed'))armed=true});
 const armLimit=elapsed()+14000;
 while(!armed&&elapsed()<armLimit&&rec.exitCode===null)await wait(25);
 assert(armed&&rec.exitCode===null);guard();
 const pos=await read(sit);assert(pos);
 evidence.phase='sit';evidence.clickMs=now();rec.stdin.write(String(evidence.clickMs)+'\n');
 await page.mouse.click(pos.x,pos.y);evidence.sitReturned=elapsed();
 const note=()=>{const n=document.querySelector('#note');return n?.getClientRects().length?n.innerText:null};
 await until(()=>!!document.querySelector('canvas#view')?.getClientRects().length,12000);
 assert(!await read(sit));assert.equal(await state(),'active');

 evidence.phase='watch Sal';save();
 while(!evidence.sal){assert(now()-evidence.clickMs<16000);await wait(50)}
 await wait(Math.max(0,evidence.sal+1800-now()));
 await sample('before');
 await wait(Math.max(0,evidence.sal+2640-now()));
 guard();assert(now()-evidence.sal<2850);
 evidence.hide=now();evidence.hideDelay=await select(other,'hidden');
 evidence.phase='hidden';save();
 await wait(500);await sample('held1');
 await wait(1250);await sample('held2');
 await wait(650);
 evidence.show=now();evidence.showDelay=await select(page,'active');
 evidence.phase='return';save();
 await wait(240);await sample('returned');
 evidence.intent=now();await page.keyboard.press('Backquote');await until(note);
 await wait(390);await sample('after');
 await wait(900);await sample('later');
 await wait(2900);await sample('finished');
 evidence.traceComplete=true;save();
 rec.stdin.end(JSON.stringify(evidence)+'\n');
 evidence.recorderExit=await done;
 evidence.exclusive=Object.values(evidence.packRequests).filter(a=>a.length).length===1;

 evidence.phase='table';save();console.log('seated');
 const rows=evidence.rows=[],captions=evidence.captions=[];
 const scan=async()=>{
   guard();
   const line=(await read(note)).split('\n').find(l=>l.startsWith('Hand '));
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
   assert.equal(await state(),'active');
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
 guard();assert(Object.values(evidence.packRequests).filter(a=>a.length).length===1);evidence.status='played';
}
try{await visit()}catch(e){
 evidence.failure=e.name;evidence.line=e.stack?.match(/observe\.mjs:(\d+)/)?.[1];
 if(evidence.phase==='Chrome')evidence.indicators={sandbox:/No usable sandbox|Failed to move to new namespace|sandbox.*failed|sandboxing failed/i.test(e.message),display:/Missing X server|cannot open display/i.test(e.message)};
}
finally{
 if(rec&&!rec.stdin.writableEnded)rec.stdin.end();
 evidence.end=elapsed();save();
 console.log('visit',evidence.status,evidence.phase,evidence.end);
 await browser?.close().catch(()=>{});server.closeAllConnections();server.close();
}
