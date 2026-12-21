// One stepped desktop visit. Run in the clean product checkout:
// timeout 480 node /path/to/tests/B15961/held.mjs H <product SHA> <inventory tsv> <inventory sha256>
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { resolve,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [label,commit,inventory,digest]=process.argv.slice(2);
assert.match(label,/^(H|fix)$/);
const root='out/work/play/site/', out=fileURLToPath(new URL(label+'/',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const data=p=>fs.readFileSync(root+p), json=p=>JSON.parse(data(p));
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const start=Date.now(), ms=()=>Date.now()-start;
const disk=()=>{const s=fs.statfsSync('.');const free=s.bavail*s.bsize;assert(free>=5*2**30);return free};
const files=new Map();
function seal(){
  assert.equal(git('rev-parse','HEAD'),commit);assert.equal(git('status','--porcelain'),'');
  assert.equal(hash(fs.readFileSync(inventory)),digest);
  const h=createHash('sha256');
  const rows=fs.readdirSync(root,{recursive:true}).sort().flatMap(p=>{
    const st=fs.lstatSync(root+p); if(st.isDirectory())return [];
    assert(st.isFile());const b=data(p);h.update(p+'\n').update(b);files.set(p,hash(b));
    return [[p,b.length,hash(b)].join('\t')];
  });
  assert.equal(hash(rows.join('\n')+'\n'),digest);
  assert.equal(json('packs/manifest.json').commit,git('rev-parse','--short','HEAD'));
  return {commit,tree:git('rev-parse','HEAD^{tree}'),digest,files:rows.length,site:h.digest('hex'),free:disk()};
}
disk();fs.mkdirSync(out);
const log=(type,info)=>{const item={ms:ms(),type,info};fs.appendFileSync(out+'timeline.jsonl',JSON.stringify(item)+'\n');if(type!=='http')console.log(item.ms,type,JSON.stringify(info).slice(0,260))};
log('start',{utc:new Date(start).toISOString(),...seal()});
const m=json('packs/manifest.json'),idx=json(m.audioIndex),later=m.facesLater;
const clips=[];
for(const [key,[i,offset,length]] of Object.entries(idx.entries)){
  if(!/\/(F1\.23|E1\.01)\.(ogg|mp3)$/.test(key))continue;
  const pack=idx.packs[i], b=data(pack);
  clips.push({key,pack,size:b.length,offset,length,sha:hash(b.subarray(offset,offset+length))});
}
assert.equal(clips.length,4);log('targets',{clips,later,sha:files.get(later)});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.ttf':'font/ttf','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.wasm':'application/wasm'};
let release,released=false,held=0;
const gate=new Promise(r=>release=r);
const server=createServer(async(req,res)=>{
  const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html';
  log('http',{p}); if(!files.has(p)){log('missing',p);return res.writeHead(404).end()}
  const b=data(p);assert.equal(hash(b),files.get(p));
  if(p===later){log('held',{held:++held,released});await gate;log('sending',{length:b.length,sha:hash(b),destroyed:res.destroyed})}
  res.writeHead(200,{'content-type':mime[extname(p)]||'application/octet-stream','content-length':b.length,'cache-control':'no-store'}).end(b);
});
const {launch}=await import(resolve('tools/lib/browser.mjs'));
let session,page;
async function checkpoint(tag){
  const proof=await page.evaluate(()=>window.proof);
  fs.writeFileSync(out+tag+'.json',JSON.stringify(proof,null,1)+'\n');
  log(tag,{tick:proof.tick,events:proof.audio.length,starts:proof.audio.filter(x=>x.op==='start')});
}
try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  log('launch',{free:disk()});
  session=await launch({width:1152,height:800,frameLimit:true});page=session.page;
  page.setDefaultTimeout(60000);
  page.on('pageerror',e=>log('pageerror',e.message));
  page.on('requestfailed',r=>log('failed',{path:new URL(r.url()).pathname,why:r.failure()}));
  page.on('requestfinished',r=>{const p=new URL(r.url()).pathname.slice(1);if(p===later||clips.some(c=>c.pack===p))log('received',p)});
  await page.addInitScript(({clips,later})=>{
    const proof=window.proof={tick:null,audio:[],input:[],frames:[],changes:[],afterKnock:[],lines:[],network:[]};
    const mark=()=>({time:performance.now(),tick:proof.tick});
    for(const name of ['keydown','keyup','pointermove','click'])addEventListener(name,e=>proof.input.push({...mark(),name,code:e.code,x:e.clientX,y:e.clientY,target:e.target.id,trusted:e.isTrusted}),true);
    const real=Response.prototype.json;
    Response.prototype.json=function(...args){
      const p=real.apply(this,args);
      if(this.url.endsWith('/'+later))p.then(v=>proof.network.push({...mark(),later,keys:Object.keys(v),contains:JSON.stringify(v).includes('F1.23')}),()=>proof.network.push({...mark(),error:'later JSON'}));
      return p;
    };
    const slice=ArrayBuffer.prototype.slice;
    const identify=(bytes,row)=>crypto.subtle.digest('SHA-256',bytes).then(b=>row.sha=Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''));
    ArrayBuffer.prototype.slice=function(...args){
      const b=slice.apply(this,args);
      if(clips.some(c=>this.byteLength===c.size&&args[0]===c.offset&&b.byteLength===c.length)){
        const row={...mark(),op:'packSlice',offset:args[0],length:b.byteLength};proof.audio.push(row);identify(b,row);
      }
      return b;
    };
    const known=new WeakMap(), decode=BaseAudioContext.prototype.decodeAudioData, play=AudioBufferSourceNode.prototype.start;
    BaseAudioContext.prototype.decodeAudioData=function(raw,...args){
      const copy=clips.some(c=>c.length===raw.byteLength)?slice.call(raw,0):null;
      const p=decode.call(this,raw,...args);
      if(copy){
        const row={...mark(),op:'decode',length:copy.byteLength};proof.audio.push(row);identify(copy,row);
        p.then(buffer=>{known.set(buffer,row);row.resolved=mark();row.duration=buffer.duration},()=>row.rejected=mark());
      }
      return p;
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      const row=known.get(this.buffer),value=play.apply(this,args);
      if(row)proof.audio.push({...mark(),op:'start',args,state:this.context.state,clock:this.context.currentTime,decoded:row});
      return value;
    };
  },{clips,later});
  const query='?seed=1987&w=960&h=540&stats=1';
  log('open',{query,version:session.browser.version()});
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+query);
  await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready);
  await page.locator('#sit').click();log('sit',held);
  await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  const initial=await page.evaluate(()=>{
    const v=window.vrPoker,p=window.proof,w=v.step(1);p.tick=w.tick;
    let seen=0,previous='',since=-1,lastV=-Infinity,lastVoice=w.tick;
    const brief=l=>[l.lineId,l.startTick,l.endTick,l.cutTick];
    window.advance=(limit,seek=false)=>{
      for(let i=0;i<=limit;i++){
        const w=i?v.step(1):v.state(),t=p.tick=w.tick,g=w.game,s=w.men.Vince;
        const events=w.sound.events;
        while(seen<events.length){
          const row=events[seen++];
          if(row.kind==='line'){
            p.lines.push({at:t,row:structuredClone(row)});
            if(row.action==='play'&&row.key==='wordless:Vince')lastV=row.tick;
            if(row.id==='F1.23'&&row.action==='play')p.playAt??=t;
          }
        }
        const a={pending:[g.pending?.actor,g.pending?.what],holds:[w.hands.left.holds,w.hands.right.holds],
          step:g.nextStepTick,nudge:g.nextNudgeTick,voice:w.talk.speaking.map(brief),coming:w.talk.coming.map(brief),
          men:Object.values(w.men).map(m=>m.lineId),vince:[s.lineId,s.action,s.actionUntil,s.nextBusinessAt],
          happened:g.happenings,moves:w.hands.moves};
        if(a.voice.length||a.men.some(Boolean))lastVoice=t;
        const state=JSON.stringify(a);
        if(state!==previous){p.changes.push({t,...JSON.parse(state)});previous=state}
        if(p.knock!=null&&since!==t){
          since=t;p.afterKnock.push({t,...JSON.parse(state)});
          if(g.happenings.some(h=>h.kind==='move_refused'))p.refusal??=t;
        }
        const free=a.pending.join(':')==='You:ante'&&a.holds.every(x=>x==null)&&t-lastV>=1800&&t-lastVoice>=55&&
          [a.step,a.nudge,s.nextBusinessAt,...a.coming.map(x=>x[1])].every(x=>x==null||x>t+145)&&s.action==='idle';
        if(i===limit||seek&&free||p.playAt===t&&i>0)return {t,free,playAt:p.playAt,refusal:p.refusal,vince:a.vince,pending:a.pending};
      }
    };
    return {seed:w.seed,mode:w.mode,autoplay:w.hands.autoplay,first:window.advance(0)};
  });
  log('seat',initial);assert(initial.mode==='live'&&!initial.autoplay&&initial.seed===1987);
  const step=(n,seek=false)=>page.evaluate(([n,seek])=>window.advance(n,seek),[n,seek]);
  const frame=()=>page.evaluate(async()=>{
    const gl=document.querySelector('#view').getContext('webgl2');
    for(let i=0;i<2;i++){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(requestAnimationFrame)}
    const p=window.proof;p.frames.push({tick:p.tick,ms:performance.now(),note:document.querySelector('#note').textContent});
  });
  async function shot(name){
    disk();await frame();const b=await page.screenshot({path:out+name+'.png'});
    execFileSync('convert',[out+name+'.png','-quality','93',out+name+'.jpg']);
    log('capture',{name,tick:await page.evaluate(()=>proof.tick),png:hash(b),jpg:hash(fs.readFileSync(out+name+'.jpg'))});
  }
  await step(2);await shot('greeting');
  await page.waitForFunction(clips=>proof.audio.some(a=>a.op==='start'&&clips.some(c=>c.key.includes('E1.01')&&c.sha===a.decoded.sha)),clips,{timeout:15000});
  await page.waitForFunction(clips=>proof.audio.some(a=>a.op==='packSlice'&&clips.some(c=>c.key.includes('F1.23')&&c.sha===a.sha)),clips,{timeout:30000}).catch(()=>log('no target slice at greeting',null));
  await checkpoint('opening');assert.equal(held,1);
  let s=await step(6000,true);log('ante',s);assert(s.free);
  const point=await page.evaluate(()=>{
    const c=document.getElementById('view'),b=c.getBoundingClientRect(),[u,v]=window.vrPoker.mouseAt([.10,.74,.30]);
    const x=b.left+(1+u)*b.width/2,y=b.top+(1-v)*b.height/2;
    return {x,y,u,v,onView:document.elementFromPoint(x,y)===c};
  });
  log('aim',point);assert(point.onView);await page.mouse.move(point.x,point.y);await step(24);
  s=await step(2400,true);log('ready',s);assert(s.free);await shot('ante');
  await page.evaluate(()=>proof.knock=proof.tick);await page.keyboard.down('Space');await step(3);await page.keyboard.up('Space');await step(1);
  s=await step(175);log('reaction',s);await shot('held');
  await step(185);await frame();await checkpoint('cold');
  log('release',{held,tick:await page.evaluate(()=>proof.tick)});released=true;release();
  await page.waitForFunction(()=>proof.network.length>0,null,{timeout:15000});
  await frame();await step(120);await shot('released');await step(120);await frame();
  await page.evaluate(()=>proof.final=vrPoker.events().filter(e=>e.id==='F1.23'));
  log('end',{held,state:await step(0)});
}catch(e){log('stop',String(e.message).split('\n')[0].replaceAll(process.cwd(),'.'));process.exitCode=1}
finally{
  if(page)await checkpoint('trace').catch(()=>log('trace unavailable',null));
  if(session)await session.close();
  release();server.closeAllConnections();server.close();log('post',seal());
}
