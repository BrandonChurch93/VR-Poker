// B16009 #2. Passive native source identity across one same-tab transition.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';


const base=fileURLToPath(new URL('.',import.meta.url)),out=base+'observed/';
const {serveDirs}=await import(resolve('tools/lib/frozen.mjs'));
const {launch}=await import(resolve('tools/lib/browser.mjs'));

const items=JSON.parse(fs.readFileSync('public/audio/manifest.json')).items;
const t=Date.now(), net={sameOrigin:0,external:0,localData:0,failed:0,badStatus:0,redirects:0,websockets:0,errors:0,missing:0};
fs.mkdirSync(out);
const log=(type,data)=>{const s=JSON.stringify({ms:Date.now()-t,type,data});fs.appendFileSync(out+'trace.jsonl',s+'\n');console.log(s)};
const host=await serveDirs(['out/work/play/site']),origin=new URL(host.address).origin;
let session,page,cdp,stage='launch',bad=false,old,fresh;
function check(name,value){log('check',{name,pass:!!value});if(!value)bad=true}

const counts={navigation:0},inputs=[];
let pid;
const stop=setTimeout(()=>{log('guard',{stage});if(pid)try{process.kill(-pid,'SIGKILL')}catch{};process.exit(124)},180000);
async function call(id,fn,refs=[],value=true){
 const r=await cdp.send('Runtime.callFunctionOn',{objectId:id,functionDeclaration:fn.toString(),arguments:refs.map(objectId=>({objectId})),returnByValue:value});
 if(r.exceptionDetails)throw Error('probe');
 return value?r.result.value:r.result.objectId;
}
async function capture(refs=[]){
 const {result:p}=await cdp.send('Runtime.evaluate',{expression:'AudioBufferSourceNode.prototype'});
 const {objects}=await cdp.send('Runtime.queryObjects',{prototypeObjectId:p.objectId});
 return call(objects.objectId,function(...prior){
   const buffered=Array.from(this).filter(n=>n.buffer);
   const nodes=buffered.filter(n=>prior.every(g=>!g.nodes.includes(n)));
   const contexts=Array.from(new Set(nodes.map(n=>n.context)));
   const ended=new Map();
   for(const n of nodes)n.addEventListener('ended',()=>ended.set(n,n.context.currentTime),{once:true,passive:true});
   return {nodes,contexts,ended,buffered};
 },refs,false);
}
async function probe(label,id,refs=[]){
 const data=await call(id,function(...prior){
   return {buffered:this.buffered.length,totalLoops:this.buffered.filter(n=>n.loop).length,
     shared:prior.map(g=>this.nodes.filter(n=>g.nodes.includes(n)).length),
     contexts:this.contexts.map(c=>({prior:prior.map(g=>g.contexts.indexOf(c)),running:c.state==='running',time:c.currentTime})),
     nodes:this.nodes.map(n=>({context:this.contexts.indexOf(n.context),loop:n.loop,duration:n.buffer?.duration,
       start:n.loopStart,end:n.loopEnd,ended:this.ended.get(n)??null}))};
 },refs);
 log(label,data);return data;
}
async function snap(label){
 const s=await page.evaluate(()=>{
   const v=window.vrPoker,w=v.state(),g=w.game.view,rows=v.events().filter(x=>x.action==='play');
   return {tick:w.tick,night:g?.nightNumber,played:w.talk?.memory?.nightsPlayed,over:w.game.over,reason:g?.nightEndReason,
    watch:w.ui.watchUp,help:w.ui.helpOpen,auto:w.hands.autoplay,seated:v.seated(),state:document.body.dataset.page,
    visible:document.visibilityState,focused:document.hasFocus(),focus:document.activeElement?.id||'body',
    playing:document.querySelector('#note').textContent.match(/playing (\d+)/)?.[1]??null,
    speaking:w.talk.speaking.map(x=>x.lineId),bed:rows.filter(x=>x.loop&&x.id.startsWith('bed.')).map(x=>x.id),
    lines:rows.filter(x=>x.kind==='line').map(x=>({id:x.id,tick:x.tick,silent:!!x.silent}))};
 });
 log(label,s);return s;
}
function match(label,s,p){
 const beds=['bed.fan_motor','bed.neon','bed.room_tone','bed.street'];
 const loops=p.nodes.filter(n=>n.loop),remaining=loops.slice();
 const signatures=beds.map(id=>items[id].pieces[0]);
 for(const r of signatures){
   const i=remaining.findIndex(n=>Math.abs(n.duration-r.seconds)<.002&&Math.abs(n.start-r.loop.start)<.002&&Math.abs(n.end-r.loop.end)<.002);
   if(i>=0)remaining.splice(i,1);
 }
 const voices=s.lines.filter(l=>!l.silent&&s.speaking.includes(l.id)).map(l=>{
   const durations=items[l.id]?.pieces.map(x=>x.seconds)||[];
   return {id:l.id,durations,candidates:p.nodes.map((n,i)=>!n.loop&&durations.some(x=>Math.abs(x-n.duration)<.002)?i:null).filter(i=>i!==null)};
 });
 log(label+'-voice-candidates',voices);
 check(label+'-bed-rows',JSON.stringify(s.bed.slice().sort())===JSON.stringify(beds));
 check(label+'-native-loop-set',loops.length===4&&!remaining.length&&loops.every(n=>n.ended===null));
 check(label+'-one-running-context',p.contexts.length===1&&p.contexts[0].running&&Number(s.playing)>=4);
 check(label+'-line-duration-candidate',voices.some(v=>v.candidates.length===1));
}
const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
const step=(n,until='')=>page.evaluate(({n,until})=>{
  const v=window.vrPoker;let w=v.step(0),touch=null,pressed=null;
  for(let i=0;i<n;i++){
    if(until==='ante'&&w.game.pending?.actor==='You')break;
    if(until==='bye'&&w.game.view?.nightOver&&!w.game.over&&w.talk.speaking.some(l=>l.lineId.startsWith('E9.')))break;
    if(w.game.over)break;
    w=v.step(1);
    if(!touch&&w.ui.hold?.item==='leave')touch={...w.ui.hold,tick:w.tick};
    if(w.hands.presses.includes('watch.leave'))pressed=w.tick;
  }
  return {tick:w.tick,touch,pressed,ended:w.game.view?.nightOver,over:w.game.over};
},{n,until});
const key=async(code,n)=>{await page.keyboard.down(code);const data=await step(n);await page.keyboard.up(code);await step(1);log(code,data);return data};
const sit=async()=>{
  await page.locator('#sit').click();
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  await step(6);
};

