// One stepped desktop seat, farewell and second seat. No game writes, audio overrides or sample reads.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base=fileURLToPath(new URL('.',import.meta.url)),out=base+'observed/';
const {serveDirs}=await import(resolve('tools/lib/frozen.mjs'));
const {launch}=await import(resolve('tools/lib/browser.mjs'));
const expected=fs.readFileSync('CREDITS.md','utf8').split('## Music')[1].split('## Everything else')[0].split('\n').filter(x=>x.startsWith('- ')).map(x=>x.slice(2));
const t=Date.now(), net={sameOrigin:0,external:0,localData:0,failed:0,badStatus:0,redirects:0,websockets:0,errors:0,missing:0};
fs.mkdirSync(out);
const log=(type,data)=>{const s=JSON.stringify({ms:Date.now()-t,type,data});fs.appendFileSync(out+'trace.jsonl',s+'\n');console.log(s)};
const host=await serveDirs(['out/work/play/site']),origin=new URL(host.address).origin;
let session,page,cdp,stage='launch',bad=false,old,fresh;
function check(name,value){log('check',{name,pass:!!value});if(!value)bad=true}
const observe=async(label,prior)=>{
  // Query only existing native source instances; hold no reference on the page's globals.
  try {
    const {result:p}=await cdp.send('Runtime.evaluate',{expression:'AudioBufferSourceNode.prototype'});
    const {objects}=await cdp.send('Runtime.queryObjects',{prototypeObjectId:p.objectId});
    const r=await cdp.send('Runtime.callFunctionOn',{objectId:objects.objectId,arguments:prior?[{objectId:prior}]:[],
      functionDeclaration:String(function(earlier){
        const nodes=Array.from(this).filter(n=>n.loop&&n.buffer&&!earlier?.nodes.includes(n));
        const ended=new Set();
        for(const n of nodes)n.addEventListener('ended',()=>ended.add(n),{once:true,passive:true});
        return {nodes,ended};
      })});
    if(r.exceptionDetails||!r.result.objectId)throw Error();
    return r.result.objectId;
  }catch{log('diagnostic-unavailable',label);return null}
};
const probe=async(label,id)=>{
  if(!id)return null;
  try{
    const r=await cdp.send('Runtime.callFunctionOn',{objectId:id,returnByValue:true,functionDeclaration:String(function(){
      return {loops:this.nodes.length,ended:this.ended.size,runningContext:this.nodes.filter(n=>n.context.state==='running').length,
        clock:this.nodes[0]?.context.currentTime??null};
    })});
    if(!r.result.value)throw Error();
    log(label,r.result.value);return r.result.value;
  }catch{log('diagnostic-unavailable',label);return null}
};
const snap=async label=>{
  const s=await page.evaluate(()=>{
    const v=window.vrPoker,w=v.state(),g=w.game.view,d=document.querySelector('#credits-box'),n=document.querySelector('#note');
    const events=v.events(),loops=events.filter(e=>e.action==='play'&&e.loop&&e.id.startsWith('bed.'));
    return {tick:w.tick,night:g?.nightNumber,played:w.talk?.memory?.nightsPlayed,over:w.game.over,ended:g?.nightOver,reason:g?.nightEndReason,
      actor:w.game.pending?.actor,what:w.game.pending?.what,help:w.ui.helpOpen,watch:w.ui.watchUp,hold:w.ui.hold,auto:w.hands.autoplay,
      seated:v.seated(),state:document.body.dataset.page,dialog:d.open,focus:document.activeElement?.id||document.activeElement?.className||'body',
      visible:document.visibilityState,focused:document.hasFocus(),events:events.length,loops:loops.length,
      speaking:w.talk.speaking.map(x=>x.lineId),farewells:events.filter(e=>e.action==='play'&&e.kind==='line'&&e.id.startsWith('E9.')).map(e=>[e.tick,e.id]),
      noteShown:n.getClientRects().length>0,playing:n.textContent.match(/playing (\d+)/)?.[1]??null,draws:v.stats().calls};
  });
  log(label,s);return s;
};
const frame=()=>page.evaluate(async()=>{
  const gl=document.querySelector('#view').getContext('webgl2');
  for(let i=0;i<2;i++){if(!gl||gl.isContextLost())throw Error('context lost');gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(requestAnimationFrame)}
});
const shot=async label=>{
  await frame();const s=await snap(label);
  const b=await page.screenshot({path:out+label+'.png',timeout:15000});
  log('png',{label,w:b.readUInt32BE(16),h:b.readUInt32BE(20),sha:createHash('sha256').update(b).digest('hex')});
  return s;
};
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
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  session=await launch({width:1280,height:960,frameLimit:true});page=session.page;page.setDefaultTimeout(35000);
  cdp=await session.context.newCDPSession(page);
  const local=u=>new URL(u).origin===origin;
  session.context.on('request',r=>{if(local(r.url()))net.sameOrigin++;else if(/^(data:|about:)/.test(r.url()))net.localData++;else net.external++;if(r.redirectedFrom())net.redirects++});
  session.context.on('requestfailed',()=>net.failed++);session.context.on('response',r=>{if(r.status()>=400)net.badStatus++});
  page.on('websocket',()=>net.websockets++);page.on('pageerror',()=>net.errors++);
  await session.context.route('**/*',r=>local(r.request().url())||/^(data:|about:)/.test(r.request().url())?r.continue():r.abort());
  await page.exposeFunction('reportSeatInput',x=>log('input',x));
  await page.addInitScript(()=>{
    for(const type of ['keydown','keyup','click','pointerdown','pointerup'])document.addEventListener(type,e=>{
      if(e.code&&!['KeyW','KeyH','KeyL'].includes(e.code))return;
      window.reportSeatInput({type,trusted:e.isTrusted,key:e.code,control:e.target.id||e.target.tagName,
        tick:window.vrPoker?.info?.()?.game?.tick,inside:e.target.id==='credits-box'?((b)=>e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom)(e.target.getBoundingClientRect()):undefined});
    },{capture:true,passive:true});
  });
  stage='first-seat';
  await page.goto(host.address+'?seed=1987&stats=1',{waitUntil:'load'});
  await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  check('loopback',local(page.url()));await sit();
  const first=await shot('first');check('fresh-live',!first.auto&&first.seated&&!first.over);
  await step(5000,'ante');await frame();const ante=await snap('ante');
  check('ante',ante.what==='ante'&&ante.actor==='You');
  old=await observe('old');const start=await probe('old-before',old);
  stage='watch';await key('KeyW',3);await step(60);await key('KeyH',3);await step(90);
  check('help',(await shot('help')).help);
  stage='leave';const held=await key('KeyL',132);
  log('leave-to-goodbye',await step(1300,'bye'));
  const bye=await shot('farewell');check('farewell',bye.ended&&!bye.over&&bye.seated&&bye.reason==='left');
  if(!bye.ended)throw Error('leave');
  log('farewell-end',await step(3600,'over'));
  await page.waitForFunction(()=>!window.vrPoker.seated()&&document.body.dataset.page==='first');
  const lobby=await shot('returned');check('left',lobby.over&&!lobby.seated&&lobby.focus==='sit');
  await probe('old-returned',old);
  stage='credits';await page.locator('#credits-open').click();
  await page.locator('#credits-box').waitFor({state:'visible'});
  const credit=await page.evaluate(expected=>{
    const d=document.querySelector('#credits-box'),rect=d.getBoundingClientRect(),p=Array.from(d.querySelectorAll('p')),text=p.map(x=>x.textContent);
    const rows=text.filter(x=>x.includes('Kevin MacLeod'));
    return {count:rows.length,parity:JSON.stringify(rows)===JSON.stringify(expected),last:p.at(-1).getBoundingClientRect().bottom<=rect.bottom,
      inside:d.contains(document.activeElement),x:Math.ceil(rect.left+8),y:Math.floor(rect.top+rect.height/2),outX:Math.floor(rect.left-20)};
  },expected);
  log('credit',credit);check('music',credit.parity&&credit.count===5&&credit.inside);
  await shot('credits');
  if(!credit.last){await page.locator('#credits-box p').last().scrollIntoViewIfNeeded();await shot('footer')}
  await page.mouse.click(credit.x,credit.y);
  const padded=await snap('padded');check('padding',padded.dialog&&!padded.seated);
  if(padded.dialog)await page.mouse.click(credit.outX,credit.y);
  const closed=await shot('dismissed');
  check('backdrop-focus',!closed.dialog&&closed.focus==='credits-open');
  check('no-leak',[padded,closed].every(x=>x.over&&!x.seated&&x.tick===lobby.tick&&x.events===lobby.events));
  const ended=await probe('old-before-resit',old);
  if(closed.dialog||closed.seated)throw Error('dialog');
  stage='second-seat';await sit();
  const next=await shot('second');
  await step(24);await frame();const later=await snap('second-later');
  fresh=await observe('fresh',old);
  const now=await probe('new-before',fresh);
  await frame();const after=await probe('new-after',fresh);
  await probe('old-after-resit',old);
  check('night-2',next.seated&&!next.over&&!next.auto&&(next.night===2||next.played===1)&&later.tick>next.tick);
  check('old-ended',start?.loops>0&&start.ended===0&&ended?.ended===start.loops);
  check('new-running',!!old&&now?.loops>0&&after?.ended===0&&after.runningContext===after.loops&&after.clock>now.clock&&Number(later.playing)>0);
  stage='done';
}catch(e){
  bad=true;log('failure',{stage,kind:e.name});
  if(page)await page.screenshot({path:out+'partial.png',timeout:10000}).catch(()=>{});
}finally{
  if(session)await session.close().catch(()=>{bad=true});
  net.missing=host.missing.length;await host.close();log('network',net);
  check('local-requests',net.sameOrigin>0&&!net.external&&!net.websockets&&!net.badStatus&&!net.missing&&!net.errors);
  log('finish',{stage,bad});if(bad)process.exitCode=2;
}
