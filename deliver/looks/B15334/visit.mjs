// From detached X: node ../out/B15334/visit.mjs <fresh-output>
import {readFileSync as read,writeFileSync as write,statfsSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const load=p=>import(resolve(p));
const {chromium}=await load('node_modules/playwright/index.mjs');
const {serve}=await load('tools/hostcheck.mjs');
const {siteHash}=await load('tools/lib/frozen.mjs');
const site=resolve('out/work/play/site'), dest=resolve(process.argv[2]);
const git=(...a)=>execFileSync('git',a,{encoding:'utf8'}).trim();
const commit=git('rev-parse','HEAD'), identity=await siteHash(site);
assert.equal(commit,'39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb');
assert.equal(git('status','--porcelain'),'');
assert.equal(identity.sha256,'ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266');
const space=()=>{const f=statfsSync('.');assert(f.bavail*f.bsize>5368709120)};
space(); mkdirSync(dest);
const save=(n,v)=>write(dest+'/'+n+'.json',JSON.stringify(v,null,1)+'\n');
const url='?mode=capture&tier=rough&preset=night.later-after-bust&seed=15331&w=960&h=540';
const events=[],talk=[],errors=[],pics=[],batches=[];
const report={commit,identity,url,start:new Date(),errors,pics,batches};
const host=await serve(site);
let browser;
try{
 browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--renderer-process-limit=1']});
 report.browser=browser.version();
 const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
 page.setDefaultTimeout(120000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400) errors.push([r.url(),r.status()])});
 page.on('requestfailed',r=>errors.push([r.url(),r.failure()?.errorText]));
 await page.route('**/*',r=>r.request().url().startsWith(host.address)||/^(blob|data|about):/.test(r.request().url())?r.continue():r.abort());
 await page.goto(host.address+url);
 await page.waitForFunction(()=>!!window.vrPoker);
 const start=await page.evaluate(async()=>{await vrPoker.ready;return vrPoker.info()});
 save('initial',start);
 console.log(start.game,start.seed,start.mode,start.preset,start.tier);
 assert.deepEqual([start.game.tick,start.game.autoplay,start.game.over,start.seed,start.mode,start.preset,start.tier],[0,false,false,15331,'capture','night.later-after-bust','rough']);
 assert.equal(await page.evaluate(()=>vrPoker.setAutoplay(true)),true);
 let s={tick:0,n:0,quiet:0,maxQuiet:0,top:0,house:0,deck:0,cash:0,faults:{},over:false,greet:false,pot:false};
 while(!s.over && s.tick<432000){
  const r=await page.evaluate(s=>{
   const events=[],talk=[];
   const check=(ok,k,d)=>{if(!ok) s.faults[k]??=[s.tick,d]};
   let pic=null;
   for(let j=0;j<1000&&!s.over&&s.tick<432000;j++){
    const w=vrPoker.step(1),g=w.game,v=g.view;
    s.tick++;
    check(w.tick===s.tick&&w.hands.autoplay,'clock',w.tick);
    check(g.happeningsBefore===s.n,'eventContinuity',g.happeningsBefore);
    s.quiet=g.happenings.length?0:s.quiet+1;
    s.maxQuiet=Math.max(s.maxQuiet,s.quiet);
    for(const h of g.happenings){
     s.n++;events.push({...h,observed:s.tick});
     if(h.kind==='man_tops_up')s.top+=h.dollars;
     if(h.kind==='money_spent'&&h.to==='house')s.house+=h.dollars;
     if(h.kind==='night_ended')s.house-=h.givenBack||0;
     if(!s.pot&&h.kind==='pot_pushed'){pic='pushed';s.pot=true}
    }
    for(const l of w.talk.started){
     talk.push({...l,observed:s.tick});
     if(!s.greet&&l.momentId==='B12.m06'){pic='welcome';s.greet=true}
    }
    const ids=new Set();let count=0,deck=true;
    for(const t of w.things.list)if(t.kind==='card'){
     const i=t.data?.index;count++;ids.add(i);
     if(!(Number.isInteger(i)&&i>=0&&i<52&&t.id==='card.'+i&&t.data.rank===(i>>2)+2&&t.data.suit==='cdhs'[i&3])){
      check(false,'card',[t.id,t.data]);deck=false;
     }
    }
    check(count===52&&ids.size===52,'count',[count,ids.size]);
    if(count===52&&ids.size===52&&deck)s.deck++;
    const amounts=v.order.map(a=>v.seats[a].dollars);
    const ok=amounts.length===4&&[...amounts,v.potDollars,s.house].every(a=>Number.isInteger(a)&&a>=0)&&
      amounts.reduce((a,b)=>a+b,v.potDollars+s.house)===v.totalDollars&&v.totalDollars===800+s.top;
    check(ok,'money',[amounts,v.potDollars,s.house,v.totalDollars,s.top]);
    if(ok)s.cash++;
    s.over=g.over;
    if(s.over)pic='end';
    if(pic)break;
   }
   return {s,events,talk,pic};
  },s);
  s=r.s;events.push(...r.events);talk.push(...r.talk);
  batches.push([s.tick,s.deck,s.cash,s.n,s.maxQuiet,s.top,s.house,talk.length]);
  if(r.pic){
   space();
   const png=await page.evaluate(()=>vrPoker.still('eyes'));
   write(dest+'/'+r.pic+'.png',Buffer.from(png.split(',')[1],'base64'));pics.push([s.tick,r.pic]);
  }
  if(r.pic||batches.length%20===0)console.log(new Date(),batches.at(-1),r.pic,s.faults);
  report.state=s;
 }
 save('final',await page.evaluate(()=>({info:vrPoker.info(),view:vrPoker.state().game.view})));
 const at=k=>events.filter(e=>e.kind===k);
 const lines=talk.filter(l=>l.what==='line'),once=new Set(JSON.parse(read('script/moments.json')).moments.flatMap(m=>m.entries.filter(e=>e.repeat==='once').map(e=>e.id)));
 const seen=new Set();
 report.adjacent=lines.filter((l,i)=>i&&lines[i-1].lineId===l.lineId);
 report.repeats=talk.filter(l=>once.has(l.lineId)&&(seen.has(l.lineId)||!seen.add(l.lineId)));
 report.lines=lines.length;report.distinct=new Set(lines.map(l=>l.lineId)).size;report.once=seen.size;
 report.kinds=Object.fromEntries([...new Set(events.map(e=>e.kind))].map(k=>[k,at(k).length]));
 report.ending=at('night_ended');
 console.log(events[0],lines[0],report.ending,report.kinds,s);
 assert(s.over&&s.maxQuiet<=7200&&s.deck===s.tick&&s.cash===s.tick&&events.length===s.n);
 assert.deepEqual([s.faults,errors,report.adjacent,report.repeats],[{},[],[],[]]);
 assert.deepEqual([events[0].kind,events[0].nightNumber,events[0].lastNightBust,events[0].seed],['night_started',4,true,15331]);
 assert.deepEqual([lines[0].momentId,lines[0].lineId],['B12.m06','B12.22']);
 assert(!talk.some(l=>/^E[12]\.|^E3\.m01$/.test(l.momentId)));
 assert.equal(report.ending.length,1);
 assert(at('pot_ended').length>0);
 report.complete=true;
}finally{
 await browser?.close();await host.close();report.finish=new Date();
 save('report',report);save('events',events);save('talk',talk);
}