try{
  if(new URL(origin).hostname!=='127.0.0.1')throw Error('origin');
  session=await launch({width:1152,height:800,frameLimit:true});page=session.page;page.setDefaultTimeout(30000);
  const proc=await session.browser.newBrowserCDPSession();
  pid=(await proc.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='browser')?.id;
  if(!pid)throw Error('pid');
  log('browser',{pid});await proc.detach();
  page.on('framenavigated',f=>{if(f===page.mainFrame())counts.navigation++});
  cdp=await session.context.newCDPSession(page);
  const local=u=>new URL(u).origin===origin;
  session.context.on('request',r=>{if(local(r.url()))net.sameOrigin++;else if(/^(data:|about:)/.test(r.url()))net.localData++;else net.external++;if(r.redirectedFrom())net.redirects++});
  session.context.on('requestfailed',()=>net.failed++);session.context.on('response',r=>{if(r.status()>=400)net.badStatus++});
  page.on('websocket',()=>net.websockets++);page.on('pageerror',()=>net.errors++);
  await session.context.route('**/*',r=>local(r.request().url())||/^(data:|about:)/.test(r.request().url())?r.continue():r.abort());
  await page.exposeFunction('reportSeatInput',x=>{inputs.push(x);log('input',x)});
  await page.addInitScript(()=>{
    for(const type of ['keydown','keyup','click','pointerdown','pointerup'])document.addEventListener(type,e=>{
      if(e.code&&!['KeyW','KeyH','KeyL'].includes(e.code))return;
      window.reportSeatInput({type,trusted:e.isTrusted,key:e.code,control:e.target.id||e.target.tagName,
        tick:window.vrPoker?.info?.()?.game?.tick});
    },{capture:true,passive:true});
  });

  stage='opening';
  await page.goto(host.address+'?seed=1987&w=640&h=360&stats=1',{waitUntil:'load'});
  await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  check('loopback',local(page.url()));
  await sit();await frame();
  const first=await snap('opening');
  old=await capture();
  const a=await probe('original',old);
  check('first-live',first.seated&&!first.auto&&!first.over&&first.night===1);
  match('opening',first,a);
  stage='early-leave';
  await key('KeyW',3);await step(60);await key('KeyH',3);await step(90);
  const help=await snap('help');check('help',help.watch&&help.help);
  const held=await key('KeyL',132);check('pressed',held.pressed!==null);
  if(!held.ended)throw Error('early-leave');
  log('exit',await step(3600,'over'));
  await page.waitForFunction(()=>!window.vrPoker.seated()&&document.body.dataset.page==='first');
  const lobby=await snap('lobby');
  check('left',!lobby.seated&&lobby.over&&lobby.reason==='left');
  await probe('prior-at-lobby',old);
  const interim=await capture([old]);const b=await probe('lobby-other',interim,[old]);
  check('no-extra-loops-at-lobby',!b.nodes.some(n=>n.loop));
  stage='reentry';
  await sit();await frame();
  const second=await snap('reentry');
  fresh=await capture([old,interim]);
  const c=await probe('new',fresh,[old,interim]);
  match('reentry',second,c);
  await step(18);await frame();
  const later=await snap('later');
  const d=await probe('new-later',fresh,[old,interim]),end=await probe('prior-later',old);
  const extra=await capture([old,interim,fresh]);const e=await probe('additional',extra,[old,interim,fresh]);
  check('old-ended',end.nodes.length>0&&end.nodes.every(n=>n.ended!==null));
  check('sources-disjoint',!c.shared.some(Boolean)&&c.nodes.length>0);
  check('same-context-advancing',d.contexts.length===1&&d.contexts[0].prior[0]===0&&d.contexts[0].running&&d.contexts[0].time>c.contexts[0].time&&c.contexts[0].time>a.contexts[0].time);
  check('one-new-loop-set',!e.nodes.some(n=>n.loop)&&d.nodes.filter(n=>n.loop&&n.ended===null).length===4&&Number(later.playing)>=4);
  check('second-live',second.seated&&!second.auto&&!second.over&&(second.night===2||second.played===1)&&later.tick>second.tick);
  log('counts',counts);
  check('same-document',counts.navigation===1&&local(page.url()));
  check('trusted',inputs.every(x=>x.trusted)&&inputs.filter(x=>x.type==='click'&&x.control==='sit').length===2&&inputs.filter(x=>x.type==='keydown').map(x=>x.key).join(',')==='KeyW,KeyH,KeyL');
  stage='done';
}catch(e){bad=true;log('failure',{stage,kind:e.name})}
finally{
  if(session)await session.close().catch(()=>{bad=true});
  net.missing=host.missing.length;await host.close();log('network',net);
  check('local-requests',net.sameOrigin>0&&!net.external&&!net.websockets&&!net.badStatus&&!net.missing&&!net.errors&&!net.failed&&!net.redirects);
  log('finish',{stage,bad});clearTimeout(stop);if(bad)process.exitCode=2;
}
