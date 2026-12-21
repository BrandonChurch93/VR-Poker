// B15720. One sealed local package, no page controls besides Sit and tab selection.
import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {readFileSync,statfsSync,writeFileSync,realpathSync,readdirSync,lstatSync} from 'node:fs';
import {join,extname,sep} from 'node:path';
import {createServer} from 'node:http';
import {performance} from 'node:perf_hooks';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const sha=x=>createHash('sha256').update(x).digest('hex');
const known={
 'audio/opus/voice/E1.01.ogg':'3556fd8cf1d18d651090641211583fbf4c4a4c3c5c7c4d73977559ba3df73d9c',
 'audio/mp3/voice/E1.01.mp3':'3aa26e94aaa669e1785dbeb5fc16089bfba1e05339c34057bbf3574c79aa9a77'
};
function probe({packed,switchMs}){
 const links=new WeakMap(), matches=new WeakMap(), events=[], starts=[], shots=[], raf=[];
 const next=n=>[...(links.get(n)||[])];
 const result={events,starts,raf,decodes:[],faults:0,totalStarts:0};
 let context,master,row,first,edge,lastFrame,number=0,signaled=false,shown=false;
 const time=()=>({ms:performance.now(),audio:context?.currentTime,state:context?.state,hidden:document.hidden,focus:document.hasFocus()});
 function mark(type,extra={}){events.push({type,...time(),...extra});}
 function observe(fn){try{fn()}catch{result.faults++}}
 document.addEventListener('click',e=>{if(e.target.closest?.('#sit'))mark('sit',{trusted:e.isTrusted,active:navigator.userActivation.isActive})},true);
 document.addEventListener('visibilitychange',e=>{
   mark('visibility',{trusted:e.isTrusted});
   if(document.hidden)edge=context?.currentTime;else shown=true;
 });
 function frame(t){
   if(lastFrame!=null&&raf.length<1200)raf.push([t,t-lastFrame,document.hidden]);
   lastFrame=t;if(!result.done)requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 const decode=BaseAudioContext.prototype.decodeAudioData;
 BaseAudioContext.prototype.decodeAudioData=function(bytes,...args){
   let hit;
   observe(()=>{hit=packed.find(k=>k.length===bytes.byteLength&&new Uint8Array(bytes).every((v,i)=>v===k.data.charCodeAt(i)))});
   const p=Reflect.apply(decode,this,[bytes,...args]);
   if(hit)p.then(b=>{matches.set(b,hit.sha);result.decodes.push({sha:hit.sha,at:performance.now(),frames:b.length,rate:b.sampleRate,duration:b.duration})},()=>mark('decodeFailed'));
   return p;
 };
 for(const k of packed)k.data=atob(k.data);
 const proto=AudioNode.prototype, connect=proto.connect, disconnect=proto.disconnect;
 function tap(n){
   const a=n.context.createAnalyser();a.fftSize=32768;
   Reflect.apply(connect,n,[a]);return a;
 }
 proto.connect=function(dest,...args){
   const r=Reflect.apply(connect,this,[dest,...args]);
   observe(()=>{
     if(!(dest instanceof AudioNode))return;
     if(!links.has(this))links.set(this,new Set());
     links.get(this).add(dest);
     if(dest===this.context.destination&&this.context instanceof AudioContext){
       if(context){result.faults++;return}
       context=this.context;result.rate=context.sampleRate;
       context.addEventListener('statechange',()=>mark('state'));
       master=tap(this);result.final=this.constructor.name;mark('destination');
     }
   });return r;
 };
 proto.disconnect=function(...args){
   const r=Reflect.apply(disconnect,this,args);
   observe(()=>{if(!args.length)links.delete(this);else if(args[0] instanceof AudioNode)links.get(this)?.delete(args[0]);else result.faults++});
   return r;
 };
 function path(n,seen=[]){
   if(n===context.destination)return [n];
   if(seen.includes(n))return;
   for(const d of next(n)){
     if(d instanceof ConvolverNode)continue;
     const rest=path(d,[...seen,n]);if(rest)return [n,...rest];
   }
 }
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
   const r=Reflect.apply(start,this,args);
   observe(()=>{
     const id=++number;result.totalStarts=id;
     const sha=matches.get(this.buffer);
     if(!sha)return;
     const s={...time(),id,sha,when:args[0]||0,offset:args[1]||0,rate:this.playbackRate.value,duration:this.buffer.duration,loop:this.loop};
     starts.push(s);
     this.addEventListener('ended',()=>{mark('ended',{id});s.ended=time()},{once:true});
     if(first)return;
     first=s;
     const chain=path(this);s.path=chain.map(n=>n.constructor.name);
     const at=chain.find(n=>n instanceof PannerNode)||chain[1];
     s.tap=at.constructor.name;row=tap(at);s.sameContext=this.context===context;
     s.start=Math.max(s.audio,s.when);s.until=s.start+(s.duration-s.offset)/s.rate;
     mark('first',{id});
     const gaps=raf.filter(([t,,h])=>!h&&performance.now()-t<2500).map(x=>x[1]);
     s.recentMaxMs=Math.max(0,...gaps);
     s.target=Math.max(.62,Math.min(1.25,(s.until-s.start)-(switchMs*3+s.recentMaxMs+1400)/1000));
     const sample=()=>{
       if(shots.length>=100||s.ended||performance.now()-s.ms>16000){result.done=true;return}
       if(!document.hidden&&context.state==='running'){
         const t=time(),v=new Float32Array(row.fftSize),m=new Float32Array(master.fftSize);
         row.getFloatTimeDomainData(v);master.getFloatTimeDomainData(m);
         const end=context.currentTime;
         if(t.audio===end)shots.push({t,v,m,shown,edge});
         if(!signaled&&end-s.start>=s.target){
           signaled=true;mark('switchRequested',{remaining:s.until-end});void window.notifyVoice();
         }
       }
       setTimeout(sample,100);
     };
     sample();
   });return r;
 };
 // Only scalar summaries leave this realm. No PCM persisted or transmitted.
 window.readVoice=(op)=>{
   if(op==='time')return time();
   if(op==='ended')return !!first?.ended;
   if(op!=='finish')return result;
   result.done=true;
   const rate=result.rate,windows=[],N=4096;
   for(const {t,v,m,shown,edge} of shots){
     const latest=t.audio-.018,begin=latest-N/rate;
     if(begin<Math.max(first.start,edge??0)+.035||latest>=first.until)continue;
     if(windows.length&&begin<windows.at(-1).end)continue;
     const origin=v.length-N-Math.round(.018*rate);
     let vv=0,peak=0;
     for(let i=origin;i<origin+N;i++){vv+=v[i]*v[i];peak=Math.max(peak,Math.abs(v[i]))}
     const corr=lag=>{
       let mm=0,vm=0,mp=0;
       for(let i=origin;i<origin+N;i++){const x=m[i+lag];mm+=x*x;vm+=v[i]*x;mp=Math.max(mp,Math.abs(x))}
       return {lag,r:vm/Math.sqrt(vv*mm||1),masterRms:Math.sqrt(mm/N),masterPeak:mp};
     };
     let best=corr(0);
     for(let i=1;i<=Math.round(.012*rate);i++){const c=corr(i);if(c.r>best.r)best=c}
     const controls=[-.04,-.083,-.131,-.202].map(s=>corr(Math.round(rate*s)).r);
     windows.push({begin,end:latest,shown,voiceRms:Math.sqrt(vv/N),voicePeak:peak,...best,controls});
   }
   result.windows=windows;shots.length=0;mark('finish');return result;
 };
}

