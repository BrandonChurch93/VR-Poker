// Native foreground clock. API observations only, not audio samples or device playback.
// Run once from sealed J checkout: timeout -k 2 598 node /.../tests/B15970/foreground.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const dir=fileURLToPath(new URL('.',import.meta.url)), out=dir+'natural/';
const site=resolve('out/work/play/site'),read=p=>fs.readFileSync(resolve(site,p)),json=p=>JSON.parse(read(p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const start=Date.now(), clock=()=>Date.now()-start;
const disk=()=>{const s=fs.statfsSync('.'),free=s.bavail*s.bsize;assert(free>=5*2**30);return free};
const save=(name,x)=>{disk();fs.writeFileSync(out+name+'.json',JSON.stringify(x)+'\n',{flag:'wx'})};
const log=(type,detail)=>{const item={ms:clock(),type,detail};fs.appendFileSync(out+'timeline.jsonl',JSON.stringify(item)+'\n');console.log(item.ms,type,JSON.stringify(detail).slice(0,280))};
function seal(){
  assert.equal(sha(fs.readFileSync(dir+'J.tsv')),'a924e9df9b8ed750ccdb29e548902be1e63f8443659221c0028ef5c092948994');
  assert.equal(execFileSync('git',['rev-parse','--verify','0df5bb0^{commit}'],{encoding:'utf8'}).trim(),'0df5bb02224f0ceb82410a564d7eed6f2e5b9648');
  const output=execFileSync(process.execPath,[dir+'seal-J.cjs','rehash'],{encoding:'utf8',timeout:20000,env:{...process.env,GIT_CONFIG_COUNT:'1',GIT_CONFIG_KEY_0:'core.abbrev',GIT_CONFIG_VALUE_0:'7'}});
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
const errors=[],warnings=[],paints=[];
const store=async()=>{
  const result=await page.evaluate(async()=>{
    const a=window.audit;if(!a)return null;
    await Promise.all(a.jobs);
    const {jobs,...rest}=a;
    return {...rest,events:window.vrPoker?.events()??[],paintTiming:performance.getEntriesByType('paint').map(x=>x.toJSON())};
  });
  if(!result)return;
  const {frames,events,starts,decodes,...rest}=result;
  save('raf',frames);save('layer-paints',paints);save('sound-events-api',events);
  for(const d of decodes)d.candidates=hashes[d.sha]??[];
  for(const s of starts)s.candidates=decodes[s.decode]?.candidates??[];
  save('webaudio-api',{starts,decodes});
  save('visit',{...rest,errors,warnings,network,missing:host.missing,closed,
    soundCount:events.length,rafCount:frames.length,manifest:sha(read('packs/manifest.json')),audioManifest:sha(read('audio/manifest.json')),
    note:'API observations only. Browser performance.now milliseconds, native RAF ticks, not device playback or audio samples.'});
  log('saved',{samples:frames.length,from:frames[0]?.tick,to:frames.at(-1)?.tick,events:events.length,starts:starts.length,errors,missing:host.missing});
};
try{
  const query='?seed=17&w=384&h=216';
  log('launch',{query,free:disk()});
  session=await launch({width:1152,height:800,frameLimit:true});page=session.page;
  page.setDefaultTimeout(75000);
  page.on('pageerror',e=>errors.push({ms:clock(),error:e.message.slice(0,500)}));
  page.on('console',m=>{if(['warning','error'].includes(m.type()))warnings.push({ms:clock(),type:m.type(),message:m.text().replaceAll(host.address,'/').slice(0,500)})});
  page.on('requestfailed',r=>errors.push({ms:clock(),path:new URL(r.url()).pathname,why:r.failure()}));
  await page.addInitScript(()=>{
    const a=window.audit={tick:null,input:[],starts:[],jobs:[],decodes:[],game:[],frames:[],focusLog:[]};
    const mark=()=>({ms:performance.now(),tick:window.vrPoker?.state()?.tick??null,visible:!document.hidden,focus:document.hasFocus()});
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
  // Browser-provided layer invalidation/paint notices. No screencast, pixel read or draw call.
  const cdp=await session.context.newCDPSession(page);
  cdp.on('LayerTree.layerPainted',({layerId,clip})=>paints.push({ms:clock(),layerId,clip}));
  await cdp.send('LayerTree.enable').catch(()=>log('no LayerTree',true));
  await page.goto(host.address+query);await page.waitForFunction(()=>window.vrPoker?.ready);
  await page.evaluate(()=>window.vrPoker.ready);
  await page.waitForFunction(()=>{const b=document.querySelector('#sit');return b&&!b.disabled&&b.getClientRects().length>0});
  const shot=async name=>{
    if(clock()>550000)return;
    disk();const b=await page.screenshot({path:out+name+'.jpg',type:'jpeg',quality:91,timeout:16000});
    log('image',{name,sha:sha(b)});
  };
  await shot('lobby').catch(()=>log('no lobby image',true));
  const before=await page.evaluate(version=>{
    const a=window.audit,v=window.vrPoker,canvas=document.querySelector('#view'),gl=canvas?.getContext('webgl2');
    const inspect=()=>({ms:performance.now(),tick:v.state().tick,focus:document.hasFocus(),visibility:document.visibilityState,
      context:!!gl&&!gl.isContextLost(),page:document.body.dataset.page,seated:v.seated()});
    const b=a.before={...inspect(),version,mode:v.info().mode,seed:v.info().seed,preset:v.info().preset,origin:performance.timeOrigin};
    if(!b.focus||b.visibility!=='visible'||!b.context||b.seated||b.mode!=='live'||b.seed!==17)return b;
    function stop(why){if(!a.stop)a.stop={why,...inspect()}}
    for(const type of ['blur','focus','visibilitychange','pagehide','webglcontextlost']){
      const target=type==='webglcontextlost'?canvas:type==='visibilitychange'?document:window;
      target.addEventListener(type,()=>{a.focusLog.push({type,...inspect()});if(type!=='focus'&&!(type==='visibilitychange'&&!document.hidden))stop(type)});
    }
    let prev='',lastTick=-1,lastProgress=performance.now();
    // A clear of the default visible canvas is a submission signal, not proof of scan-out.
    const clear=WebGL2RenderingContext.prototype.clear;
    let clears=0;
    WebGL2RenderingContext.prototype.clear=function(...args){
      const r=clear.apply(this,args);if(this===gl)clears++;return r;
    };
    function measure(){
      if(a.stop)return;
      const now=performance.now(),w=v.state(),g=w.game,view=g.view;
      if(!document.hasFocus()||document.hidden||gl.isContextLost()){stop('foreground/context lost');return}
      if(!a.begin){
        if(!v.seated()||document.body.dataset.page!=='seated')return;
        a.begin=inspect();lastProgress=now;
      }
      if(w.hands.autoplay||w.mode!=='live'){stop('unexpected mode');return}
      const elapsed=now-a.begin.ms,rate=elapsed>0?(w.tick-a.begin.tick)*1000/(60*elapsed):0;
      if(w.tick!==lastTick){lastProgress=now;lastTick=w.tick}
      const current=a.current={ms:now,tick:w.tick,elapsed,rate,actor:g.pending?.actor,what:g.pending?.what,step:g.stepNumber,
        stage:view?.stage,round:view?.round,hand:view?.handNumber,pot:view?.potStacks,call:view?.toCallStacks,
        stacks:Object.fromEntries(Object.entries(view?.seats??{}).map(([k,x])=>[k,x.stacks])),
        winner:view?.showdown?.winners,help:w.ui.helpOpen,holds:[w.hands.left.holds,w.hands.right.holds],
        reason:view?.nightEndReason,nightOver:view?.nightOver,over:g.over,seated:v.seated(),events:v.events().length,starts:a.starts.length};
      const key=[current.step,current.hand,current.stage,current.help,current.reason,current.over,current.seated].join('/');
      if(key!==prev){a.game.push({...current,rows:structuredClone(g.happenings)});prev=key}
      if(current.over&&!current.seated){stop('lobby');return}
      if(now-lastProgress>12000&&!current.over){stop('no tick progress for 12s');return}
      if(elapsed>=30000&&!a.thirty)a.thirty={...current};
      if(elapsed>=30000&&rate<.20){stop('under 0.20x');return}
      if(elapsed>=30000&&rate>0&&Math.max(0,8980-w.tick)/(rate*60)+elapsed/1000>540){stop('forecast over 540s');return}
      if(elapsed>180000&&!a.game.some(x=>x.actor==='You'))stop('no prompt in 180s');
    }
    function sample(stamp){
      if(a.stop)return;
      measure();
      if(a.begin)a.frames.push({stamp,ms:performance.now(),tick:v.state().tick,clears,events:v.events().length,starts:a.starts.length});
      if(!a.stop)requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
    window.checkLive=()=>{measure();return {s:a.current,begin:a.begin,stop:a.stop,now:performance.now()}};
    return b;
  },session.browser.version());
  log('before Sit',before);
  assert(before.focus&&before.visibility==='visible'&&before.context&&!before.seated&&before.mode==='live'&&before.seed===17);
  await page.locator('#sit').click();
  const seen=new Set();
  let last=-1,bet=false,stage='',by=0,began=false,noted=false;
  const t0=clock();
  while(clock()<552000){
    const {s,begin,stop}=await page.evaluate(()=>window.checkLive());
    if(stop){log('stop',stop);closed=stop.why==='lobby';break}
    if(!begin){if(clock()-t0>45000)throw Error('no active seat')}
    else{
      if(!began){log('active',begin);began=true;await page.keyboard.press('Backquote')}
      if(s.step!==last||!noted&&s.elapsed>=30000){log('state',s);last=s.step;if(s.elapsed>=30000)noted=true}
      if(!stage&&s.hand>=2){
        assert(s.holds.every(x=>x==null));await page.keyboard.press('KeyW');stage='watch';by=s.tick+60;
      }else if(stage==='watch'&&s.tick>=by){
        if(!s.help)await page.keyboard.press('KeyH');stage='help';by=s.tick+90;
      }else if(stage==='help'&&s.tick>=by){
        assert(s.help);await page.keyboard.down('KeyL');stage='leaving';by=s.tick+132;log('held',s);
      }else if(stage==='leaving'&&s.tick>=by){
        await page.keyboard.up('KeyL');stage='farewell';log('released',s);
      }else if(!stage&&s.actor==='You'&&!seen.has(s.step)){
        seen.add(s.step);let k;
        if(s.what==='ante')k='a';
        else if(s.what==='turn'){k=bet&&s.call>0?'a':'b';bet=true}
        else if(s.what==='draw'){await page.keyboard.press('3');k='d'}
        else if(s.what==='show')k='s';
        else throw Error('unplanned decision '+s.what);
        log('key',{k,tick:s.tick,step:s.step});await page.keyboard.press(k);
      }
    }
    // A bounded polling interval, never a simulation clock or a forced render.
    await new Promise(r=>setTimeout(r,220));
  }
  if(clock()>=552000)log('internal cutoff',clock());
  const ended=await page.evaluate(()=>{
    const a=window.audit,v=window.vrPoker;
    return a.ended={tick:v.state().tick,ms:performance.now(),focused:document.hasFocus(),visible:!document.hidden,
      elapsed:a.current?.elapsed,rate:a.current?.rate,reason:a.stop?.why,starts:a.starts.length,page:document.body.dataset.page};
  });
  log('end',ended);
  if(!closed)process.exitCode=2;
}catch(e){log('failure',e.message.split('\n')[0].replaceAll(process.cwd(),'.'));process.exitCode=1}
finally{
  try{if(page)await store()}catch(e){log('save failure',e.message.split('\n')[0]);process.exitCode=1}
  if(page&&clock()<550000)await page.evaluate(()=>!document.hidden&&document.hasFocus()&&!!window.audit?.ended).then(ok=>ok?shot('outside'):null).catch(()=>log('no outside image',true));
  if(session)await session.close();
  await host.close();log('post',seal());
}
