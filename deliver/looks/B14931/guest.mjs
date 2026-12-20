// Standalone guest verification. Only mouse and keyboard inputs; read-only world, step clock.
import {createInterface} from 'node:readline';
import {writeFileSync,appendFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const {launch,closeBrowser}=await import(resolve('tools/lib/browser.mjs'));
const {serveDirs,buildSite}=await import(resolve('tools/lib/frozen.mjs'));
const target=resolve('../out/B14931');
const dir=target+'/site';
const log=(o)=>{const line=JSON.stringify(o);appendFileSync(target+'/run.jsonl',line+'\n');console.log(line)};
log({built:await buildSite(dir,{publicToo:false})});
const server=await serveDirs([dir,resolve('public')]);
const {browser,page}=await launch({width:840,height:700,frameLimit:true});
page.setDefaultTimeout(160000);
page.on('pageerror',err=>log({error:err.message}));
const rl=createInterface({input:process.stdin});
try{
 await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(server.address).origin?r.continue():r.abort());
 await page.goto(server.address+'?seed=1987&preset=night.later&tier=rough&w=480&h=400',{waitUntil:'load'});
 await page.waitForFunction(()=>!!window.vrPoker?.ready);
 await page.evaluate(()=>window.vrPoker.ready);
 await page.click('#sit');
 await page.waitForFunction(()=>window.vrPoker.seated()&&document.body.dataset.page==='seated');
 const box=await page.locator('#view').boundingBox();
 log({box,canvas:await page.evaluate(()=>{window.vrPoker.step(0);let c=document.querySelector('#view'); return [c.width,c.height]})});
 let id='';
 const read=async(n=0,prompt='',all=false)=>{
   const result=await page.evaluate(({n,prompt,id,all})=>{
     const v=window.vrPoker;
     let w=v.state();
     const start=w.tick, rows=[];
     const info=()=>{
       const g=w.game,t=g.view,h=w.hands,s=w.things.list.find(t=>t.id===id);
       const mine=w.things.list.filter(t=>t.owner==='You'&&t.kind==='stack'&&t.data.spot==='pile');
       const total=(spot,seat)=>w.things.list.reduce((sum,t)=>sum+(t.data.spot===spot&&(!seat||t.owner===seat)?(t.kind==='roll'?5:t.kind==='stack'?1:0):0),0);
       const row={t:w.tick,seed:w.seed,mode:w.mode,auto:h.autoplay,step:g.stepNumber,hand:t.handNumber,stage:t.stage,ask:g.pending,bank:t.seats.You.stacks,pot:t.potStacks,call:t.toCallStacks,
        physical:[total('pile','You'),total('pot')],copies:w.things.list.filter(t=>t.id===id).length,back:Object.values(w.men).filter(m=>m.handback?.id===id).length,
        pile:mine.length,head:h.head,holds:[h.left.holds,h.right.holds],moves:h.moves,events:g.happenings.map(e=>[e.kind,e.seat,e.count]),presses:h.presses};
       if (s) Object.assign(row,{owner:s.owner,spot:s.data.spot,where:s.where,p:[...s.p],asleep:s.asleep,held:s.heldBy,exit:s.data.stackExit,receipts:w.things.happened.filter(e=>e.id===id),xy:v.mouseAt(s.p),right:h.right.wrist.p,left:h.left.wrist.p});
       return row;
     };
     while(w.tick<start+n&&!w.game.over){
       w=v.step(1);
       if(id||w.game.happenings.length||w.hands.moves.length||w.hands.presses.length)rows.push(JSON.parse(JSON.stringify(info())));
       if(prompt&&w.game.pending?.actor==='You'&&(prompt==='any'||w.game.pending.what===prompt))break;
     }
     const result={start,rows,end:info()};
     if(all)result.cash=w.things.list.filter(t=>t.owner==='You'&&t.kind==='stack').map(t=>[t.id,t.where,t.p,v.mouseAt(t.p)]);
     return result;
   },{n,prompt,id,all});
   appendFileSync(target+'/ticks.jsonl',JSON.stringify(result)+'\n');
   const notices=result.rows.filter(r=>r.moves.length||r.presses.length||r.receipts?.length||r.events.some(e=>e[1]==='You'));
   log({start:result.start,end:result.end,cash:result.cash,notices:notices.map(r=>[r.t,r.moves,r.presses,r.receipts,r.events])});
 };
 await read(4000,'ante');
 for await(const line of rl){
  if(line==='end')break;
  try{
   for(const [op,a,b] of JSON.parse(line)){
    log({op,a,b});
    if(op==='id')id=a;
    if(op==='wait')await read(a,b);
    if(op==='list')await read(0,'',true);
    if(op==='key')await page.keyboard.press(a);
    if(op==='move')await page.mouse.move(box.x+(1+a)*box.width/2,box.y+(1-b)*box.height/2);
    if(op==='down')await page.mouse.down();
    if(op==='up')await page.mouse.up();
    if(op==='frame'){
      const [tick,png,stats]=await page.evaluate(()=>{const v=window.vrPoker;return [v.state().tick,v.still('eyes'),v.stats()]});
      const bytes=Buffer.from(png.split(',')[1],'base64');
      writeFileSync(target+'/'+tick+'-'+a+'.png',bytes,{flag:'wx'});
      log({tick,frame:a,calls:stats.calls,sha:createHash('sha256').update(bytes).digest('hex')});
    }
   }
  }catch(e){log({error:e.message})}
 }
}finally{await closeBrowser(browser);await server.close()}
