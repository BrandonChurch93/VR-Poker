// From clean pin: node --import tsx /absolute/camera.mjs /external/output [--preflight]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statfsSync,mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sha='a8dd5ed500cfca3a0bcc298665adf6ec59ed7639',tree='d4805c80a7cc901873487f1260fa5bbea83142f9';
const out=process.argv[2],root=process.cwd(),deadline=Date.now()+38*60000;
const time=()=>new Date().toLocaleString('en-US',{timeZone:'America/Boise',hour12:false});
function gate(name){const {bavail,bsize}=statfsSync('.');console.log(time(),name,'free',bavail*bsize);assert(bavail*bsize>=5368709120)}
const git=(...a)=>execFileSync('git',a).toString().trim();
const digest=b=>createHash('sha256').update(b).digest('hex');
const json=f=>JSON.parse(readFileSync(f));
const read=f=>import(root+'/'+f);
gate('pin and module inventory');
assert.equal(git('rev-parse','HEAD'),sha);assert.equal(git('rev-parse','HEAD^{tree}'),tree);assert.equal(git('status','--porcelain'),'');
const {getHouseCardLayout}=await read('src/shop/card.ts');
const {cardStateOfWorld,cardPoseOfWorld,cardPointOfUv}=await read('src/shop/touch.ts');
const {buildSite,siteHash,serveDirs}=await read('tools/lib/frozen.mjs');
const {packDistAssets}=await read('tools/pack-assets.mjs');
const {launch}=await read('tools/lib/browser.mjs');
const config=json('config/showcase.json'),list=json('public/audio/manifest.json'),targets=['camera.shot','camera.charge','camera.print'];
const files=[];
for(const id of targets)for(const {dir,ext} of Object.values(list.sets))for(const [take,piece] of list.items[id].pieces.entries()){
  const path='audio/'+dir+'/'+piece.file+'.'+ext,raw=readFileSync('public/'+path);
  files.push({id,take,path,length:raw.length,sha256:digest(raw)});
}
const viewport={width:1280,height:720},query='?preset=night.later&seed=37&w=800&h=450';
assert(viewport.width>820);assert.equal(files.length,10);
assert.equal(config.clock.tickHz*config.shop.cameraRechargeSeconds,180);
assert.equal(digest(readFileSync('src/hands/sources/mouse.ts')),'9eb6d25aebce7b94791df3e72a28fae789c137231ed8e9925604f128020c1c6b');
for(const path of ['parts/PARTS.json','tests/B16365/camera-tap.test.ts','audio/FORMAT.json','package-lock.json'])assert.equal(git('hash-object',path),git('rev-parse','HEAD:'+path));
for(const fn of [getHouseCardLayout,cardStateOfWorld,cardPoseOfWorld,cardPointOfUv,buildSite,siteHash,serveDirs,packDistAssets,launch])assert.equal(typeof fn,'function');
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
gate('launch desktop visit');
const qa=await launch({...viewport,frameLimit:true,extraArgs:['--disable-background-networking']});
const {page}=qa;page.setDefaultTimeout(90000);
const report={sha,tree,build,packed,seal,files,query,viewport,browser:qa.browser.version(),snapshots:[],pictures:[],inputs:[],requests:[],errors:[]};
const save=()=>writeFileSync(out+'/camera.json',JSON.stringify(report,null,2)+'\n');
page.on('pageerror',e=>report.errors.push(e.message));
page.on('response',r=>{const path=new URL(r.url()).pathname;if(r.status()>=400||/packs|camera\./.test(path))report.requests.push([path,r.status()])});
const collect=()=>page.evaluate(async()=>{const q=window.cameraAudit;await Promise.all(q.hashes);return q.log});
let s;
async function snap(name,picture=false){
  s=await page.evaluate(()=>window.cameraAudit.view());
  report.snapshots.push({name,...s});console.log(time(),name,JSON.stringify(s));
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
    const n=Math.min(count,12);
    s=await page.evaluate(opts=>window.cameraAudit.advance(opts),{n,stop});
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
const place=async()=>{await point([-.18,config.seat.tableHeightM,.29],68);await page.mouse.up();await step(260)};
async function take(){
  const id=s.camera.id;assert(s.camera.asleep&&s.camera.where==='table');
  await point(s.camera.p,32);await page.keyboard.down('e');await step(65);
  await point(s.camera.p,26);await page.mouse.down();await step(110);await page.keyboard.up('e');await step(95);
  await snap('grip-'+s.tick);assert.equal(s.right.holds,id);assert.equal(s.right.blend,1);
  const grabbed=s.right.grabbedAt;
  await point(await page.evaluate(()=>window.vrPoker.state().men.Sal.headDrawn.p),95);
  return grabbed;
}
try{
  await page.addInitScript(({files,targets})=>{
    const log={trusted:[],starts:[],decodes:[],cues:[],flashes:[],events:[],frames:[],trigger:[]},hashes=[];
    const tick=()=>window.vrPoker?.state?.()?.tick;
    for(const type of ['click','keydown','keyup','pointerdown','pointerup','pointermove'])window.addEventListener(type,e=>{
      log.trusted.push({type,tick:tick(),code:e.code,id:e.target.id,x:e.clientX,y:e.clientY,trusted:e.isTrusted});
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
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const m=map.get(this.buffer),result=start.apply(this,args);
      log.starts.push({tick:tick(),m,args,now:this.context.currentTime,offset:args[1]??0,state:this.context.state,utc:new Date().toISOString()});
      return result;
    };
    let count=0;
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements;
    gl.drawElements=function(...args){const result=draw.apply(this,args);count++;return result};
    const view=()=>{
      const w=window.vrPoker.state(),v=w.game.view,c=w.things.list.find(t=>t.kind==='camera'),r=w.hands.right;
      return {tick:w.tick,seed:w.seed,mode:w.mode,autoplay:w.hands.autoplay,seated:window.vrPoker.seated(),pending:w.game.pending,
        hand:v?.handNumber,stage:v?.stage,bank:v?.seats.You.dollars,pot:v?.potDollars,step:w.game.stepNumber,
        right:{holds:r.holds,pinch:r.pinch,blend:r.gripBlend,grabbedAt:w.hands.more?.right?.grabbedAt},
        camera:c&&{id:c.id,p:c.p,where:c.where,asleep:c.asleep},card:w.shop.card,open:w.shop.cardOpen,
        bought:w.shop.bought.map(b=>[b.uid,b.item]),prints:w.shop.prints.map(p=>[p.id,p.tick,p.subject,p.developedAtTick]),
        papers:w.things.list.filter(t=>t.kind==='print').map(t=>[t.id,t.where]),flash:w.shop.flashTick};
    };
    const advance=async({n,stop})=>{
      const v=window.vrPoker,before=v.state().tick;let done=false;
      for(let i=0;i<n;i++){
        const w=v.step(1),g=w.game,p=g.pending,t=w.tick-1;
        if(!v.seated()||w.mode!=='live'||w.seed!==37||w.hands.autoplay)throw Error('left live game');
        if(g.happenings.length)log.events.push({tick:t,rows:structuredClone(g.happenings)});
        if(w.shop.flashTick===t)log.flashes.push(t);
        if(log.flashes.some(f=>t>=f&&t<f+5))log.trigger.push([t,w.hands.right.holds,w.hands.right.pinch,w.hands.more.right.grabbedAt]);
        if(stop==='ante')done=p?.actor==='You'&&p.what==='ante';
        if(stop==='delivered')done=w.shop.bought.length===1&&w.things.list.some(a=>a.kind==='camera'&&a.asleep&&a.where==='table');
        if(stop==='bet')done=p?.actor==='You'&&p.what==='turn';
        if(done)break;
      }
      const prior=count;
      await new Promise((resolve,reject)=>{const end=performance.now()+45000;
        function frame(){if(count>prior)resolve();else if(performance.now()>end)reject(Error('no GL draw'));else requestAnimationFrame(frame)}
        requestAnimationFrame(frame)});
      const w=v.state();log.frames.push([before,w.tick,count,performance.now()]);
      log.cues=structuredClone(w.sound.events.filter(e=>targets.includes(e.id)&&e.action==='play'));
      return {...view(),done};
    };
    window.cameraAudit={log,hashes,advance,view};
  },{files,targets});
  await page.goto(host.address+query);await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  console.log(time(),'lobby',await page.evaluate(()=>[innerWidth,innerHeight,document.body.dataset.page]));
  await page.locator('#sit').click();await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  await step(1);await snap('seat');await step(4500,'ante');await step(120);
  await snap('ante');const initial=s.bank,tab='shop.category:Fun and games';
  for(const press of [tab,tab,'shop.tile:camera','shop.buy']){
    const w=await page.evaluate(()=>{const w=window.vrPoker.state();return {shop:{card:w.shop.card,cardOpen:w.shop.cardOpen},things:{list:w.things.list.filter(t=>t.kind==='house_card')},hands:{left:{holds:w.hands.left.holds},right:{holds:w.hands.right.holds}}}});
    const [x,y,u,v]=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press).uv;
    await point(cardPointOfUv(cardPoseOfWorld(w),(x+u)/2,(y+v)/2),40);
    await page.mouse.down();await step(8);await page.mouse.up();await step(120);
    await snap(press);
  }
  await step(4500,'delivered');await step(120);await snap('01-camera',true);
  assert.equal(initial-s.bank,40);assert.deepEqual(s.bought,[[s.camera.id,'camera']]);
  const g1=await take(),first=s.tick;
  await page.keyboard.down('t');await step(1);await step(2);await page.keyboard.up('t');await step(15);
  await snap('02-first',true);
  await place();await snap('placed');assert.equal(s.right.holds,null);
  await page.keyboard.press('t');await step(2);
  const g2=await take(),second=s.tick;
  assert(g2>g1&&second-first>180);report.intended=[first,second];
  await page.keyboard.press('t');await step(1);await snap('shutter-closed');await step(1);await snap('shutter-open');
  await page.keyboard.press('t');await step(190);await snap('03-second',true);
  await place();await snap('before-ante');
  await page.keyboard.press('a');await step(1);await step(4500,'bet');await snap('04-betting',true);
}catch(e){
  report.failure=e.stack;console.error(e);process.exitCode=1;
  if(report.pictures.length<4)try{gate('failure screenshot');await page.screenshot({path:out+'/failure.png'});console.log(time(),'failure screenshot exit 0')}catch(err){console.error(err)}
}finally{
  try{
    report.trace=await collect();const t=report.trace,expected=report.intended??[];
    const starts=t.starts.filter(s=>s.m?.id),keys=t.trusted.filter(e=>e.code==='KeyT');
    report.matches=t.cues.map((cue,i)=>({cue,starts:starts.filter(s=>s.m.id===cue.id&&s.m.take===cue.take&&s.tick>=cue.tick&&s.tick<(t.cues.slice(i+1).find(c=>c.id===cue.id)?.tick??Infinity))}));
    const equal=a=>expected.length===2&&JSON.stringify(a)===JSON.stringify(expected);
    report.checks={
      trusted:t.trusted.length>0&&t.trusted.every(e=>e.trusted),quick:keys.filter(e=>e.tick===expected[1]).map(e=>e.type).join(',')==='keydown,keyup',
      flashes:equal(t.flashes),shots:equal(t.cues.filter(c=>c.id==='camera.shot').map(c=>c.tick)),
      charge:equal(t.cues.filter(c=>c.id==='camera.charge').map(c=>c.tick)),
      prints:!!s&&equal(s.prints.map(p=>p[1]))&&s.prints.every(p=>p[2]==='Sal'),
      noShake:!t.cues.some(c=>c.id==='camera.print')&&!starts.some(s=>s.m.id==='camera.print'),
      native:starts.length===4&&report.matches.length===4&&report.matches.every(m=>m.starts.length===1&&m.starts[0].offset===0&&m.starts[0].state==='running'),
      return:s?.stage==='before_draw'&&s.pending?.actor==='You'&&s.pending.what==='turn'&&s.right.holds===null
    };
    console.log(time(),JSON.stringify({keys,flashes:t.flashes,matches:report.matches,checks:report.checks}));
    if(!Object.values(report.checks).every(Boolean))process.exitCode=1;
  }catch(e){console.error(e);process.exitCode=1}
  report.missing=host.missing;save();await qa.close();await host.close();
  gate('final seal and status');report.endSeal=siteHash(dir);report.status=git('status','--porcelain');save();
  assert.deepEqual(report.endSeal,seal);assert.equal(report.status,'');console.log(time(),'final seal and status exit 0');
}
