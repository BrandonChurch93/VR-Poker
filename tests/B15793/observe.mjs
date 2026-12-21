// B15793: uninterrupted BJ live hand and normal farewell.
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
const guard=()=>{free();assert(page.url()===target&&elapsed()<365000&&!Object.values(evidence.errors).some(Boolean))};
async function shot(file){
 guard();const before=elapsed(),data=await page.screenshot({type:'jpeg',quality:77,timeout:6000});
 guard();assert(data.length>5000&&data.length<600000);
 writeFileSync(join(out,file),data,{flag:'wx'});
 evidence.images.push({file,before,after:elapsed(),sha:sha(data)});save();
}
const t4=x=>/NVIDIA/i.test(x)&&/ANGLE/.test(x)&&/T4/.test(x)&&!/llvmpipe|swiftshader|software/i.test(x);
async function visit(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 target='http://127.0.0.1:'+server.address().port+'/';
 evidence.phase='Chrome';save();free();
 const args=['--headless','--noerrdialogs','--ozone-platform=headless','--ozone-override-screen-size=1280,900','--enable-automation','--remote-debugging-pipe','--user-data-dir='+process.env.HOME+'/profile','--no-first-run','--no-default-browser-check','--no-startup-window','--disable-background-networking','--use-gl=angle','--use-angle=gl-egl','--disable-software-rasterizer'];
 browser=await chromium.launch({headless:true,chromiumSandbox:true,executablePath:exe,ignoreDefaultArgs:true,args});
 evidence.version=browser.version();
 const session=await browser.newBrowserCDPSession();
 const flags=(await session.send('Browser.getBrowserCommandLine')).arguments;
 assert.equal(evidence.version,'159.0.8154.6');
 // Keep neither raw argv nor switch values. Reject malformed names and
 // path-like arguments from the diagnostic, never from the failure count.
 const names=xs=>xs.map(x=>/^--([a-z][a-z-]{0,39})(?:=|$)/.exec(x)?.[1]??null).filter(Boolean);
 const extra=flags.filter(x=>x.startsWith('--')&&!args.includes(x)&&!['--flag-switches-begin','--flag-switches-end'].includes(x));
 evidence.blockedSwitchCount=extra.length;
 evidence.unlistedNames=names(extra);
 evidence.flags=names(flags.filter(x=>args.includes(x)));
 const spawned=browser._connection.toImpl(browser).options.browserProcess.process.spawnargs.slice(1);
 evidence.spawnExact=spawned.length===args.length&&spawned.every((x,i)=>x===args[i]);
 evidence.spawnUnlistedNames=names(spawned.filter(x=>!args.includes(x)));
 const ozone='--ozone-platform=headless',begin='--flag-switches-begin',end='--flag-switches-end';
 const count=x=>flags.filter(y=>y===x).length;
 evidence.platformCopies=count(ozone);
 evidence.sentinels=count(begin);
 evidence.exactReport=!flags[0].startsWith('-')&&flags.slice(1).every(x=>args.includes(x)||x===begin||x===end)
    &&args.every(x=>count(x)===1||(x===ozone&&count(x)===2))
    &&count(begin)===count(end)&&(!count(begin)||(count(begin)===1&&flags.indexOf(end)===flags.indexOf(begin)+1));
 save();
 assert(evidence.spawnExact);
 assert(args.every(x=>flags.includes(x)));
 assert.equal(evidence.blockedSwitchCount,0);
 assert(evidence.exactReport);
 evidence.phase='T4';const {gpu}=await session.send('SystemInfo.getInfo');await session.detach();
 assert(t4(gpu.auxAttributes?.glRenderer));evidence.renderer=gpu.auxAttributes.glRenderer;
 const ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,acceptDownloads:false});
 await ctx.route('**/*',route=>{
   if(route.request().url().startsWith(target))return route.continue();
   evidence.errors.external++;return route.abort();
 });
 page=await ctx.newPage();

 assert.equal(page.url(),'about:blank');
 const reader=await ctx.newCDPSession(page);
 const read=async fn=>{
    const v=await reader.send('Runtime.evaluate',{expression:'('+String(fn)+')()',returnByValue:true,userGesture:false});
    assert(!v.exceptionDetails);return v.result.value;
 };
 const state=()=>read(()=>document.hidden?'hidden':document.hasFocus()?'active':'blur');
 const until=async(fn,ms=6000)=>{
    const end=now()+ms;
    do{const value=await read(fn);if(value)return value;await wait(100)}while(now()<end);
    throw Error('timeout');
 };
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
 await until(sit,Math.max(1,105000-elapsed()));
 evidence.phase='observe';save();
 assert(await read(()=>innerWidth===1280&&innerHeight===900&&devicePixelRatio===1));
 const seen=Object.keys(keys).filter(k=>evidence.packRequests[k].length);
 evidence.selectedFormat=seen.length===1?seen[0]:'unknown';
 evidence.formatBasis='exclusive E1.01 pack before Sit';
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

 await page.keyboard.press('Backquote');await until(note);
 const rows=evidence.rows=[],keysPressed=evidence.keysPressed=[],farewell=evidence.farewell=[];
 const readPanel=async()=>{
   guard();
   const snapshot=await read(()=>{
     const n=document.querySelector('#note'),s=document.querySelector('button#sit:enabled');
     const lobby=!!s&&s.getClientRects().length>0&&s.getAttribute('aria-busy')==='false'&&s.innerText==='Sit down';
     return {visible:!document.hidden&&document.hasFocus(),lobby,text:n?.getClientRects().length?n.innerText:''};
   });
   assert(snapshot.visible);
   const line=snapshot.text.split('\n').find(x=>x.startsWith('Hand '))||'';
   return {line,lobby:snapshot.lobby,text:snapshot.text};
 };
 const scan=async()=>{
   const {line,lobby}=await readPanel();assert(!lobby);
   if(!line)return null;
   const [head,pot,balance,...rest]=line.split(' | ');
   const h=/^Hand ([012]), (none|ante|deal|before draw|draw|after draw|showdown|pot)$/.exec(head);
   const p=/^pot \$(\d+)$/.exec(pot),b=/^you \$(\d+)$/.exec(balance);
   assert(h&&p&&b);
   const cardText=rest[0]||'',unmarked=cardText.replace(/^\[([^\]]+)\]/,'$1');
   const cards=/^(?:[2-9JQKA]|10)[cdhs](?: (?:[2-9JQKA]|10)[cdhs]){4}$/.test(unmarked)?unmarked.split(' '):[];
   if(cards.length){rest.shift();assert.equal(new Set(cards).size,5)}
   const who=/^(You|Sal|Vince|Donnie): (ante|turn|draw|show|push pot|end hand|call for cards|deal|finish deal|name pot|open draw|open round|shuffle|start hand)$/.exec(rest[0]);
   const v={hand:+h[1],stage:h[2],pot:+p[1],you:+b[1],cards,marked:!!cards.length&&cardText.startsWith('['),actor:who?.[1]||'',what:who?.[2]||''};
   const id=JSON.stringify(v);
   if(rows.at(-1)?.id!==id){assert(rows.length<180);rows.push({ms:now(),id});save()}
   return v;
 };
 const stable=async(v)=>assert.deepEqual(await scan(),v);
 const press=async(v,key)=>{
   await stable(v);keysPressed.push({key,ms:now(),row:rows.length-1});save();await page.keyboard.press(key);
 };
 const photograph=async(v,name)=>{await stable(v);await shot(name);await stable(v)};
 evidence.phase='hand';save();
 const order=['Donnie','You','Vince','Sal'],folded=new Set();
 let paid=false,marked=false,replaced=false,settled=false,shown=false,waiting=null,original,drawPot,round,next;
 const completed=new Set();
 function settleTurn(v){
   const t=round.prev;
   if(!t)return;
   const a=t.actor,delta=v.pot-t.pot,due=round.high-round.bets[a];
   assert(delta>=0&&delta%round.unit===0&&due>=0);
   if(a==='You'){
     assert(delta===due&&v.you===t.you-due);
   }else{
     assert(v.you===t.you);
     if(delta===0&&due>0)folded.add(a);
     else assert(delta===due||delta===due+round.unit);
   }
   round.bets[a]+=delta;
   round.high=Math.max(round.high,round.bets[a]);
   assert(round.high<=3*round.unit);
   round.prev=null;
 }
 while(elapsed()<285000){
   await wait(115);
   const v=await scan();if(!v)continue;
   if(waiting){
     if(v.stage===waiting.stage&&v.actor==='You'&&v.what===waiting.what){
       assert(now()-waiting.at<17000);continue;
     }
     waiting=null;
   }
   if(v.hand===0){assert(!evidence.ante);continue}
   if(v.hand===2){
     assert(settled&&v.stage==='ante');
     if(v.actor==='You'){assert(v.what==='ante'&&v.pot===30&&!v.cards.length);next=v;break}
     continue;
   }
   if(!evidence.ante){
     if(v.actor==='You'){
       assert(v.stage==='ante'&&v.what==='ante'&&v.pot===30&&v.you===200);
       evidence.ante=now();await press(v,'a');waiting={...v,at:now()};
     }
     continue;
   }
   if(!paid){assert(v.actor==='Sal'&&v.what==='shuffle'&&v.pot===40&&v.you===190);paid=true;evidence.paid=now()}
   if(!v.what)continue;
   if(round&&v.what!=='turn'){
     settleTurn(v);
     assert(round.acted&&order.every(a=>folded.has(a)||round.bets[a]===round.high));
     completed.add(round.stage);round=null;
   }
   if(marked&&!replaced&&v.stage==='after draw'&&v.cards.length){
     assert(!v.marked&&v.cards.filter(c=>original.includes(c)).length===4&&!v.cards.includes(original[0]));
     evidence.replacement=now();replaced=true;await shot('replacement.jpg');
   }
   if(v.what==='turn'){
     assert(v.cards.length===5&&!v.marked);
     if(!round){
       assert(!completed.has(v.stage));
       const early=v.stage==='before draw';
       assert(early?v.pot===40&&v.you===190:v.stage==='after draw'&&replaced&&v.pot===drawPot);
       round={stage:v.stage,bets:Object.fromEntries(order.map(a=>[a,0])),high:0,unit:early?10:20,expected:order.find(a=>!folded.has(a)),acted:0};
     }
     assert(v.stage===round.stage);
     if(round.prev?.actor===v.actor){assert.deepEqual(v,round.prev);continue}
     settleTurn(v);
     assert.equal(v.actor,round.expected);
     round.expected=[1,2,3].map(d=>order[(order.indexOf(v.actor)+d)%4]).find(a=>!folded.has(a));
     round.prev=v;
     if(v.actor==='You'){
       const due=round.high-round.bets.You;
       assert(due>=0&&v.you>=due&&++round.acted<=4);
       await press(v,due?'a':'Space');waiting={...v,at:now()};
     }
   }else if(v.stage==='draw'&&v.what==='draw'&&v.actor==='You'){
     assert(completed.has('before draw')&&!marked&&v.cards.length===5&&!v.marked);
     original=v.cards;drawPot=v.pot;evidence.draw=now();await press(v,'1');
     const selected=await scan();assert.deepEqual(selected,{...v,marked:true});
     await photograph(selected,'marked.jpg');await press(selected,'d');marked=true;waiting={...v,at:now()};
   }else if(v.actor==='You'&&v.what==='show'){
     assert(v.stage==='showdown'&&!shown&&replaced&&completed.has('after draw'));
     await press(v,'s');shown=true;waiting={...v,at:now()};
   }else if(v.stage==='pot'&&v.actor==='Sal'){
     if(v.what==='push pot'&&!evidence.push){assert(v.pot>0&&completed.size===2&&replaced);evidence.push={ms:now(),pot:v.pot}}
     if(v.what==='end hand'){assert(evidence.push&&v.pot===0);settled=true;evidence.settled??=now()}
   }else assert(v.actor!=='You'||v.stage==='deal');
 }
 assert(next&&settled&&replaced&&marked);evidence.next=next;
 evidence.phase='watch';save();
 await press(next,'w');await wait(3200);await press(next,'h');await wait(3900);await stable(next);
 evidence.phase='farewell';evidence.leave=now();save();
 await page.keyboard.down('l');
 let down=true;
 const release=async()=>{if(down){down=false;await page.keyboard.up('l');evidence.release=now();save()}};
 const cues=[['01',/Sal: Leaving\?/],['03',/Sal: Tell nobody/],['04',/Donnie: Later, pal/],['05',/Vince: Next week/]];
 try{
   while(now()-evidence.leave<65000){
     const f=await readPanel();
     if(f.lobby){evidence.lobby=now();break}
     for(const [id,re] of cues){
       if(!re.test(f.text)||farewell.some(c=>c.id===id))continue;
       const entry={id,ms:now()};farewell.push(entry);save();await release();
       if(id!=='01'){
         await shot('E9.'+id+'.jpg');
         entry.stillVisible=re.test((await readPanel()).text);save();
       }
     }
     if(down&&now()-evidence.leave>=22000)await release();
     await wait(90);
   }
 }finally{await release()}
 assert(evidence.lobby&&!!await read(sit));
 evidence.phase='silence';save();
 for(let i=0;i<10;i++){await wait(500);guard();assert(!!await read(sit))}
 evidence.endSilence=now();
 assert(Object.values(evidence.packRequests).filter(a=>a.length).length===1);
 evidence.exclusive=true;save();
 const {clickMs,draw,replacement,settled:paidAt,leave,lobby,endSilence}=evidence;
 rec.stdin.end(JSON.stringify({clickMs,draw,replacement,paidAt,leave,lobby,endSilence,farewell})+'\n');
 evidence.recorderExit=await done;
 evidence.phase='review';save();
 assert.deepEqual(farewell.map(x=>x.id),next.you>200?['01','03','04','05']:['03','04','05']);
 assert(farewell.filter(x=>x.id!=='01').every(x=>x.stillVisible));
 guard();evidence.status='played';evidence.phase='complete';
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
