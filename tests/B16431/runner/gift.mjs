// From clean pin: node --import tsx /absolute/gift.mjs /external/output [--preflight]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statfsSync,mkdtempSync} from 'node:fs';
import {execFileSync,spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
const sha='941db2eecb50848333d17fab2bb0849961b076eb',tree='4d9a2d1bd14d0a5c7d7c450e2491ef3970bfdbf6';
const out=process.argv[2],root=process.cwd(),deadline=Date.parse('2026-12-21T07:14:25-07:00');
const time=()=>new Date().toLocaleString('en-US',{timeZone:'America/Boise',hour12:false});
function gate(name){const {bavail,bsize}=statfsSync('.');console.log(time(),name,'free',bavail*bsize);assert(bavail*bsize>=7516192768)}
const git=(...a)=>execFileSync('git',a).toString().trim();
const digest=b=>createHash('sha256').update(b).digest('hex');
const json=f=>JSON.parse(readFileSync(f));
const read=f=>import(root+'/'+f);
gate('pin and module inventory');
assert.equal(git('rev-parse','HEAD'),sha);assert.equal(git('rev-parse','HEAD^{tree}'),tree);assert.equal(git('status','--porcelain'),'');
const {buildSite,siteHash,serveDirs}=await read('tools/lib/frozen.mjs');
const {packDistAssets}=await read('tools/pack-assets.mjs');
const {launch}=await read('tools/lib/browser.mjs');
const config=json('config/showcase.json'),list=json('public/audio/manifest.json'),targets=['catch.palm','C10.01'];
const files=[];
for(const id of targets)for(const {dir,ext} of Object.values(list.sets))for(const [take,piece] of list.items[id].pieces.entries()){
  const path='audio/'+dir+'/'+piece.file+'.'+ext,raw=readFileSync('public/'+path);
  files.push({id,take,path,length:raw.length,sha256:digest(raw)});
}
const viewport={width:1280,height:720},query='?preset=night.later&seed=16422&w=1280&h=720';
assert(viewport.width>820);assert(files.length>0);assert.equal(config.game.commitSeconds*config.clock.tickHz,72);
for(const path of ['parts/PARTS.json','src/scenes/table/draw.ts','src/hands/mouse-keys.json','audio/FORMAT.json','package-lock.json'])assert.equal(git('hash-object',path),git('rev-parse','HEAD:'+path));
for(const fn of [buildSite,siteHash,serveDirs,packDistAssets,launch])assert.equal(typeof fn,'function');
console.log(time(),'pin and module inventory exit 0',viewport,query,files.length);
if(process.argv.includes('--preflight'))process.exit(0);
const dir=mkdtempSync(out+'/site-');
gate('buildSite on external directory');
const build=await buildSite(dir,{publicToo:true});console.log(time(),'buildSite exit 0',build);
gate('packDistAssets');
const packed=packDistAssets({distDir:dir,commitSha:sha});console.log(time(),'packDistAssets exit 0',packed);
gate('pack member comparison and seal');
const idx=json(dir+'/'+packed.audioIndexRel);
for(const f of files.filter(f=>f.path.includes('/opus/'))){
  const [p,start,len]=idx.entries[f.path];f.pack=idx.packs[p];f.byte=start;
  assert.equal(digest(readFileSync(dir+'/'+f.pack).subarray(start,start+len)),f.sha256);
}
const seal=siteHash(dir);console.log(time(),'pack member comparison and seal exit 0',seal);
const host=await serveDirs([dir]);
gate('unmodified stock smoke');
const smoke=spawn(process.execPath,[new URL('./web_game_playwright_client.js',import.meta.url).pathname,'--url',host.address+query,
  '--click-selector','#sit','--actions-json','[{"buttons":[],"frames":2}]','--iterations','1','--pause-ms','500',
  '--screenshot-dir',out+'/smoke'],{stdio:'inherit',timeout:120000});
console.log(time(),'smoke exit',await new Promise(ok=>smoke.once('exit',(code,signal)=>ok({code,signal}))));
gate('launch desktop visit');
const qa=await launch({...viewport,frameLimit:true,extraArgs:['--disable-background-networking']});
const {page}=qa;page.setDefaultTimeout(90000);
const report={sha,tree,build,packed,seal,files,query,viewport,browser:qa.browser.version(),snapshots:[],pictures:[],inputs:[],requests:[],errors:[]};
const save=()=>writeFileSync(out+'/gift.json',JSON.stringify(report,null,2)+'\n');
page.on('pageerror',e=>report.errors.push(e.message));
page.on('response',r=>{const path=new URL(r.url()).pathname;if(r.status()>=400||/packs|catch\./.test(path))report.requests.push([path,r.status()])});
const collect=()=>page.evaluate(async()=>{const q=window.giftAudit;await Promise.all(q.hashes);return q.log});
let s;
async function snap(name,picture=false){
  s=await page.evaluate(()=>window.giftAudit.view());
  report.snapshots.push({name,...s});console.log(time(),name,JSON.stringify({...s,cash:s.cash.map(t=>t.id),row:s.row.map(t=>t.id)}));
  if(picture){
    gate('capture '+name);
    const raw=await page.screenshot({path:out+'/'+name+'.png'});
    const still={name,tick:s.tick,end:await page.evaluate(()=>window.vrPoker.state().tick),bytes:raw.length,sha256:digest(raw)};
    report.pictures.push(still);console.log(time(),'capture exit 0',JSON.stringify(still));
  }
  report.trace=await collect();save();
}
async function step(count,stop=''){
  while(count>0){
    assert(Date.now()<deadline,'visit time limit');
    const n=Math.min(count,s?.tick>=766?36:12);
    s=await page.evaluate(opts=>window.giftAudit.advance(opts),{n,stop});
    count-=n;
    if(stop&&s.done)return;
  }
  assert(!stop,'unreached '+stop+' at '+s.tick);
}
async function point(p,n){
  const xy=await page.evaluate(p=>window.vrPoker.mouseAt(p),p);
  assert(xy&&xy.every(a=>Math.abs(a)<1),'point outside player view '+JSON.stringify({p,xy}));
  const b=await page.locator('#view').boundingBox();
  const x=b.x+(1+xy[0])*b.width/2,y=b.y+(1-xy[1])*b.height/2;
  report.inputs.push({tick:s.tick,p,xy,x,y});await page.mouse.move(x,y);await step(n);
}
const felt=config.seat.tableHeightM;
async function pickup(){
  const t=s.cash.filter(m=>m.spot==='pile'&&m.where==='table'&&m.sleep&&!m.past&&m.id.startsWith('stack.')).sort((a,b)=>b.p[1]-a.p[1])[0];
  assert(t,'no free top stack');
  await page.evaluate(id=>window.giftAudit.track(id),t.id);
  await point(t.p,46);await page.mouse.down();await step(90);
  assert(s.grips.includes(t.id),'wrong grip '+JSON.stringify(s.grips));
  return t.id;
}
try{
  await page.addInitScript(({files,targets})=>{
    const scenes=new Set();
    window.__THREE_DEVTOOLS__=new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail.isScene)scenes.add(e.detail)});
    const log={trusted:[],starts:[],decodes:[],cues:[],events:[],frames:[],tracks:[],mix:[],controls:[],hits:[],lines:[]},hashes=[];
    const tick=()=>window.vrPoker?.state?.()?.tick;
    for(const type of ['click','keydown','keyup','pointerdown','pointerup','pointermove'])window.addEventListener(type,e=>{
      log.trusted.push({type,tick:tick(),code:e.code,shift:e.shiftKey,id:e.target.id,x:e.clientX,y:e.clientY,trusted:e.isTrusted});
    },true);
    const map=new WeakMap(),decode=BaseAudioContext.prototype.decodeAudioData;
    BaseAudioContext.prototype.decodeAudioData=function(raw,...args){
      const copy=files.some(f=>f.length===raw.byteLength)?raw.slice(0):null;
      const result=decode.call(this,raw,...args);
      if(copy)result.then(buffer=>{
        const m={tick:tick(),duration:buffer.duration,length:copy.byteLength};
        log.decodes.push(m);map.set(buffer,m);
        hashes.push(crypto.subtle.digest('SHA-256',copy).then(bytes=>{
          m.sha256=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
          const file=files.find(f=>f.sha256===m.sha256);
          if(file)Object.assign(m,{path:file.path,id:file.id,take:file.take});
        }));
      },()=>{});
      return result;
    };
    let analyser;
    const children=new WeakMap(),setAt=new WeakMap();
    const set=AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime=function(value,when){
      const result=set.call(this,value,when);setAt.set(this,{value,when});return result;
    };
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...args){
      const result=connect.call(this,dest,...args);
      if(!children.has(this))children.set(this,[]);children.get(this).push(dest);
      if(dest===this.context.destination&&this instanceof WaveShaperNode){
        analyser=this.context.createAnalyser();analyser.fftSize=8192;connect.call(this,analyser);
        log.meter={node:this.constructor.name,sampleRate:this.context.sampleRate,fftSize:analyser.fftSize};
      }
      return result;
    };
    const pcm=new Float32Array(8192);
    const sample=()=>{
      if(!analyser)return;
      analyser.getFloatTimeDomainData(pcm);let peak=0,sum=0;
      for(const x of pcm){peak=Math.max(Math.abs(x),peak);sum+=x*x}
      log.mix.push([tick(),analyser.context.currentTime,analyser.context.state,peak,Math.sqrt(sum/pcm.length)]);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const m=map.get(this.buffer),result=start.apply(this,args);
      if(m){
        const pan=(children.get(this)??[]).flatMap(node=>children.get(node)??[]).find(node=>node instanceof PannerNode);
        const coords=pan&&[pan.positionX,pan.positionY,pan.positionZ].map(a=>setAt.get(a));
        log.starts.push({tick:tick(),m,args,now:this.context.currentTime,offset:args[1]??0,state:this.context.state,
          panner:pan&&{model:pan.panningModel,coords},loop:this.loop,utc:new Date().toISOString()});
      }
      return result;
    };
    let count=0;
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements;
    gl.drawElements=function(...args){const result=draw.apply(this,args);count++;return result};
    let gift;
    log.pose=[];
    function pose(w){
      const a=w.things.list.find(t=>t.id===gift);
      if(!a)return {tick:w.tick,missing:true};
      const scene=[...scenes].find(x=>x.getObjectByName('sal.built')?.getObjectByName('index_3_R'));
      const sal=scene?.getObjectByName('sal.built'),stacks=scene?.getObjectByName('every stack');
      const position=o=>o?.matrixWorld.elements.slice(12,15);
      const bone=k=>position(sal?.getObjectByName(k));
      const pad=bone('index_3_R'),wrist=bone('hand_R'),left=bone('hand_L');
      const positions=[];
      if(stacks?.isInstancedMesh)for(let i=0;i<stacks.count;i++){
        const p=Array.from(stacks.instanceMatrix.array.slice(16*i+12,16*i+15));
        positions.push({i,p,error:Math.hypot(...p.map((v,j)=>v-a.p[j]))});
      }
      positions.sort((a,b)=>a.error-b.error);
      const top=[a.p[0],a.p[1]+.003,a.p[2]];
      return {tick:w.tick,action:w.men.Sal.action,scenes:scenes.size,sal:!!sal,pad,wrist,left,cash:[...a.p],top,
        instances:positions.length,visible:stacks?.visible,nearest:positions.slice(0,2),
        gapMm:pad&&1000*Math.hypot(...pad.map((v,j)=>v-top[j]))};
    }
    function track(id){gift??=id}
    const describe=t=>({id:t.id,p:t.p,sleep:t.asleep,where:t.where,spot:t.data.spot,owner:t.owner,by:t.heldBy,path:!!t.data.path,past:Math.hypot(t.p[0],t.p[2])<.16||t.p[2]<0});
    const view=()=>{
      const w=window.vrPoker.state(),v=w.game.view,all=w.things.list;
      const stack=all.find(t=>t.id===gift);
      const units=owner=>all.filter(t=>t.owner===owner&&t.data.spot==='pile').reduce((a,t)=>a+(t.kind==='stack'?10:t.kind==='roll'?50:0),0);
      return {tick:w.tick,seed:w.seed,tableDollars:{You:units('You'),Sal:units('Sal')},
        gift:stack&&{...describe(stack),q:stack.q,keptBy:stack.data.keptBy,caught:stack.data.keptTick,launch:stack.data.keptLeaves,
          pathT0:stack.data.pathT0,xy:window.vrPoker.mouseAt(stack.p),copies:all.filter(t=>t.id===gift).length},mode:w.mode,autoplay:w.hands.autoplay,seated:window.vrPoker.seated(),pending:w.game.pending,
        hand:v?.handNumber,stage:v?.stage,bank:v?.seats.You.dollars,pot:v?.potDollars,step:w.game.stepNumber,
        call:v?.toCallStacks,bet:v?.betStacks,reason:v?.nightEndReason,watch:w.ui.watchUp,help:w.ui.helpOpen,
        grips:[w.hands.left.holds,w.hands.right.holds],card:w.shop.card,open:w.shop.cardOpen,
        bought:w.shop.bought.map(b=>[b.uid,b.item]),seats:v&&Object.fromEntries(Object.entries(v.seats).map(([k,a])=>[k,a.dollars])),
        cash:all.filter(t=>t.owner==='You'&&(t.kind==='stack'||t.kind==='roll')).map(describe),
        row:all.filter(t=>t.kind==='card'&&t.data.seat==='You'&&t.data.spot==='row').map(describe)};
    };
    const advance=async({n,stop})=>{
      const v=window.vrPoker,before=v.state().tick;let done=false;
      for(let i=0;i<n;i++){
        const w=v.step(1),g=w.game,p=g.pending,t=w.tick-1;
        if(!v.seated()||w.mode!=='live'||w.seed!==16422||w.hands.autoplay)throw Error('left live game');
        if(g.happenings.length)log.events.push({tick:t,rows:structuredClone(g.happenings)});
        if(w.hands.moves.length||w.hands.presses.length)log.controls.push(structuredClone([t,w.hands.moves,w.hands.presses]));
        for(const row of w.things.happened)if(row.id===gift&&row.what==='hit')log.hits.push([t,structuredClone(row)]);
        for(const l of w.talk.started)if(l.lineId.startsWith('C10.'))log.lines.push([t,l.lineId]);
        const a=w.things.list.find(o=>o.id===gift);
        if(a)log.tracks.push([t,a.id,a.heldBy,a.where,a.asleep,a.owner,a.data.spot,!!a.data.path,[...a.p],[...a.q],
          g.view?.potDollars,g.view?.seats.You.dollars,g.view?.seats.Sal.dollars,a.data.keptTick,a.data.keptLeaves,a.data.pathT0]);
        if(stop==='ante')done=p?.actor==='You'&&p.what==='ante';
        if(stop==='catch')done=a?.data.keptTick===t;
        if(stop==='rest')done=a?.owner==='Sal'&&a.where==='table'&&a.asleep&&!a.data.path;
        if(stop==='turn')done=p?.actor==='You'&&p.what==='turn';
        if(done)break;
      }
      const prior=count;
      await new Promise((resolve,reject)=>{const end=performance.now()+45000;
        function frame(){if(count>prior)resolve();else if(performance.now()>end)reject(Error('no GL draw'));else requestAnimationFrame(frame)}
        requestAnimationFrame(frame)});
      const w=v.state();sample();log.frames.push([before,w.tick,count,performance.now()]);
      if(gift&&w.tick>=580&&w.tick<=780)log.pose.push(pose(w));
      log.cues=structuredClone(w.sound.events.filter(e=>targets.includes(e.id)&&e.action==='play'));
      return {...view(),done};
    };
    window.giftAudit={log,hashes,advance,view,track};
  },{files,targets});
  await page.goto(host.address+query);await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  console.log(time(),'lobby',await page.evaluate(()=>[innerWidth,innerHeight,document.body.dataset.page]));
  await page.locator('#sit').click();await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  await step(1);await snap('seat');await step(4500,'ante');await step(120);
  await snap('ante');
  report.id=await pickup();
  await point(await page.evaluate(()=>window.vrPoker.state().men.Sal.headDrawn.p),46);
  await snap('aim');assert(s.grips.includes(report.id));
  await page.keyboard.press('Shift+t');await page.mouse.up();
  const aimTick=s.tick;
  await step(39);
  for(let i=0;i<600;i++){
    await step(1);
    if(s.gift?.caught!=null)break;
    if([40,51,52,53].includes(s.tick-aimTick))await snap('approach-'+s.tick,true);
  }
  await snap('01-catch',true);
  const launch=s.gift.launch;
  const caughtTick=s.gift.caught,mid=s.tick+Math.max(1,Math.floor((launch-s.tick)/2));
  while(s.tick<=caughtTick+8){
    await step(1);
    if([1,4,8].includes(s.tick-caughtTick))await snap('held-'+s.tick,true);
  }
  while(s.tick<mid)await step(Math.min(4,mid-s.tick));
  await snap('02-palm',true);
  await step(launch-4-s.tick);
  while(s.tick<launch+4){
    await step(1);
    if(s.tick===launch+1)await snap('last-hold',true);
    else if([0,2,4].includes(s.tick-launch))await snap('release-'+s.tick,true);
  }
  await step(launch+8-s.tick);await snap('03-flight',true);
  await step(320,'rest');await snap('04-rest',true);
  await step(130);await snap('still-playing');
  report.ante=await pickup();assert.notEqual(report.id,report.ante);
  await point([-.04,felt,.09],82);assert(s.grips.includes(report.ante));await snap('physical-ante',true);await page.mouse.up();
  await step(4000,'turn');await snap('turn',true);
}catch(e){
  report.failure=e.stack;console.error(e);process.exitCode=1;
  if(report.pictures.length<5)try{gate('failure screenshot');await page.screenshot({path:out+'/failure.png'});console.log(time(),'failure screenshot exit 0')}catch(err){console.error(err)}
}finally{
  try{
    report.trace=await collect();const t=report.trace,events=t.events.flatMap(g=>g.rows);
    const id=report.id,shown=name=>report.snapshots.find(x=>x.name===name);
    const before=shown('ante'),caught=shown('01-catch'),rest=shown('04-rest'),last=shown('last-hold');
    const spent=events.filter(e=>e.kind==='money_spent');
    const cues=t.cues.filter(e=>e.id==='catch.palm'),starts=t.starts.filter(x=>x.m.id==='catch.palm');
    const pos=starts[0]?.panner?.coords?.map(a=>a?.value);
    const at=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===3&&a.every((v,i)=>Math.abs(v-b[i])<1e-6);
    report.checks={
      trusted:t.trusted.length>0&&t.trusted.every(e=>e.trusted)&&t.trusted.filter(e=>e.type==='keydown'&&e.code==='KeyT'&&e.shift).length===1,
      hit:t.hits.length===1&&t.hits[0][1].on==='Sal',
      payment:spent.length===1&&spent[0].what==='hands.cash:'+id&&spent[0].to==='Sal'&&spent[0].dollars===10,
      balances:!!rest&&before.bank-rest.bank===10&&rest.seats.Sal-before.seats.Sal===10&&before.pot===rest.pot&&
        rest.tableDollars.You===rest.bank&&rest.tableDollars.Sal===rest.seats.Sal&&before.step===rest.step,
      held:!!last&&[caught,shown('02-palm'),last].every(r=>r.gift.id===id&&r.gift.owner==='Sal'&&r.gift.keptBy==='Sal'&&
        r.gift.copies===1&&r.gift.where==='man'&&r.gift.path&&r.gift.launch===r.gift.pathT0&&at(r.gift.p,caught.gift.p)),
      rest:!!rest&&rest.gift.copies===1&&rest.gift.sleep&&rest.gift.owner==='Sal'&&rest.gift.where==='table'&&!rest.gift.path,
      cue:cues.length===1&&cues[0].tick===caught?.gift.caught&&at(cues[0].at,caught?.gift.p),
      native:starts.length===1&&starts[0].state==='running'&&starts[0].offset===0&&!starts[0].loop&&starts[0].m.take===cues[0]?.take,
      placed:at(pos,caught?.gift.p),postMix:t.mix.some(r=>r[2]==='running'&&r[4]>0),
      play:s?.pending?.actor==='You'&&s.pending.what==='turn'&&events.some(e=>e.kind==='ante_paid'&&e.seat==='You'),
      noPageErrors:!report.errors.length
    };
    console.log(time(),JSON.stringify({spent,cues,starts,lines:t.lines,checks:report.checks}));
    if(!Object.values(report.checks).every(Boolean))process.exitCode=1;
  }catch(e){console.error(e);process.exitCode=1}
  report.missing=host.missing;save();await qa.close();await host.close();
  gate('final seal and status');report.endSeal=siteHash(dir);report.status=git('status','--porcelain');save();
  assert.deepEqual(report.endSeal,seal);assert.equal(report.status,'');console.log(time(),'final seal and status exit 0');
}
