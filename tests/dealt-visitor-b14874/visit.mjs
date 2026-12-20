// From a clean c56b406 checkout after npm run build: node <external>/visit.mjs <fresh output> < commands.txt
import {readFileSync,mkdirSync,writeFileSync,statfsSync} from 'node:fs';
import {createInterface} from 'node:readline';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const lib = name => import(process.cwd()+'/tools/lib/'+name+'.mjs');
const {launch}=await lib('browser'), {serveDirs}=await lib('frozen');
const {pixelOf,planOf}=await lib('visitor-plan');
const dir=process.argv[2]; mkdirSync(dir);
const stamp=JSON.parse(readFileSync('dist.stamp.json'));
assert.equal(stamp.commit,'c56b40687722a9e0d6282db8cf87084ebcedda4f');
assert.equal(stamp.changes,'');
assert.equal(execFileSync('git',['rev-parse','HEAD']).toString().trim(),stamp.commit);
assert.equal(execFileSync('git',['status','--porcelain']).length,0);
function disk(){const s=statfsSync('.');assert(s.bavail*s.bsize>=5e9)}
disk();
const server=await serveDirs(['dist']);
const {browser,page,consoleLines}=await launch({width:1280,height:720,frameLimit:true});
const report={stamp,browser:browser.version(),url:'/?seed=1987',errors:[],heads:[],commands:[],inputs:[],states:[],pictures:[],events:[]};
const rows=[];
const save=(name,data)=>writeFileSync(dir+'/'+name,JSON.stringify(data)+'\n');
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()]);if(r.url().includes('-head.'))report.heads.push(new URL(r.url()).pathname)});
let at=[640,432],tick;
async function step(n,until=''){
  const data=await page.evaluate(([n,until])=>{
    const v=window.vrPoker, events=[], rows=[];
    let w=v.state();
    for(let i=0;i<n;i++){
      w=v.step(1);
      const {tick,things,hands,game,shop}=w;
      if(hands.autoplay)throw Error('autoplay');
      for(const e of game.happenings)if(!['reader_cards','line_said'].includes(e.kind)) events.push([tick,'game',structuredClone(e)]);
      for(const e of things.happened)if(/^card\.|^house_card/.test(e.id))events.push([tick,'table',structuredClone(e)]);
      for(const e of hands.moves)events.push([tick,'move',structuredClone(e)]);
      for(const e of hands.presses)events.push([tick,'press',e]);
      for(const e of things.cardThrows??[])events.push([tick,'throw',structuredClone(e)]);
      const cards=things.list.filter(t=>t.kind==='card' && t.owner==='You').map(t=>[t.id,t.data.slot,t.data.spot,t.where,t.heldBy,...t.p]);
      if(cards.length || rows.length)rows.push([tick,hands.left.holds,hands.right.holds,...things.handWas.right.p,shop.cardOpen,game.view?.seats.You.dollars,game.view?.potDollars,cards]);
      if(until==='ask'&&(game.pending?.actor==='You'||game.view?.handNumber>1))break;
      if(until==='grip'&&(hands.left.holds||hands.right.holds))break;
      if(until==='air'&&cards.some(c=>c[3]==='air'))break;
    }
    return {tick:w.tick,events,rows};
  },[n,until]);
  tick=data.tick;rows.push(...data.rows);report.events.push(...data.events);
}
async function state(){
 const s=await page.evaluate(()=>{
   const w=window.vrPoker.state(),v=w.game.view;
   const cards=w.things.list.filter(t=>t.kind==='card'&&t.owner==='You').sort((a,b)=>a.data.slot-b.data.slot);
   const item=t=>[t.id,t.data.slot,t.data.spot,t.where,t.heldBy,t.asleep,t.p,t.data.rank,t.data.suit];
   return {tick:w.tick,pending:w.game.pending,view:v,things:w.things.list.filter(t=>t.kind==='stack').map(t=>({id:t.id,p:t.p,owner:t.owner})),
     cards:cards.map(item),house:item(w.things.list.find(t=>t.id==='house_card')),holds:[w.hands.left.holds,w.hands.right.holds],
     open:w.shop.cardOpen,bought:w.shop.bought,orders:w.shop.orders,deck:new Set(w.things.list.filter(t=>t.kind==='card').map(t=>t.id)).size};
 });
 s.plan=planOf({...s,anteStacks:1,lineRadius:.16,moves:['swap']});delete s.things;
 report.states.push(s);
 console.log(JSON.stringify([s.tick,s.pending,s.plan,s.holds,s.open,s.view?.seats.You.dollars,s.view?.potDollars,s.cards.map(c=>c.slice(0,5)),s.house[6]]));
}
async function aim(target,n=10,interval=6,rest=18,linear=false){
 const from=at;
 for(let i=1;i<=n;i++){
  const {screen,box}=await page.evaluate(t=>{
    const v=window.vrPoker,w=v.state(),b=document.querySelector('#view').getBoundingClientRect();
    const p=Array.isArray(t)?t:t==='Sal'?w.men.Sal.headDrawn.p:w.things.list.find(o=>o.id===t).p;
    return {screen:v.mouseAt(p),box:b.toJSON()};
  },target);
  assert(screen&&screen.every(x=>Math.abs(x)<=1),JSON.stringify({screen,target}));
  const to=pixelOf(screen,box),u=i/n,k=linear?u:u*u*(3-2*u);
  at=from.map((a,j)=>a+(to[j]-a)*k);
  await page.mouse.move(...at);report.inputs.push([tick,'move',...at]);await step(interval);
 }
 await step(rest);
}
async function run(cmd){
 const [op,a,b,c,d,e]=cmd;report.commands.push([tick,cmd]);
 if(op==='go')await aim(a,b,c,d,e);
 else if(op==='step')await step(a,b);
 else if(op==='key'){
   report.inputs.push([tick,'key',a]);await page.keyboard.down(a);await step(b??2);await page.keyboard.up(a);await step(c??10);
 }else if(op==='throw'){
   report.inputs.push([tick,'Shift+T','up']);await page.keyboard.press('Shift+KeyT');await page.mouse.up();await step(140,'air');
 }else if(op==='down'||op==='up'){
   const el=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,at);
   assert.equal(el,'view');report.inputs.push([tick,op,...at]);await page.mouse[op]();await step(a??60,b);
 }else if(op==='shot'){
   disk();
   await page.evaluate(async()=>{const gl=document.querySelector('#view').getContext('webgl2');
     for(let i=0;i<2;i++){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(requestAnimationFrame)}});
   await page.screenshot({path:dir+'/'+a+'.jpg',type:'jpeg',quality:87});
   report.pictures.push([tick,a]);
 }else throw Error('bad action '+op);
}
try{
 const r=await page.goto(server.address+'?seed=1987',{timeout:120000});report.http=r.status();
 await page.waitForFunction(()=>window.vrPoker?.ready,null,{timeout:180000});await page.evaluate(()=>window.vrPoker.ready);
 report.sit=await page.locator('#sit').innerText();await page.click('#sit');
 await page.waitForFunction(()=>window.vrPoker.seated());
 await step(1);report.first=tick;await step(12000,'ask');await state();
 const input=createInterface({input:process.stdin});
 for await(const line of input){
   if(line==='done')break;
   try{for(const cmd of JSON.parse(line))await run(cmd)}
   catch(e){report.errors.push([tick,String(e)]);console.error(e)}
   await state();save('receipt.json',report);save('ticks.json',rows);
 }
}finally{
 report.console=consoleLines.filter(x=>/error/i.test(JSON.stringify(x))).slice(-5);
 save('receipt.json',report);save('ticks.json',rows);await browser.close();await server.close();
}
