// From clean pin: node --import tsx /absolute/money.mjs /external/output [--preflight]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,statfsSync,mkdtempSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const sha='157a32d30928d2c5db1c9706bcd486ef2e59183a',tree='465bd32fb484477e59584a51904ded4f61167095';
const out=process.argv[2],root=process.cwd(),deadline=Math.min(Date.now()+49*60000,Date.parse('2026-12-21T07:07:00-07:00'));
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
const config=json('config/showcase.json'),list=json('public/audio/manifest.json'),targets=['cards.deal','money.push','watch.button'];
const files=[];
for(const id of targets)for(const {dir,ext} of Object.values(list.sets))for(const [take,piece] of list.items[id].pieces.entries()){
  const path='audio/'+dir+'/'+piece.file+'.'+ext,raw=readFileSync('public/'+path);
  files.push({id,take,path,length:raw.length,sha256:digest(raw)});
}
const viewport={width:1280,height:720},query='?preset=night.later&seed=16404&w=640&h=360';
assert(viewport.width>820);assert(files.length>0);assert.equal(config.game.commitSeconds*config.clock.tickHz,72);
for(const path of ['parts/PARTS.json','tests/hands.mouse-table.test.ts','audio/FORMAT.json','package-lock.json'])assert.equal(git('hash-object',path),git('rev-parse','HEAD:'+path));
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
const save=()=>writeFileSync(out+'/money.json',JSON.stringify(report,null,2)+'\n');
page.on('pageerror',e=>report.errors.push(e.message));
page.on('response',r=>{const path=new URL(r.url()).pathname;if(r.status()>=400||/packs|money\./.test(path))report.requests.push([path,r.status()])});
const collect=()=>page.evaluate(async()=>{const q=window.cashAudit;await Promise.all(q.hashes);return q.log});
let s;
async function snap(name,picture=false){
  s=await page.evaluate(()=>window.cashAudit.view());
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
    const n=Math.min(count,12);
    s=await page.evaluate(opts=>window.cashAudit.advance(opts),{n,stop});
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
async function key(k,n=4){await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(2)}
async function carry(phase,i){
  const t=s.cash.filter(m=>m.spot==='pile'&&m.where==='table'&&m.sleep&&!m.past&&m.id.startsWith('stack.')).sort((a,b)=>b.p[1]-a.p[1])[0];
  assert(t,'no free top stack');
  await page.evaluate(id=>window.cashAudit.track(id),t.id);
  await point(t.p,26);await page.mouse.down();await step(210,'holding');
  assert(s.grips.includes(t.id),'wrong grip '+JSON.stringify(s.grips));await step(30);
  await point([[-.04,.04,0,-.09,.09][i],felt,i<2?.09:.018],82);
  assert(s.grips.includes(t.id));await snap(phase+'-held-'+i,phase==='turn1'&&i===0);
  await page.mouse.up();await step(14);
  if(phase==='ante'||phase==='turn1')await snap(phase+'-release-'+i);
}
try{
  await page.addInitScript(({files,targets})=>{
    const log={trusted:[],starts:[],decodes:[],cues:[],events:[],frames:[],tracks:[],mix:[],controls:[]},hashes=[];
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
    let analyser;
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...args){
      const result=connect.call(this,dest,...args);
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
      if(m)log.starts.push({tick:tick(),m,args,now:this.context.currentTime,offset:args[1]??0,state:this.context.state,utc:new Date().toISOString()});
      return result;
    };
    let count=0;
    const gl=WebGL2RenderingContext.prototype,draw=gl.drawElements;
    gl.drawElements=function(...args){const result=draw.apply(this,args);count++;return result};
    const watched=new Set();
    function track(id){watched.add(id)}
    const describe=t=>({id:t.id,p:t.p,sleep:t.asleep,where:t.where,spot:t.data.spot,owner:t.owner,by:t.heldBy,path:!!t.data.path,past:Math.hypot(t.p[0],t.p[2])<.16||t.p[2]<0});
    const view=()=>{
      const w=window.vrPoker.state(),v=w.game.view,all=w.things.list;
      return {tick:w.tick,seed:w.seed,mode:w.mode,autoplay:w.hands.autoplay,seated:window.vrPoker.seated(),pending:w.game.pending,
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
        if(!v.seated()||w.mode!=='live'||w.seed!==16404||w.hands.autoplay)throw Error('left live game');
        if(g.happenings.length)log.events.push({tick:t,rows:structuredClone(g.happenings)});
        if(w.hands.moves.length||w.hands.presses.length)log.controls.push(structuredClone([t,w.hands.moves,w.hands.presses]));
        for(const id of watched){
          const a=w.things.list.find(o=>o.id===id);
          if(!a)continue;
          const status=[id,a.heldBy,a.where,a.asleep,a.owner,a.data.spot,!!a.data.path];
          const prev=log.tracks.findLast(r=>r[1]===id);
          if(!prev||status.some((x,i)=>x!==prev[i+1])||(!a.asleep&&t%6===0)||t-prev[0]>=60||g.happenings.length)
            log.tracks.push([t,...status,[...a.p],[...a.v],g.view?.potDollars,g.view?.seats.You.dollars,structuredClone(w.hands.reading)]);
        }
        if(stop==='ante')done=p?.actor==='You'&&p.what==='ante';
        if(stop==='bought')done=w.shop.bought.length>0;
        if(stop==='holding')done=!!(w.hands.right.holds||w.hands.left.holds);
        if(stop.startsWith('next:'))done=p?.actor==='You'&&g.stepNumber!==Number(stop.slice(5));
        if(stop==='leave')done=!!g.view?.nightOver;
        if(done)break;
      }
      const prior=count;
      await new Promise((resolve,reject)=>{const end=performance.now()+45000;
        function frame(){if(count>prior)resolve();else if(performance.now()>end)reject(Error('no GL draw'));else requestAnimationFrame(frame)}
        requestAnimationFrame(frame)});
      const w=v.state();sample();log.frames.push([before,w.tick,count,performance.now()]);
      log.cues=structuredClone(w.sound.events.filter(e=>targets.includes(e.id)&&e.action==='play'));
      return {...view(),done};
    };
    window.cashAudit={log,hashes,advance,view,track};
  },{files,targets});
  await page.goto(host.address+query);await page.waitForFunction(()=>window.vrPoker?.ready);await page.evaluate(()=>window.vrPoker.ready);
  console.log(time(),'lobby',await page.evaluate(()=>[innerWidth,innerHeight,document.body.dataset.page]));
  await page.locator('#sit').click();await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
  await step(1);await snap('seat');await step(4500,'ante');await step(120);
  await snap('ante');const initial=s.bank,tab='shop.category:Buy it again';
  for(const press of [tab,'shop.tile:glass','shop.buy']){
    const w=await page.evaluate(()=>{const w=window.vrPoker.state();return {shop:{card:w.shop.card,cardOpen:w.shop.cardOpen},things:{list:w.things.list.filter(t=>t.kind==='house_card')},hands:{left:{holds:w.hands.left.holds},right:{holds:w.hands.right.holds}}}});
    const [x,y,u,v]=getHouseCardLayout(cardStateOfWorld(w)).regions.find(r=>r.press===press).uv;
    await point(cardPointOfUv(cardPoseOfWorld(w),(x+u)/2,(y+v)/2),40);
    await page.mouse.down();await step(8);await page.mouse.up();await step(120);
    await snap(press);
  }
  if(s.bank===initial-10&&!s.bought.length)await step(3200,'bought');
  await step(100);await snap('purchase');
  let turns=0;
  for(let decision=0;decision<14;decision++){
    const phase=s.pending?.what,prev=s.step;
    assert.equal(s.pending?.actor,'You');
    if(phase==='ante'&&s.hand>1)break;
    if(phase==='ante')await carry('ante',0);
    else if(phase==='turn'){
      turns++;
      await snap('turn'+turns,turns===1);
      const need=s.call||(turns===1?s.bet:0);
      if(need>0){
        for(let i=0;i<need&&s.step===prev;i++)await carry('turn'+turns,i);
      }else{await point([.1,felt,.3],30);await key('Space')}
    }else if(phase==='draw'){
      await snap('draw',true);await point([.1,felt,.3],30);await key('Space');
    }else if(phase==='show'){
      await snap('show');assert.equal(s.row.length,5);
      const mid=[0,1,2].map(i=>s.row.reduce((v,c)=>v+c.p[i]/5,0));
      await point(mid,52);await page.mouse.down();await step(220,'holding');
      assert(s.grips.includes('fan.You'));await step(40);await key('f');await key('f');await step(150);await page.mouse.up();
    }else throw Error('unhandled prompt '+phase);
    if(s.step===prev||s.pending?.actor!=='You')await step(5600,'next:'+prev);
    await step(35);await snap('decision-'+decision);
  }
  assert.equal(s.pending.what,'ante');assert.equal(s.hand,2);await snap('payout',true);
  await point([.1,felt,.3],50);await key('w');await step(160);await key('h');await step(160);await snap('watch');
  await page.keyboard.down('l');await step(800,'leave');await page.keyboard.up('l');await snap('left');
}catch(e){
  report.failure=e.stack;console.error(e);process.exitCode=1;
  if(report.pictures.length<4)try{gate('failure screenshot');await page.screenshot({path:out+'/failure.png'});console.log(time(),'failure screenshot exit 0')}catch(err){console.error(err)}
}finally{
  try{
    report.trace=await collect();const t=report.trace,events=t.events.flatMap(g=>g.rows);
    const own=k=>events.some(e=>e.kind===k&&e.seat==='You');
    const paid=events.find(e=>e.kind==='pot_ended'),pushed=events.find(e=>e.kind==='pot_pushed'),end=events.find(e=>e.kind==='hand_ended');
    report.checks={
      trusted:t.trusted.length>0&&t.trusted.every(e=>e.trusted&&e.code!=='KeyA'),
      bought:events.some(e=>e.kind==='money_spent'&&e.to==='house'&&e.what==='glass'),
      ante:own('ante_paid'),deal:events.some(e=>e.kind==='deal_done'),
      wager:events.some(e=>e.kind==='move'&&e.seat==='You'&&['bet','raise','call'].includes(e.move)),
      draw:own('cards_swapped'),shown:own('hand_shown'),
      payout:!!(paid&&pushed&&end)&&paid.winners.every(a=>pushed.to.includes(a)),
      leave:s?.reason==='left'&&events.filter(e=>e.kind==='player_left').length===1&&t.controls.filter(r=>r[2].includes('watch.leave')).length===1,
      postMix:t.mix.some(r=>r[2]==='running'&&r[4]>0),noPageErrors:!report.errors.length
    };
    console.log(time(),JSON.stringify({paid,pushed,end,checks:report.checks}));
    if(!Object.values(report.checks).every(Boolean))process.exitCode=1;
  }catch(e){console.error(e);process.exitCode=1}
  report.missing=host.missing;save();await qa.close();await host.close();
  gate('final seal and status');report.endSeal=siteHash(dir);report.status=git('status','--porcelain');save();
  assert.deepEqual(report.endSeal,seal);assert.equal(report.status,'');console.log(time(),'final seal and status exit 0');
}
