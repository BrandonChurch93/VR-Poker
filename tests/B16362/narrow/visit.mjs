// Run from clean checkout: node /absolute/external/visit.mjs SHA TREE /absolute/output
import {readFileSync,writeFileSync,statfsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [sha,tree,out]=process.argv.slice(2);
const deadline=Date.now()+42*60000;
const git=(...a)=>execFileSync('git',a).toString().trim();
const stamp=()=>new Date().toLocaleString('en-US',{timeZone:'America/Boise',hour12:false});
function gate(command){
  const d=statfsSync('.'),free=d.bavail*d.bsize;
  console.log(stamp(),command,free);assert(free>=5368709120);
}
gate('pin and inventory');
assert.equal(git('rev-parse','HEAD'),sha);assert.equal(git('rev-parse','HEAD^{tree}'),tree);
assert.equal(git('status','--porcelain'),'');
const {frozenSite,serveDirs}=await import(process.cwd()+'/tools/lib/frozen.mjs');
const {launch}=await import(process.cwd()+'/tools/lib/browser.mjs');
const manifest=JSON.parse(readFileSync('public/audio/manifest.json'));
const targets=['watch.button','A6.08','E2.02'],files=[];
for(const id of targets)for(const {dir,ext} of Object.values(manifest.sets))
 for(const [take,piece] of manifest.items[id].pieces.entries()){
   const path='public/audio/'+dir+'/'+piece.file+'.'+ext;
   const bytes=readFileSync(path);
   files.push({id,take,path,length:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
console.log('pin and inventory exit 0',stamp());
gate('frozenSite()');
const site=await frozenSite();
console.log('frozenSite exit 0',stamp(),site);
const server=await serveDirs([site.dir,site.publicDir]);
gate('launch and live stepped visit');
const qa=await launch({width:800,height:450,frameLimit:true,extraArgs:['--disable-background-networking']});
const {page}=qa;page.setDefaultTimeout(90000);
const report={sha,tree,site,seed:16356,browser:qa.browser.version(),files,errors:[],snapshots:[],started:stamp()};
const save=()=>writeFileSync(out+'/visit.json',JSON.stringify(report,null,2)+'\n');
page.on('pageerror',e=>report.errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),new URL(r.url()).pathname])});
const snapshot=async(label,shot=false)=>{
  const s=await page.evaluate(()=>window.observe.snapshot());
  report.snapshots.push({label,stamp:stamp(),...s});console.log(stamp(),label,JSON.stringify(s));
  if(shot){gate('screenshot '+label);await page.screenshot({path:out+'/'+label+'.png'});console.log(stamp(),'screenshot exit 0')}
  save();return s;
};
const read=async()=>page.evaluate(async()=>{const q=window.observe;await Promise.all(q.hashes);return q.data});
try{
 await page.addInitScript(({files,targets})=>{
   const data={keys:[],clicks:[],starts:[],decodes:[],speeches:[],events:[],hands:[],frames:[],turns:[]};
   const hashes=[],map=new WeakMap(),tick=()=>window.vrPoker?.state?.()?.tick;
   const decode=BaseAudioContext.prototype.decodeAudioData;
   BaseAudioContext.prototype.decodeAudioData=function(raw,...rest){
     const copy=files.some(f=>f.length===raw.byteLength)?raw.slice(0):null;
     const result=decode.call(this,raw,...rest);
     if(copy)result.then(buffer=>{
       const row={tick:tick(),length:copy.byteLength,decoded:this.currentTime,duration:buffer.duration};
       map.set(buffer,row);data.decodes.push(row);
       hashes.push(crypto.subtle.digest('SHA-256',copy).then(bytes=>{
         row.sha256=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
         const f=files.find(f=>f.sha256===row.sha256);
         if(f)Object.assign(row,{id:f.id,take:f.take,path:f.path});
       }));
     },()=>{});
     return result;
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
     const identity=map.get(this.buffer),result=start.apply(this,args);
     data.starts.push({tick:tick(),identity,args,offset:args[1]??0,now:this.context.currentTime,
       state:this.context.state,duration:this.buffer?.duration,utc:new Date().toISOString()});
     return result;
   };
   for(const type of ['keydown','keyup'])window.addEventListener(type,e=>data.keys.push({type,code:e.code,tick:tick(),trusted:e.isTrusted}),true);
   window.addEventListener('click',e=>data.clicks.push({id:e.target.id,trusted:e.isTrusted}),true);
   // Count actual WebGL submissions, not just animation callbacks. Never block the renderer.
   let draws=0;
   const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements;
   gl.drawElements=function(...args){const result=draw.apply(this,args);draws++;return result};
   const snapshot=()=>{
     const w=window.vrPoker.state(),v=w.game.view;
     return {tick:w.tick,seed:w.seed,mode:w.mode,seated:window.vrPoker.seated(),auto:w.hands.autoplay,
       pending:w.game.pending,step:w.game.stepNumber,stage:v?.stage,round:v?.round,hand:v?.handNumber,
       call:v?.toCallStacks,pot:v?.potDollars,bank:v?.seats.You.dollars,up:w.ui.watchUp,help:w.ui.helpOpen,
       since:w.ui.helpSince,watch:w.hands.more?.watch,left:w.hands.left.wrist.p,right:w.hands.right.wrist.p,
       cueCount:w.sound.events.filter(e=>e.id==='watch.button').length,draws};
   };
   let priorStep=-1;
   const advance=async({n,stop,observeHands})=>{
     const api=window.vrPoker;let w=api.state(),before=w.tick;
     for(let i=0;i<n;i++){
       w=api.step(1);
       const g=w.game;
       if(!api.seated()||w.seed!==16356||w.mode!=='live'||w.hands.autoplay)throw Error('left the live seat');
       if(g.happenings.length)data.events.push({tick:w.tick-1,rows:structuredClone(g.happenings)});
       for(const l of w.talk.started)if(targets.includes(l.lineId))data.speeches.push(structuredClone(l));
       if(g.stepNumber!==priorStep){data.turns.push(structuredClone(snapshot()));priorStep=g.stepNumber}
       if(observeHands)data.hands.push({...structuredClone(snapshot()),presses:[...w.hands.presses]});
       if(stop==='decision'&&g.pending?.actor==='You')break;
       if(stop==='open'&&w.ui.helpOpen||stop==='close'&&!w.ui.helpOpen||stop==='down'&&!w.ui.watchUp)break;
     }
     const submitted=draws;
     await new Promise((resolve,reject)=>{const limit=performance.now()+45000;
       function frame(){if(draws>submitted)resolve();else if(performance.now()>limit)reject(Error('no GL draw'));else requestAnimationFrame(frame)}requestAnimationFrame(frame)});
     data.frames.push([before,w.tick,draws,performance.now()]);
     data.cues=structuredClone(w.sound.events.filter(e=>targets.includes(e.id)));
     return snapshot();
   };
   window.observe={data,hashes,snapshot,advance};
 },{files,targets});
 await page.goto(server.address+'?seed=16356&w=800&h=450');
 await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
 await page.locator('#sit').click();
 await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
 let state=await snapshot('seat');
 const step=async(n=1,stop='',observeHands=false)=>{
   if(Date.now()>deadline)throw Error('visit cutoff');
   state=await page.evaluate(opts=>window.observe.advance(opts),{n,stop,observeHands});
   return state;
 };
 const key=async(k,watch=false)=>{
   console.log(stamp(),'key',k,state.tick);
   await page.keyboard.down(k);await step(1,'',watch);await page.keyboard.up(k);await step(1,'',watch);
 };
 const walk=async(target,decision=false)=>{
   let block=Math.floor(state.tick/500);
   while(state.tick<target&&!(decision&&state.pending?.actor==='You')){
     await step(Math.min(12,target-state.tick),decision?'decision':'');
     if(Math.floor(state.tick/500)!==block){block=Math.floor(state.tick/500);console.log(stamp(),'travel',state.tick,state.stage);report.trace=await read();save()}
   }
 };
 const until=async(stop,ok,limit=140)=>{
   for(let i=0;i<limit&&!ok();i++)await step(1,stop,true);
   assert(ok(),stop+' not reached at '+state.tick);
 };
 await step();await walk(3569);
 if(state.pending?.what!=='ante'||state.pending.actor!=='You')await walk(4300,true);
 assert.equal(state.pending?.what,'ante');assert.equal(state.pending.actor,'You');
 await snapshot('ante');await key('a');
 for(let i=0;i<60&&state.pending?.what==='ante'&&state.pending.actor==='You';i++)await step();
 await walk(6600,true);
 assert.equal(state.pending?.what,'turn');assert.equal(state.pending.actor,'You');assert.equal(state.round,'before_draw');
 const first=await snapshot('first-turn');
 await key('w',true);
 await until('',()=>state.up);
 for(let i=0;i<4;i++)await step(12,'',true);
 await key('h',true);await until('open',()=>state.help);
 const open=state.since;assert.equal(open,state.tick-1);
 for(let i=0;i<20;i++)await step(1,'',true);
 await snapshot('01-help',true);
 await key('h',true);await until('close',()=>!state.help);
 const close=state.since;assert.equal(close,state.tick-1);
 report.contacts={open,close};await snapshot('closing-contact');
 for(let i=0;i<20;i++)await step(1,'',true);
 assert.equal(state.tick-close,21);await key('w',true);
 await until('down',()=>!state.up);
 await snapshot('first-down');
 for(let i=0;i<4;i++)await step(12,'',true);
 const down=await snapshot('02-lowered',true);
 report.trace=await read();save();
 assert.equal(down.help,false);assert.equal(down.up,false);assert.equal(down.step,first.step);
 assert.equal(down.pending?.actor,'You');assert.equal(down.pending.what,'turn');
 await key('b');
 for(let count=0;count<16&&state.tick<18000;count++){
   const last=state.step;
   for(let i=0;i<60&&last===state.step&&state.pending?.actor==='You';i++)await step();
   await walk(18000,true);
   const p=state.pending;
   if(state.hand>first.hand||state.stage==='over'||state.tick>=18000)break;
   if(p?.actor!=='You')break;
   if(p.what==='draw'){
     await snapshot('03-draw',true);await key('d');
   }else if(p.what==='turn')await key(state.call>0?'a':'Space');
   else if(p.what==='show')await key('s');
   else break;
 }
 await snapshot('04-table',true);
}catch(error){report.failure=String(error.stack);console.error(error);process.exitCode=1}
finally{
 try{
   report.trace=await read();const t=report.trace;
   const cues=t.cues?.filter(x=>x.action==='play')??[];
   report.matches=cues.map((c,i)=>({cue:c,starts:t.starts.filter(s=>s.identity?.id===c.id&&s.identity.take===c.take&&s.tick>=c.tick&&s.tick<(cues.slice(i+1).find(n=>n.id===c.id&&n.take===c.take)?.tick??Infinity))}));
   report.summary={keys:t.keys.filter(k=>k.type==='keydown'),moves:t.events.flatMap(e=>e.rows).filter(r=>['move','pot_pushed','hand_ended'].includes(r.kind)),
     cues:report.matches,spoken:t.speeches,missing:server.missing};
   console.log(JSON.stringify(report.summary));
   const taps=report.matches.filter(m=>m.cue.id==='watch.button');
   const starts=t.starts.filter(s=>s.identity?.id==='watch.button');
   const w=report.summary.keys.filter(k=>k.code==='KeyW');
   report.checks={
     liveInput:t.keys.every(k=>k.trusted)&&t.clicks.some(c=>c.trusted),
     w21:w.length===2&&w[1].tick===report.contacts?.close+21,
     sameTurn:t.hands.length>0&&t.hands.every(h=>h.step===t.hands[0].step&&h.pending?.actor==='You'&&h.pending.what==='turn'),
     lowered:report.snapshots.some(s=>s.label==='02-lowered'&&!s.help&&!s.up),
     contacts:taps.length===2&&taps[0].cue.tick===report.contacts?.open&&taps[1].cue.tick===report.contacts?.close,
     native:starts.length===2&&taps.length===2&&taps.every(m=>m.starts.length===1&&m.starts[0].offset===0&&m.starts[0].state==='running'),
     bet:report.summary.moves.some(m=>m.seat==='You'&&['bet','raise'].includes(m.move)&&m.dollars>0),
     draw:report.snapshots.some(s=>s.label==='03-draw'),payout:report.summary.moves.some(m=>m.kind==='pot_pushed'),
     next:report.snapshots.some(s=>s.hand===2&&s.pending?.what==='ante'&&s.pending.actor==='You')
   };
   console.log(report.checks);
   if(Object.entries(report.checks).some(([k,v])=>!v&&!['payout','next'].includes(k)))process.exitCode=1;
 }catch(e){console.error(e);process.exitCode=1}
 report.ended=stamp();save();await qa.close();await server.close();
 console.log(stamp(),'visit exit',process.exitCode??0,git('status','--porcelain'));
}
