// B15272. Run from the T repo using node --import tsx. DOM observers only.
import {launch,browserVersion} from '../../../tools/lib/browser.mjs';
import {serve} from '../../../tools/hostcheck.mjs';
import {siteHash} from '../../../tools/lib/frozen.mjs';
import {pixelOf,looseStacks} from '../../../tools/lib/visitor-plan.mjs';
import {cardPoseOfWorld,cardPointOfUv,cardStateOfWorld} from '../../../src/shop/touch.ts';
import {getHouseCardLayout} from '../../../src/shop/card.ts';
import {LINE} from '../../../src/scenes/table/layout.ts';
import {resolve} from 'node:path';
import {statfsSync} from 'node:fs';
import assert from 'node:assert/strict';
const site=resolve('out/work/play/site'),dir=resolve('out/work/B15272');
function guard(){const d=statfsSync('.');assert(d.bavail*d.bsize>=5*2**30)}
const log=(label,data)=>console.log(JSON.stringify({at:new Date(),label,data}));
guard();
const before=siteHash(site);
assert.equal(before.sha256,'151fdf54952f3d916ceb7f96369101d5de79f731a916f477c9d4c153babc67e8');
log('start',{before,browser:browserVersion().version});
const s=await serve(site);
const {page,close,consoleLines}=await launch({width:1280,height:720,frameLimit:true});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.text().startsWith('B15272 '))log('event',JSON.parse(m.text().slice(7)))});
page.setDefaultTimeout(90000);
const read=()=>page.evaluate(()=>{
  const w=window.vrPoker.state(),v=w.game.view,q=w.shop;
  return {tick:w.tick,seed:w.seed,mode:w.mode,pending:w.game.pending,hand:v?.handNumber,pot:v?.potDollars,balances:Object.fromEntries(Object.entries(v?.seats||{}).map(([k,t])=>[k,t.dollars])),open:q.cardOpen,card:q.card,orders:q.orders,bought:q.bought,spends:q.spends,holds:[w.hands.left.holds,w.hands.right.holds],say:document.querySelector('#say')?.textContent};
});
const shot=async name=>{guard();log(name,await read());await page.screenshot({path:dir+'/'+name+'.jpg',quality:92,type:'jpeg',timeout:90000})};
const wait=async(fn,arg,timeout=100000)=>{await page.waitForFunction(fn,arg,{polling:250,timeout})};
const elapsed=async n=>{const t=(await read()).tick;await wait(t=>window.vrPoker.state().tick>=t,t+n)};
const aim=async(point,steps=10)=>{
  const {xy,box}=await page.evaluate(p=>{const c=document.querySelector('#view');return {xy:window.vrPoker.mouseAt(p),box:c.getBoundingClientRect().toJSON()}},point);
  const [x,y]=pixelOf(xy,box);
  assert(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)===document.querySelector('#view'),[x,y]));
  log('aim',{point,x,y}); await page.mouse.move(x,y,{steps}); return [x,y];
};
const tab=async()=>{
  const w=await page.evaluate(()=>window.vrPoker.state());
  const pose=cardPoseOfWorld(w),tab=getHouseCardLayout(cardStateOfWorld(w)).tabs.find(t=>t.id==='Bad ideas');
  const [a,b,c,d]=tab.uv; const point=cardPointOfUv(pose,(a+c)/2,(b+d)/2);
  log('tab',{how:pose.how,uv:tab.uv});const [x,y]=await aim(point);
  await elapsed(12);
  await page.mouse.click(x,y,{delay:85});
  await elapsed(100);
};
try{
 const res=await page.goto(s.address+'?seed=7&w=480&h=270',{waitUntil:'load'});
 log('http',{url:res.url(),status:res.status()});
 await wait(()=>!!window.vrPoker?.ready,null);
 await page.evaluate(()=>window.vrPoker.ready);
 await page.click('#sit');await wait(()=>window.vrPoker.seated(),null);
 await page.evaluate(()=>{for(const type of ['pointerdown','pointerup'])document.addEventListener(type,e=>console.info('B15272 '+JSON.stringify({type,tick:window.vrPoker.state().tick,trusted:e.isTrusted,x:e.clientX,y:e.clientY,target:e.target.id,ms:e.timeStamp})),{capture:true,passive:true})});
 await shot('seat');
 await wait(()=>{const w=window.vrPoker.state();return w.game.pending?.actor==='You'&&w.game.pending?.what==='ante'},null,850000);
 await shot('ante-pending');
 const init=await read();assert.equal(init.seed,7);assert.equal(init.hand,1);assert.equal(init.open,false);
 await tab();await shot('first-tap');
 const flat=await read();
 const clean=x=>{assert.deepEqual(x.holds,[null,null]);assert.deepEqual(x.orders,[]);assert.deepEqual(x.bought,[]);assert.deepEqual(x.balances,init.balances);assert.equal(x.pot,init.pot);assert.equal(x.pending.actor,'You');assert.equal(x.pending.what,'ante')};
 clean(flat);
 if(flat.open){await tab();await shot('category')}
 const grid=await read();clean(grid);
 const w=await page.evaluate(()=>window.vrPoker.state());
 const id=looseStacks(w.things.list,LINE.radius)[0];
 const pile=w.things.list.find(t=>t.id===id);
 log('chosen',{id,p:pile.p});await aim(pile.p);await elapsed(18);
 await page.mouse.down();await wait(id=>{const h=window.vrPoker.state().hands;return [h.left.holds,h.right.holds].includes(id)},id);
 await elapsed(30);await shot('grip');
 // Across the line to the left of the upright card.
 await aim([-0.115,0.74,0.065],14);await elapsed(65);await shot('crossing');
 await page.mouse.up();await aim([-.23,.74,.33]);
 await wait(before=>window.vrPoker.state().game.view.seats.You.dollars<before,init.balances.You);
 await shot('paid');const paid=await read();
 assert.equal(paid.balances.You,init.balances.You-10);assert.equal(paid.pot,init.pot+10);
 assert.deepEqual(paid.orders,[]);assert.deepEqual(paid.bought,[]);assert.deepEqual(paid.holds,[null,null]);
 assert(flat.open&&grid.card.category==='Bad ideas','category not reached');
 log('result','PASS');
}catch(e){log('failure',String(e));await shot('stopped').catch(()=>{});process.exitCode=1}
finally{await close();await s.close();const after=siteHash(site);log('finished',{after,errors,consoleLines,files:s.asked.size,missing:s.missing});assert.deepEqual(after,before)}