// Entry requires an externally approved pin digest. Existing result directory, no reuse.
const [folder,output,exe,pinFile,pinHash]=process.argv.slice(2);
const start=performance.now(),elapsed=()=>Math.round(performance.now()-start);
const root=realpathSync(folder),pinRaw=readFileSync(pinFile);
assert.equal(sha(pinRaw),pinHash);
const pin=JSON.parse(pinRaw);
const report={pin,pinHash,status:'partial',phase:'seal',utc:new Date().toISOString(),errors:{page:0,http:0,transport:0,external:0},images:[]};
function free(){
 const {bavail,bsize}=statfsSync(output);assert(bavail*bsize>5*2**30);
}
function save(name,data){free();writeFileSync(join(output,name),data,{flag:'wx'})}
free();save('start.json',JSON.stringify(report));
const files=new Map(),digest=createHash('sha256');
let size=0;
for(const key of readdirSync(root,{recursive:true}).sort()){
 const f=join(root,key),s=lstatSync(f);assert(!s.isSymbolicLink());
 if(s.isDirectory())continue;
 assert(s.isFile()&&realpathSync(f).startsWith(root+sep));
 const data=readFileSync(f);files.set(key,data);size+=data.length;
 digest.update(key+'\n');digest.update(data);
}
assert.equal(files.size,pin.files);assert.equal(size,pin.bytes);
assert.equal(digest.digest('hex'),pin.siteHash);assert.equal(sha(files.get('index.html')),pin.index);
const idx=JSON.parse(files.get(JSON.parse(files.get('packs/manifest.json')).audioIndex));
const packed=Object.entries(known).map(([key,hash])=>{
 const [p,offset,length]=idx.entries[key],data=files.get(idx.packs[p]).subarray(offset,offset+length);
 assert.equal(sha(data),hash);
 return {key,sha:hash,length,data:data.toString('base64')};
});
report.known=known;
const mime={html:'text/html',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg',glb:'model/gltf-binary',ktx2:'image/ktx2'};
const server=createServer((req,res)=>{
 const key=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html';
 const b=files.get(key);
 if(!b)return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[extname(key).slice(1)]||'application/octet-stream','Content-Length':b.length,'Cache-Control':'no-store'});res.end(b);
});
let browser,page;
const hard=setTimeout(()=>{void browser?.close().catch(()=>{});server.closeAllConnections()},226000);
async function shot(name){
 free();const before=elapsed();
 const data=await page.screenshot({type:'jpeg',quality:86,timeout:7000});
 save(name+'.jpg',data);report.images.push({name,before,end:elapsed(),sha:sha(data)});
}
async function timed(predicate,ms){
 const limit=elapsed()+ms;do{if(await predicate())return;await wait(90)}while(elapsed()<limit&&elapsed()<222000);
 throw Error('timeout');
}
function validate(){
 const a=report.audio,s=a.starts[0],sit=a.events.filter(e=>e.type==='sit'),vis=a.events.filter(e=>e.type==='visibility');
 const strong=w=>w.voiceRms>.0001&&w.masterRms>.0001&&w.r>.50&&w.r>Math.max(...w.controls.map(Math.abs))+.25;
 const pre=a.windows.filter(w=>!w.shown&&strong(w)),post=a.windows.filter(w=>w.shown&&strong(w));
 const [h1,h2,r]=report.clocks;
 report.checks={
   noErrors:!a.faults&&Object.values(report.errors).every(v=>v===0),
   trusted:sit.length===1&&sit[0].trusted&&sit[0].active&&!sit[0].hidden&&sit[0].focus&&sit[0].ms<s.ms,
   unique:a.starts.length===1&&a.decodes.some(d=>d.sha===s.sha)&&s.sameContext&&!s.loop&&s.offset===0&&s.rate===1,
   route:a.final==='WaveShaperNode'&&s.path.at(-1)==='AudioDestinationNode'&&s.path.at(-2)===a.final,
   visibility:vis.length===2&&vis.every(e=>e.trusted)&&vis[0].hidden&&!vis[1].hidden&&vis[0].ms>s.ms,
   paused:h1.hidden&&h2.hidden&&h1.state==='suspended'&&h2.state==='suspended'&&h2.ms-h1.ms>=1000&&h1.audio===h2.audio&&h1.audio>s.start&&h1.audio<s.until,
   continued:!r.hidden&&r.state==='running'&&r.audio>h2.audio&&s.ended?.ms>r.ms&&Math.abs(s.ended.audio-s.until)<.5,
   signal:pre.some(p=>post.some(q=>Math.abs(p.lag-q.lag)<=2&&q.begin>h2.audio&&p.end<h1.audio)),
   observedAfter:!!s.ended&&a.events.at(-1).audio-s.ended.audio>=1
 };
 if(Object.values(report.checks).every(Boolean))report.status='observed';
}
try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 report.phase='headed';free();
 assert(process.env.DISPLAY);
 browser=await chromium.launch({executablePath:exe,headless:false,
   ignoreDefaultArgs:['--mute-audio','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'],
   args:['--enable-automation','--disable-background-networking','--force-device-scale-factor=1','--force-color-profile=srgb']});
 report.version=browser.version();
 report.phase='browser session';
 const session=await browser.newBrowserCDPSession();
 report.phase='command line';
 const flags=(await session.send('Browser.getBrowserCommandLine')).arguments;
 report.forbiddenArgs=flags.filter(f=>/^--(mute-audio|headless|autoplay-policy|disable-audio-output|disable-background-timer-throttling|disable-backgrounding-occluded-windows|disable-renderer-backgrounding|virtual-time-budget|use-fake-device-for-media-stream)(=|$)/.test(f)).map(f=>f.split('=')[0]);
 assert(!report.forbiddenArgs.length);
 report.phase='private context';
 const ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,acceptDownloads:false,serviceWorkers:'block'});
 await ctx.route('**/*',route=>{
   if(route.request().url().startsWith(url))return route.continue();
   report.errors.external++;return route.abort();
 });
 ctx.on('requestfailed',()=>report.errors.transport++);
 ctx.on('response',r=>{if(r.status()>=400)report.errors.http++});
 page=await ctx.newPage();const other=await ctx.newPage();
 page.on('pageerror',()=>report.errors.page++);
 report.phase='restore native focus';
 report.nativeFocusAcks=0;
 for(const p of [page,other]){
   const c=p._connection.toImpl(p).delegate._mainFrameSession._client;
   await c.send('Emulation.setFocusEmulationEnabled',{enabled:false});
   report.nativeFocusAcks++;
 }
 report.phase='blank timing';
 await page.bringToFront();
 report.phase='blank hide';
 const before=elapsed();
 await other.bringToFront();await timed(()=>page.evaluate(()=>document.hidden),2000);
 report.phase='blank show';
 const mid=elapsed();await page.bringToFront();await timed(()=>page.evaluate(()=>!document.hidden&&document.hasFocus()),2000);
 report.preflight={hideMs:mid-before,showMs:elapsed()-mid};
 report.phase='observer';
 let notify;
 const wake=new Promise(resolve=>{notify=resolve});
 await page.exposeBinding('notifyVoice',()=>{notify()});
 await page.addInitScript(probe,{packed,switchMs:Math.max(report.preflight.hideMs,report.preflight.showMs)});
 report.phase='lobby';free();
 assert((await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000})).ok());
 const sit=page.locator('button#sit:enabled:visible');
 await sit.waitFor({timeout:90000});assert.equal(await sit.innerText(),'Sit down');assert.equal(page.url(),url);
 await shot('lobby');
 report.phase='sit';report.sitMs=elapsed();
 await sit.click({timeout:6000});
 report.phase='greeting';
 let timeout;
 try{await Promise.race([wake,new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('missing')),Math.max(1,Math.min(60000,190000-elapsed())))})])}
 finally{clearTimeout(timeout)}
 report.phase='native hide';report.switchMs=elapsed();
 await other.bringToFront();
 const clock=()=>page.evaluate(()=>window.readVoice('time'));
 report.clocks=[];
 try{
   await timed(async()=>{const t=await clock();return t.hidden&&t.state==='suspended'},5500);
   report.clocks.push(await clock());await wait(1350);report.clocks.push(await clock());
 }finally{await page.bringToFront()}
 report.phase='resume';
 await timed(async()=>{const t=await clock();return !t.hidden&&t.state==='running'&&t.audio>report.clocks[1].audio},6000);
 report.clocks.push(await clock());
 await page.locator('canvas#view:visible').waitFor({timeout:5000});
 await shot('resumed');
 report.phase='completion';
 await timed(()=>page.evaluate(()=>window.readVoice('ended')),12000);
 await wait(1600);await shot('after');
 assert.equal(page.url(),url);
 report.audio=await page.evaluate(()=>window.readVoice('finish'));
 validate();
}catch(e){
 report.failure=e.name;
 if(page&&!page.isClosed()&&!report.audio)report.audio=await page.evaluate(()=>window.readVoice?.('finish')).catch(()=>null);
}finally{
 clearTimeout(hard);report.ms=elapsed();
 await browser?.close().catch(()=>{});server.closeAllConnections();server.close();
 save('report.json',JSON.stringify(report,null,2));
 console.log(report.status,report.phase,report.ms,report.errors,report.checks);
}
