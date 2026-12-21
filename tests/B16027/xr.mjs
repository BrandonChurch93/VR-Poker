// B16027. External stereo headset simulation only. No game or Web Audio patch.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const out=fileURLToPath(new URL('./xr/',import.meta.url));
fs.mkdirSync(out);
const t=Date.now(),sha=b=>createHash('sha256').update(b).digest('hex');
const log=(type,data)=>{const s=JSON.stringify({ms:Date.now()-t,type,data});fs.appendFileSync(out+'trace.jsonl',s+'\n');console.log(s)};
let stage='bundle',bad=false,host,session,cdp,page,pid;
const check=(name,x)=>{log('check',{name,pass:!!x});if(!x)bad=true;return x};
const net={same:0,external:0,localData:0,errors:0,failed:0,badStatus:0,redirects:0,sockets:0,missing:0};
const guard=setTimeout(()=>{log('guard',{stage});if(pid)try{process.kill(-pid,'SIGKILL')}catch{}process.exit(124)},272000);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const call=async(id,fn,refs=[],value=true)=>{
 const r=await cdp.send('Runtime.callFunctionOn',{objectId:id,functionDeclaration:fn.toString(),arguments:refs.map(objectId=>({objectId})),returnByValue:value,awaitPromise:true});
 if(r.exceptionDetails){log('evaluation-fault',{kind:r.exceptionDetails.exception?.className,line:r.exceptionDetails.lineNumber});throw Error('native-probe')}
 return value?r.result.value:r.result.objectId;
};
const census=async()=>{
 const {result}=await cdp.send('Runtime.evaluate',{expression:'AudioBufferSourceNode.prototype'});
 return (await cdp.send('Runtime.queryObjects',{prototypeObjectId:result.objectId})).objects.objectId;
};
const state=async(pump=false)=>page.evaluate(pump=>{
 const e=window.__xr27;
 if(pump)e.pump.step();
 return e.snapshot();
},pump);
const still=async(label)=>{
 try{
  const r=await page.evaluate(async()=>{
    const e=window.__xr27,v=window.vrPoker;
    if(!v.headset.state().on||v.contextHold.state().lost)return null;
    const img=v.headset.still();e.pump.step();
    const url=await Promise.race([img,new Promise(r=>setTimeout(()=>r(null),9000))]);
    return url?{url,s:e.snapshot()}:null;
  });
  if(!r||!r.url.startsWith('data:image/png;base64,')){log('still-unavailable',label);return}
  const b=Buffer.from(r.url.split(',')[1],'base64');
  fs.writeFileSync(out+label+'.png',b,{flag:'wx'});
  log('png',{label,w:b.readUInt32BE(16),h:b.readUInt32BE(20),bytes:b.length,sha:sha(b),state:r.s});
 }catch(e){log('still-unavailable',{label,kind:e.name})}
};
try{
 const esbuild=createRequire(resolve('package.json'))('esbuild');
 const bundle=esbuild.buildSync({entryPoints:['tools/emulator/xr-emulator.ts'],bundle:true,write:false,format:'iife',globalName:'TestXR27',platform:'browser',target:'es2022',logLevel:'silent'}).outputFiles[0];
 log('harness',{esbuild:esbuild.version,bytes:bundle.contents.length,sha:sha(bundle.contents)});
 const {serveDirs}=await import(resolve('tools/lib/frozen.mjs'));
 const {launch}=await import(resolve('tools/lib/browser.mjs'));
 stage='launch';host=await serveDirs(['out/work/play/site']);
 const origin=new URL(host.address).origin,local=u=>new URL(u).origin===origin;
 if(new URL(origin).hostname!=='127.0.0.1')throw Error('origin');
 session=await launch({width:960,height:540,frameLimit:true});page=session.page;page.setDefaultTimeout(40000);
 const proc=await session.browser.newBrowserCDPSession();
 pid=(await proc.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='browser')?.id;
 if(!pid)throw Error('pid');
 log('browser',{pid});await proc.detach();
 cdp=await session.context.newCDPSession(page);
 session.context.on('request',r=>{if(local(r.url()))net.same++;else if(/^(data:|about:)/.test(r.url()))net.localData++;else net.external++;if(r.redirectedFrom())net.redirects++});
 session.context.on('requestfailed',()=>net.failed++);
 session.context.on('response',r=>{if(r.status()>=400)net.badStatus++});
 page.on('websocket',()=>net.sockets++);page.on('pageerror',e=>{net.errors++;log('page-error',{stage,kind:e.name})});
 await session.context.route('**/*',r=>local(r.request().url())||/^(data:|about:)/.test(r.request().url())?r.continue():r.abort());
 await page.exposeFunction('report27',(type,data)=>log(type,data));
 const setup=()=>{
   if(window!==top||location.hostname!=='127.0.0.1')return;
   const policy=document.featurePolicy??document.permissionsPolicy;
   const allowed=policy?.allowsFeature?.('xr-spatial-tracking');
   window.report27('policy',{secure:isSecureContext,allowed});
   if(!isSecureContext||allowed===false)return;
   const e=window.__xr27=TestXR27.installEmulator({expectContextLoss:true});
   e.device.primaryInputMode='controller';
   e.device.position.set(.4,1.55,-.3);e.device.quaternion.set(0,Math.sin(Math.PI/12),0,Math.cos(Math.PI/12));
   e.clicks=[];e.ended=false;e.session=null;
   document.addEventListener('click',ev=>{
     if(ev.target?.id==='sit'){e.clicks.push(ev.isTrusted);window.report27('sit',{trusted:ev.isTrusted})}
   },{capture:true,passive:true});
   document.addEventListener('visibilitychange',()=>window.report27('document',document.visibilityState),{passive:true});
   e.snapshot=()=>{
     const v=window.vrPoker,w=v?.state(),x=v?.headset.state(),s=e.device.activeSession;
     if(s&&!e.session){
      e.session=s;
      s.addEventListener('end',()=>{e.ended=true;window.report27('session-end',true)},{once:true});
      s.addEventListener('visibilitychange',()=>window.report27('xr-visibility',s.visibilityState));
     }
     return {now:performance.now(),page:document.body?.dataset.page,visible:document.visibilityState,focused:document.hasFocus(),
      same:!!s&&s===e.session,ended:e.ended,xrVisible:s?.visibilityState,on:x?.on,presenting:x?.presenting,head:!!x?.head,
      xrFrames:x?.frames,seat:!!x?.seat,live:v?.seated(),tick:w?.tick,auto:w?.hands?.autoplay,hold:v?.contextHold.state(),
      play:v?.events().length,speaking:w?.talk?.speaking?.map(l=>l.lineId),clicks:e.clicks.slice()};
   };
   window.report27('emulator',{version:e.version,profile:e.profile});
 };
 await page.addInitScript({content:bundle.text+'\n;('+setup.toString()+')();'});
 stage='lobby';
 await page.goto(host.address+'?seed=1987&w=640&h=360',{waitUntil:'domcontentloaded'});
 check('local',local(page.url()));
 const lobbyEnd=Date.now()+90000;
 let box;
 while(!box&&Date.now()<lobbyEnd){
  box=await page.evaluate(()=>{
   const e=window.__xr27;if(!e)throw Error('emulator absent');
   e.pump.step();
   const b=document.querySelector('#sit'),r=b?.getBoundingClientRect();
   return window.vrPoker&&b&&!b.disabled&&r.width>0&&r.height>0&&getComputedStyle(b).visibility!=='hidden'&&document.body.dataset.page==='first'?{x:r.left+r.width/2,y:r.top+r.height/2}:null;
  });
  if(!box)await delay(45);
 }
 if(!box)throw Error('lobby');
 log('before-click',await state());
 stage='sit';
 await page.mouse.click(box.x,box.y);
 const active=s=>s.live&&s.on&&s.presenting&&s.same&&!s.ended&&s.xrVisible==='visible'&&s.visible==='visible';
 let a;
 for(let i=0;i<180;i++){
   await delay(30);a=await state(true);
   if(i===0||i%16===15)log('seat-pump',a);
   if(a.live&&a.on&&a.head&&a.tick>0&&a.play>=4)break;
   if(a.ended||a.hold?.lost||a.live&&!a.on&&a.tick>12)break;
 }
 log('seated',a);
 if(!check('active-visible-xr',active(a)&&a.seat&&a.head&&!a.auto&&a.clicks.length===1&&a.clicks[0]&&a.hold.losses===0))throw Error('xr');
 stage='identity';
 const first=await census();
 const id=await call(first,function(){
  const nodes=Array.from(this).filter(n=>n.buffer);
  const context=nodes.find(n=>n.loop)?.context,ended=new Set();
  for(const n of nodes)n.addEventListener('ended',()=>ended.add(n),{once:true,passive:true});
  const e=window.__xr27;
  context?.addEventListener('statechange',()=>window.report27('audio-state',{now:performance.now(),state:context.state,time:context.currentTime}),{passive:true});
  const inspect=()=>({s:e.snapshot(),state:context?.state,time:context?.currentTime,loops:nodes.filter(n=>n.loop).length,
    contexts:new Set(nodes.map(n=>n.context)).size,endedLoops:nodes.filter(n=>n.loop&&ended.has(n)).length,ended:nodes.map(n=>ended.has(n))});
  return {nodes,context,ended,inspect};
 },[],false);
 const initial=await call(id,function(){return {...this.inspect(),durations:this.nodes.map(n=>n.buffer?.duration),lines:window.vrPoker.events().filter(x=>x.kind==='line'&&x.action==='play').map(x=>({id:x.id,tick:x.tick,silent:x.silent}))}});
 log('initial',initial);
 if(!check('original-running',active(initial.s)&&initial.contexts===1&&initial.state==='running'&&initial.loops===4&&!initial.endedLoops))throw Error('audio');
 stage='fault';
 const evidence=await call(id,async function(){
  const e=window.__xr27,s=e.session,gl=s.renderState.baseLayer.context,canvas=gl.canvas;
  const ext=gl.getExtension('WEBGL_lose_context');
  const samples=[],snap=(phase,ev)=>{
   const row={phase,...this.inspect(),trusted:ev?.isTrusted,lost:gl.isContextLost(),pump:e.pump.held()};
   samples.push(row);window.report27('fault-sample',row);
  };
  if(!ext||gl!==document.querySelector('#view').getContext('webgl2')||gl.isContextLost()||e.device.activeSession!==s||s.visibilityState!=='visible')return {eligible:false};
  const wait=n=>new Promise(r=>setTimeout(r,n));
  const lost=new Promise(r=>canvas.addEventListener('webglcontextlost',ev=>{snap('lost',ev);r(true)},{once:true,passive:true}));
  const restored=new Promise(r=>canvas.addEventListener('webglcontextrestored',ev=>{snap('restored',ev);r(true)},{once:true,passive:true}));
  await wait(100);snap('pre');ext.loseContext();
  if(!await Promise.race([lost,wait(1900)]))return {eligible:true,loss:false,samples};
  try{
   await wait(140);e.pump.step();snap('held1');
   await wait(390);e.pump.step();snap('held2');
  }finally{ext.restoreContext()}
  const ok=!!await Promise.race([restored,wait(11000)]);
  await wait(170);snap('post');await wait(180);snap('post2');
  return {eligible:true,loss:true,ok,samples};
 });
 log('fault-completion',{eligible:evidence.eligible,loss:evidence.loss,restored:evidence.ok});
 if(!evidence.ok)throw Error('fault');
 const [pre,loss,h1,h2,rest,p,q]=evidence.samples;
 check('actual-events',loss.trusted&&rest.trusted&&loss.lost&&!rest.lost&&loss.s.hold.losses===1&&rest.s.hold.restores===1);
 check('one-visible-session',evidence.samples.every(r=>active(r.s)&&r.s.hold.ends===0));
 check('clock-before',pre.time>initial.time&&pre.state==='running');
 check('held',h1.s.hold.waiting&&h2.s.hold.lost&&h2.pump.frames>=2&&h1.s.tick===h2.s.tick&&h2.s.tick===pre.s.tick&&h1.s.play===h2.s.play);
 check('native-suspend',h1.state==='suspended'&&h2.state==='suspended'&&h1.time===h2.time&&h2.s.now-h1.s.now>=350);
 check('native-resume',!q.s.hold.lost&&q.state==='running'&&q.time>p.time&&q.time>h2.time);
 stage='recovery';
 let b;
 for(let i=0;i<10;i++){
   await delay(40);b=await state(true);log('resume-pump',b);
   if(b.tick>pre.s.tick&&b.xrFrames>pre.s.xrFrames||!active(b)||b.hold.lost)break;
 }
 const last=await census();
 const final=await call(id,function(all){
   const loops=Array.from(all).filter(n=>n.loop&&n.buffer);
   return {...this.inspect(),sameLoops:loops.length===4&&loops.every(n=>this.nodes.includes(n)&&n.context===this.context),totalLoops:loops.length,pump:window.__xr27.pump.held()};
 },[last]);
 log('final',final);
 check('same-sources',final.sameLoops&&!final.endedLoops&&final.state==='running'&&final.time>q.time);
 check('resumed-xr',active(final.s)&&final.s.head&&final.s.tick>pre.s.tick&&final.s.xrFrames>pre.s.xrFrames&&final.pump.restores===1&&final.s.hold.ends===0);
 if(active(final.s)&&!final.s.hold.lost&&Date.now()-t<195000){
  stage='captures';await still('restored');
  if(Date.now()-t<222000)await still('continued');
 }
 stage='done';
}catch(e){
 bad=true;log('failure',{stage,kind:e.name,code:e.code??null,reason:String(e.message).split('\n')[0].replace(/https?:\S+/g,'[url]').slice(0,125)});
}finally{
 if(session)await session.close().catch(()=>{bad=true});
 if(host){net.missing=host.missing.length;await host.close()}
 log('network',net);check('local-requests',net.same>0&&!net.external&&!net.failed&&!net.errors&&!net.badStatus&&!net.sockets&&!net.missing&&!net.redirects);
 log('finish',{stage,bad});clearTimeout(guard);if(bad)process.exitCode=2;
}
