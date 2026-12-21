// B16020 #2. One P visit. Watch glass only: no command to toggle Help.
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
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
let session,page,cdp,stage='launch',bad=false;
function check(name,value){log('check',{name,pass:!!value});if(!value)bad=true}

const counts={navigation:0},inputs=[];
let pid;
const stop=setTimeout(()=>{log('guard',{stage});if(pid)try{process.kill(-pid,'SIGKILL')}catch{};process.exit(124)},213000);

const ts=createRequire(resolve('package.json'))('tsx/cjs/api').require;
const read=name=>ts('./src/hands/'+name+'.ts',resolve('package.json'));
const {watchButton}=read('watch-seat'),{handPoints}=read('skeleton'),{rot,add,dist}=read('math');
const center=w=>add(w.p,rot(w.q,watchButton(w).at));
const sources=[],presses=[],moves=[],files=[];
let inspector=false;
const probe=async(label)=>{
 try{
  const {result:p}=await cdp.send('Runtime.evaluate',{expression:'AudioBufferSourceNode.prototype'});
  const {objects}=await cdp.send('Runtime.queryObjects',{prototypeObjectId:p.objectId});
  const {result}=await cdp.send('Runtime.callFunctionOn',{objectId:objects.objectId,returnByValue:true,functionDeclaration:String(function(){
   return Array.from(this).filter(n=>n.buffer&&!n.loop).map(n=>({duration:n.buffer.duration,time:n.context.currentTime,running:n.context.state==='running'}));
  })});
  log(label+'-passive',{inspector,created:sources.length,buffered:result.value});
 }catch{log('native-unavailable',label)}
};
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
const step=async(n,until='')=>{
 const result=await page.evaluate(({n,until})=>{
   const v=window.vrPoker,press=[],moves=[],lines=[];let w=v.step(0);
   for(let i=0;i<n&&!w.game.over;i++){
    if(until==='ante'&&w.game.pending?.actor==='You')break;
    if(until==='line'&&w.talk.speaking.some(x=>x.lineId==='B11.05'))break;
    w=v.step(1);
    const h=w.hands;
    if(h.moves.length)moves.push({tick:w.tick,actions:h.moves.map(m=>m.do)});
    if(w.talk.started?.length)lines.push({tick:w.tick,ids:w.talk.started.map(l=>l.lineId)});
    if(h.presses.length){
     press.push({tick:w.tick,keys:h.presses.slice(),touch:h.more?.watch?.touching,help:w.ui.helpOpen,left:h.left.wrist,right:h.right});
     if(until==='press')break;
    }
   }
   return {tick:w.tick,press,moves,lines,help:w.ui.helpOpen};
 },{n,until});
 for(const entry of result.press){
   const h=entry.right,tip=handPoints('right',h.wrist,h.pinch,h.curl).tips[1],dial=center(entry.left);
   Object.assign(entry,{tip,dial,tipGapMm:dist(tip,dial)*1000});presses.push(entry);
 }
 moves.push(...result.moves);log('step',result);return result;
};
const snap=async(label)=>{
 const s=await page.evaluate(()=>{
  const v=window.vrPoker,w=v.state(),g=w.game.view,h=w.hands;
  return {tick:w.tick,help:w.ui.helpOpen,up:w.ui.watchUp,seated:v.seated(),auto:h.autoplay,held:[h.left.holds,h.right.holds],
   wrist:h.left.wrist,actor:w.game.pending?.actor,what:w.game.pending?.what,hand:g.handNumber,pot:g.potDollars,
   cash:Object.fromEntries(Object.entries(g.seats).map(([k,x])=>[k,x.dollars])),visible:document.visibilityState,focused:document.hasFocus(),
   speaking:w.talk.speaking.map(l=>l.lineId),events:v.events().filter(e=>['watch.button','B11.05'].includes(e.id))};
 });
 for(const row of s.events)if(row.action==='play')row.listed=items[row.id]?.pieces[row.take]?.seconds;
 log(label,s);return s;
};
const still=async(label)=>{
 await frame();const s=await snap(label);
 try{
   const b=await page.screenshot({path:out+label+'.png',timeout:34000});
   const row={label,tick:s.tick,w:b.readUInt32BE(16),h:b.readUInt32BE(20),sha:createHash('sha256').update(b).digest('hex')};
   files.push(row);log('png',row);
 }catch(e){log('png-failure',{label,kind:e.name});bad=true}
 return s;
};
const aim=async()=>{
 const wrist=await page.evaluate(()=>window.vrPoker.state().hands.left.wrist);
 const pos=await page.evaluate(point=>{
  const b=document.querySelector('#view').getBoundingClientRect(),s=window.vrPoker.mouseAt(point);
  if(!s||s.some(k=>Math.abs(k)>=1))return null;
  return {point,s,x:b.left+(1+s[0])*b.width/2,y:b.top+(1-s[1])*b.height/2};
 },center(wrist));
 log('aim',pos);if(!pos)throw Error('outside');
 await page.mouse.move(pos.x,pos.y);await step(10);
};
const release=async(label)=>{
 stage=label;const before=sources.length;
 await page.mouse.up();
 const result=await step(155,'press');
 await frame();const s=await snap(label+'-after-release');
 log('native-window',{label,before,after:sources.length});
 await probe(label);
 check(label+'-touch',result.press.length===1&&result.press[0].touch==='watch'&&result.press[0].keys.join(',')==='watch.help');
 return s;
};
try{
  if(new URL(origin).hostname!=='127.0.0.1')throw Error('origin');
  session=await launch({width:1024,height:576,frameLimit:true});page=session.page;page.setDefaultTimeout(30000);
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

      window.reportSeatInput({type,trusted:e.isTrusted,key:e.code,x:e.clientX,y:e.clientY,control:e.target.id||e.target.tagName,
        tick:window.vrPoker?.info?.()?.game?.tick});
    },{capture:true,passive:true});
  });


  try{
   cdp.on('WebAudio.audioNodeCreated',({node})=>{if(/BufferSource/.test(node.nodeType)){const record={ms:Date.now()-t,stage};sources.push(record);log('native-source',record)}});
   await cdp.send('WebAudio.enable');inspector=true;
  }catch{log('inspector-unavailable',true)}
  stage='opening';
  await page.goto(host.address+'?seed=1987&w=1024&h=576&stats=1',{waitUntil:'load'});
  await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  check('loopback',local(page.url()));await page.locator('#sit').click();
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  await step(5000,'ante');
  const start=await snap('ante');check('live',start.seated&&!start.auto&&start.what==='ante'&&start.actor==='You');
  stage='raise';
  await page.keyboard.down('KeyW');await step(3);await page.keyboard.up('KeyW');await step(120);
  await aim();
  const closed=await still('01-raised');
  check('raised',closed.up&&!closed.help&&closed.held.every(v=>v===null));
  if(!closed.up)throw Error('unavailable');
  stage='control';await page.mouse.down();await step(90);
  const held=await still('02-pointer-held');
  check('no-down-toggle',!held.help&&presses.length===0&&!held.events.length);
  await probe('control');
  const opened=await release('open');
  await step(105);await step(410,'line');
  const readout=await still('03-help');
  check('open',opened.help&&readout.help);
  if(!readout.help)throw Error('not-open');
  await step(70);await aim();await page.mouse.down();
  const shut=await release('close');
  await step(155);
  const end=await still('04-reclosed');
  check('close',!shut.help&&!end.help&&end.up);
  const button=end.events.filter(r=>r.id==='watch.button'&&r.action==='play');
  check('sound-pairs',button.length===2&&presses.length===2&&button.every((b,i)=>b.tick+1===presses[i].tick&&dist(b.at,presses[i].left.p)<.00001));
  check('sal-once',end.events.filter(e=>e.id==='B11.05'&&e.action==='play').length===1);
  check('unchanged',!moves.length&&end.seated&&!end.auto&&end.what===start.what&&end.actor===start.actor&&end.hand===start.hand&&end.pot===start.pot&&JSON.stringify(end.cash)===JSON.stringify(start.cash));
  check('trusted',inputs.every(x=>x.trusted)&&inputs.filter(x=>x.type==='keydown').map(x=>x.key).join(',')==='KeyW'&&inputs.filter(x=>x.type==='pointerup'&&x.control==='view').length===2);
  check('stills',files.length===4);check('same-tab',counts.navigation===1&&local(page.url()));
  stage='done';
}catch(e){bad=true;log('failure',{stage,kind:e.name})}
finally{
  if(session)await session.close().catch(()=>{bad=true});
  net.missing=host.missing.length;await host.close();log('network',net);
  check('local-requests',net.sameOrigin>0&&!net.external&&!net.websockets&&!net.badStatus&&!net.missing&&!net.errors&&!net.failed&&!net.redirects);
  log('finish',{stage,bad});clearTimeout(stop);if(bad)process.exitCode=2;
}
