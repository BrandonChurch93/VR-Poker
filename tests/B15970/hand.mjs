// API observations only. Stepped game clock, not audio samples or device playback.
// Run once from sealed J checkout: timeout -k 2 718 node /.../tests/B15970/hand.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const dir=fileURLToPath(new URL('.',import.meta.url)), out=dir+'observed/';
const site=resolve('out/work/play/site'),read=p=>fs.readFileSync(resolve(site,p)),json=p=>JSON.parse(read(p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const start=Date.now(), clock=()=>Date.now()-start;
const disk=()=>{const s=fs.statfsSync('.'),free=s.bavail*s.bsize;assert(free>=5*2**30);return free};
const save=(name,x)=>{disk();fs.writeFileSync(out+name+'.json',JSON.stringify(x)+'\n',{flag:'wx'})};
const log=(type,detail)=>{const item={ms:clock(),type,detail};fs.appendFileSync(out+'timeline.jsonl',JSON.stringify(item)+'\n');console.log(item.ms,type,JSON.stringify(detail).slice(0,280))};
function seal(){
  assert.equal(sha(fs.readFileSync(dir+'J.tsv')),'a924e9df9b8ed750ccdb29e548902be1e63f8443659221c0028ef5c092948994');
  const output=execFileSync(process.execPath,[dir+'seal-J.cjs','rehash'],{encoding:'utf8',timeout:20000});
  assert(output.includes('494930d4fd37099105600f4f79cdb5c34eb5e97eb0aef191ec697cfc579fe7ab'));
  return {output,free:disk()};
}
disk();fs.mkdirSync(out);
log('pre',{utc:new Date(start).toISOString(),...seal()});
const manifest=json('packs/manifest.json'), index=json(manifest.audioIndex),audio=json('audio/manifest.json');
const hashes={},packs=index.packs.map(read);
for(const [id,item] of Object.entries(audio.items))for(const [piece,v] of item.pieces.entries())for(const set of Object.values(audio.sets)){
  const file='audio/'+set.dir+'/'+v.file+'.'+set.ext,entry=index.entries[file];
  if(!entry)continue;
  const [i,o,n]=entry,digest=sha(packs[i].subarray(o,o+n));
  (hashes[digest]??=[]).push({id,piece,file});
}
const {launch}=await import(resolve('tools/lib/browser.mjs'));
const {serve}=await import(resolve('tools/hostcheck.mjs'));
const network=[],host=await serve(site,{transformBody(path,b){network.push({ms:clock(),path,length:b.length});return b}});
let session,page,closed=false;
const errors=[],warnings=[];
const store=async()=>{
  const result=await page.evaluate(async()=>{
    const a=window.audit;if(!a)return null;
    await Promise.all(a.jobs);
    const {jobs,...rest}=a;
    return rest;
  });
  if(!result)return;
  const {heads,events,starts,decodes,...rest}=result;
  save('listener-api',heads);save('sound-events-api',events);
  for(const d of decodes)d.candidates=hashes[d.sha]??[];
  for(const s of starts)s.candidates=decodes[s.decode]?.candidates??[];
  save('webaudio-api',{starts,decodes});
  save('visit',{...rest,errors,warnings,network,missing:host.missing,closed,
    soundCount:events.length,headCount:heads.length,manifest:sha(read('packs/manifest.json')),audioManifest:sha(read('audio/manifest.json')),
    note:'API observations only. Browser performance.now milliseconds, stepped game ticks, not device playback or audio samples.'});
  log('saved',{ticks:heads.length,from:heads[0]?.tick,to:heads.at(-1)?.tick,events:events.length,starts:starts.length,errors,missing:host.missing});
};
try{
  const query='?seed=17&w=640&h=360&stats=1';
  log('launch',{query,free:disk()});
  session=await launch({width:1152,height:800,frameLimit:true});page=session.page;
  page.setDefaultTimeout(75000);
  page.on('pageerror',e=>errors.push({ms:clock(),error:e.message.slice(0,500)}));
  page.on('console',m=>{if(['warning','error'].includes(m.type()))warnings.push({ms:clock(),type:m.type(),message:m.text().replaceAll(host.address,'/').slice(0,500)})});
  page.on('requestfailed',r=>errors.push({ms:clock(),path:new URL(r.url()).pathname,why:r.failure()}));
  await page.addInitScript(()=>{
    const a=window.audit={tick:null,input:[],starts:[],jobs:[],decodes:[],events:[],heads:[],game:[],talk:[],moves:[],frames:[],gaps:[]};
    const mark=()=>({ms:performance.now(),tick:a.tick});
    for(const type of ['click','keydown','keyup'])addEventListener(type,e=>a.input.push({...mark(),type,code:e.code,key:e.key,target:e.target.id,trusted:e.isTrusted}),true);
    const known=new WeakMap(),decode=BaseAudioContext.prototype.decodeAudioData,play=AudioBufferSourceNode.prototype.start;
    BaseAudioContext.prototype.decodeAudioData=function(bytes,...args){
      const copy=bytes.slice(0),n=a.decodes.length,row={...mark(),n,length:copy.byteLength};
      a.decodes.push(row);
      const p=decode.call(this,bytes,...args);
      a.jobs.push(crypto.subtle.digest('SHA-256',copy).then(b=>row.sha=Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')));
      p.then(buf=>{known.set(buf,n);row.ready=mark();row.seconds=buf.duration},err=>row.failed={...mark(),error:err.name});
      return p;
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      const d=known.get(this.buffer),r=play.apply(this,args);
      a.starts.push({...mark(),decode:d??null,args,context:this.context.state,clock:this.context.currentTime,duration:this.buffer?.duration});
      return r;
    };
  });
  await page.goto(host.address+query);
  await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready);
  const frame=async name=>{
    const result=await page.evaluate(async name=>{
      const a=window.audit,v=window.vrPoker,gl=document.querySelector('#view').getContext('webgl2');
      for(let i=0;i<2;i++){
        if(!gl||gl.isContextLost())throw Error('lost graphics context');
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(requestAnimationFrame);
      }
      const f={name,tick:a.tick,ms:performance.now(),starts:a.starts.length,note:document.querySelector('#note')?.textContent,seated:v.seated(),page:document.body.dataset.page};
      a.frames.push(f);return f;
    },name);
    return result;
  };
  const shot=async name=>{
    disk();const f=await frame(name);
    const b=await page.screenshot({path:out+name+'.png'});
    execFileSync('convert',[out+name+'.png','-quality','92',out+name+'.jpg']);
    log('image',{name,tick:f.tick,seated:f.seated,page:f.page,starts:f.starts,png:sha(b),jpg:sha(fs.readFileSync(out+name+'.jpg'))});
  };
  await page.locator('#sit').waitFor({state:'visible'});await shot('entry');
  await page.evaluate(version=>{
    const v=window.vrPoker,w=v.state(),h=w.hands.head;
    window.audit.beforeSit={version,tick:w.tick,game:v.info().game,p:[...h.p],q:[...h.q],count:v.events().length,ms:performance.now()};
  },session.browser.version());
  await page.locator('#sit').click();
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  const meta=await page.evaluate(()=>{
    const a=window.audit,v=window.vrPoker,w=v.step(0),i=v.info();
    a.meta={seed:w.seed,mode:w.mode,preset:i.preset,tickHz:i.tickHz,game:i.game,startTick:w.tick,autoplay:w.hands.autoplay};
    const table=w=>{
      const g=w.game,b=g.view;
      return {tick:w.tick,step:g.stepNumber,actor:g.pending?.actor,what:g.pending?.what,stage:b?.stage,hand:b?.handNumber,
        pot:b?.potStacks,call:b?.toCallStacks,round:b?.round,stacks:Object.fromEntries(Object.entries(b?.seats??{}).map(([k,s])=>[k,s.stacks])),
        holds:[w.hands.left.holds,w.hands.right.holds],help:w.ui?.helpOpen,over:g.over,nightOver:b?.nightOver,reason:b?.nightEndReason};
    };
    let seen=0,prev=null;
    const sample=w=>{
      if(a.tick!==null&&w.tick!==a.tick+1)a.gaps.push([a.tick,w.tick]);
      a.tick=w.tick;
      const ev=v.events(),h=w.hands.head;
      a.heads.push({tick:w.tick,p:[...h.p],q:[...h.q],count:ev.length,ms:performance.now(),hand:w.game.view?.handNumber});
      const hits=w.game.happenings;
      const state=table(w);
      if(hits.length)a.game.push({state,previous:prev,rows:structuredClone(hits)});
      if(w.talk.started.length)a.talk.push({tick:a.tick,rows:structuredClone(w.talk.started)});
      if(w.hands.moves.length)a.moves.push({tick:a.tick,rows:structuredClone(w.hands.moves)});
      let voice=null;
      for(;seen<ev.length;seen++){
        const s=ev[seen];if(s.kind==='line'&&s.action==='play'&&!s.silent)voice=s.id;
      }
      prev=state;
      return {state,voice,ended:hits.some(x=>x.kind==='hand_ended'),result:hits.some(x=>x.kind==='pot_ended'),paid:hits.some(x=>x.kind==='pot_pushed')};
    };
    sample(w);
    window.advance=({limit,goal,from,hear})=>{
      let r={state:prev};
      for(let n=0;n<limit&&!r.state.over;n++){
        r=sample(v.step(1));
        const t=r.state;
        if(goal==='next'&&(r.ended||r.result||r.paid||t.actor==='You'&&t.step!==from))break;
        if(hear&&r.voice)break;
      }
      a.events=v.events();
      return r;
    };
    return a.meta;
  });
  log('seated',meta);assert(meta.mode==='live'&&!meta.autoplay&&meta.seed===17);
  const step=(limit,goal='ticks',from=-1,hear=false)=>page.evaluate(x=>window.advance(x),{limit,goal,from,hear});
  await step(3);await shot('greeting');
  const key=async(code,n=3)=>{
    await page.keyboard.down(code);await step(n);await page.keyboard.up(code);return (await step(1)).state;
  };
  let s=(await step(0)).state,prior=-1,heard=0,acted=0,finished=false,bet=false;
  const prompts=new Set();
  for(let turns=0;turns<48&&!finished;turns++){
    const r=await step(10000,'next',prior,acted>0&&heard<3);
    s=r.state;
    if(r.voice&&acted>0&&heard<3){
      log('voice',{tick:s.tick,line:r.voice});heard++;
      if(heard===1)await shot('response');else await frame('voice'+heard);
    }
    if(r.result){log('pot result',s);await shot('pot');continue}
    if(r.paid){log('paid',s);continue}
    if(r.ended){log('hand ended',s);finished=true;break}
    if(s.actor!=='You'||s.step===prior){if(r.voice)continue;throw Error('no next prompt or payout')}
    assert(!prompts.has(s.step));prompts.add(s.step);prior=s.step;acted++;
    let code;
    switch(s.what){
      case 'ante':code='a';await shot('ante');break;
      case 'turn':code=bet&&s.call>0?'a':'b';bet=true;break;
      case 'draw':await page.keyboard.press('3');await shot('draw');code='d';break;
      case 'show':code='s';break;
      default:throw Error('unplanned decision '+s.what);
    }
    log('intent',{code,...s});
    await page.keyboard.press(code);
  }
  assert(finished);await frame('end-hand');assert(s.holds.every(x=>x===null));
  await key('KeyW');await step(60);await key('KeyH');s=(await step(90)).state;
  await shot('help');log('help',s);assert(s.help);
  await key('KeyL',132);
  s=(await step(4800)).state;log('farewell',s);
  // Snapshot the public log before any page transition can start another clock.
  await page.evaluate(()=>{const a=window.audit;a.events=structuredClone(a.events);a.finalTick=a.tick});
  await frame('after-leave');
  await page.waitForFunction(()=>!window.vrPoker.seated()&&!!document.querySelector('#sit')?.getClientRects().length,null,{timeout:25000});
  await shot('returned');closed=true;
  assert(s.over&&s.nightOver&&s.reason==='left');
}catch(e){log('stopped',String(e.message).split('\n')[0].replaceAll(process.cwd(),'.'));process.exitCode=1}
finally{
  try{if(page)await store()}catch(e){log('save failure',e.message.split('\n')[0]);process.exitCode=1}
  if(session)await session.close();
  await host.close();log('post',seal());
}
