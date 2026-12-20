// From repo root: node out/work/B14759/fan.mjs <new short output name>
import {serveDirs} from '../../../tools/lib/frozen.mjs'
import {launch,closeBrowser} from '../../../tools/lib/browser.mjs'
import {looseStacks} from '../../../tools/lib/visitor-plan.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='out/work/B14759/'+process.argv[2]
mkdirSync(dir)
const site=await serveDirs([process.cwd()+'/out/work/play/site'])
const {browser,page,consoleLines}=await launch({width:1280,height:720,frameLimit:true})
const report={seed:1987,mode:'Loopback play package, click Sit down, real mouse and keyboard, vrPoker.step ticks, state read only.',errors:[],steps:[],events:[]}
page.on('pageerror',e=>report.errors.push(String(e)))
page.setDefaultTimeout(150000)
const step=async n=>page.evaluate(n=>{window.vrPoker.step(n)},n)
const snap=async (name,image=false)=>{
 const row=await page.evaluate(name=>{
  const w=window.vrPoker.state(),v=w.game.view
  const cards=w.things.list.filter(t=>t.kind==='card'&&t.data.seat==='You'&&!['deck','discards'].includes(t.data.spot)).map(t=>({id:t.id,spot:t.data.spot,where:t.where,p:t.p,slot:t.data.slot,held:t.heldBy,asleep:t.asleep})).sort((a,b)=>a.slot-b.slot)
  return {name,tick:w.tick,hand:v.handNumber,stage:v.stage,actor:w.game.pending?.actor,what:w.game.pending?.what,pot:v.potDollars,seats:Object.fromEntries(Object.entries(v.seats).map(([k,s])=>[k,s.dollars])),holds:[w.hands.left.holds,w.hands.right.holds],cards,sal:w.men.Sal.headDrawn?.p??w.men.Sal.head,help:w.ui.helpOpen}
 },name)
 report.steps.push(row)
 console.log(name,row.tick,row.stage,row.actor,row.holds,row.cards.map(c=>c.where))
 if(image){
  await page.evaluate(async()=>{const gl=document.getElementById('view').getContext('webgl2');for(let i=0;i<2;i++){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(requestAnimationFrame)}})
  await page.screenshot({path:dir+'/'+name+'.png'})
  assert.equal(await page.evaluate(()=>window.vrPoker.state().tick),row.tick)
 }
 return row
}
const wait=what=>page.evaluate(what=>{
 const v=window.vrPoker
 for(let i=0;i<600;i++){const p=v.state().game.pending;if(p?.actor==='You'&&p.what===what){v.step(120);return}v.step(10)}
 throw Error('No '+what)
},what)
const move=async (p,normal=false)=>{
 const xy=await page.evaluate(({p,normal})=>{
  const v=window.vrPoker,b=document.getElementById('view').getBoundingClientRect()
  const s=normal?p:v.mouseAt(typeof p==='string'?v.state().things.list.find(t=>t.id===p).p:p)
  if(!s||s.some(x=>Math.abs(x)>=1))throw Error('Off picture '+JSON.stringify({p,s}))
  return [b.x+b.width*(1+s[0])/2,b.y+b.height*(1-s[1])/2]
 },{p,normal})
 await page.mouse.move(...xy,{steps:4});await step(46)
}
const grab=async p=>{await move(p);await page.mouse.down();await step(90)}
try{
 await page.goto(site.address+'?seed=1987&w=800&h=450',{waitUntil:'load'})
 await page.waitForFunction(()=>window.vrPoker?.ready)
 await page.evaluate(()=>window.vrPoker.ready)
 await page.click('#sit');await page.waitForFunction(()=>window.vrPoker.seated())
 await step(0);await wait('ante');await snap('ante')
 const stack=looseStacks(await page.evaluate(()=>window.vrPoker.state().things.list.map(({id,p,owner})=>({id,p,owner}))),.16)[0]
 await grab(stack);assert((await snap('cash')).holds.includes(stack))
 await move([-.04,.74,.09]);await page.mouse.up();await wait('turn')
 await move([-.1,.95],true);await page.mouse.down();await step(2);await move([-.1,.74],true);await page.mouse.up();await step(15)
 const before=await snap('dealt',true)
 assert.equal(before.cards.length,5)
 await grab(before.cards[2].p);const held=await snap('fan')
 assert(held.holds.includes('fan.You'))
 await move(held.sal);await snap('aim',true)
 await page.keyboard.press('Shift+t');await page.mouse.up()
 const advance=async (until,n)=>{const r=await page.evaluate(({until,n})=>{
  const v=window.vrPoker,events=[]
  for(let i=0;i<n;i++){
   v.step(1);const w=v.state(),cards=w.things.list.filter(t=>t.kind==='card'&&t.data.seat==='You'&&!['deck','discards'].includes(t.data.spot))
   const hit=w.things.happened.filter(e=>e.what==='hit'&&cards.some(c=>c.id===e.id))
   for(const e of hit)events.push({tick:w.tick,hit:e})
   for(const l of w.talk.started)events.push({tick:w.tick,line:l.lineId})
   if(until==='flight'&&cards.every(t=>t.where==='air'&&!t.data.path)||until==='hit'&&hit.some(h=>h.on==='Sal')||until==='row'&&cards.length===5&&cards.every(t=>t.where==='table'&&t.asleep&&t.data.spot==='row'&&!t.data.path))return {ok:true,events}
  }return {ok:!until,events}
 },{until,n});report.events.push(...r.events);return r.ok}
 assert(await advance('flight',120),'no launch')
 await advance('',10);await snap('flight',true)
 const hit=report.events.some(e=>e.hit?.on==='Sal')||await advance('hit',150)
 await snap('strike',true)
 assert(await advance('row',450),'no return')
 const after=await snap('return',true)
 for(const k of ['hand','actor','what','pot','seats'])assert.deepEqual(after[k],before[k])
 assert.deepEqual(after.cards.map(c=>c.id),before.cards.map(c=>c.id))
 assert(hit,'no recorded hit on Sal')
 report.pass=true
}catch(e){report.failure=String(e);console.error(e);process.exitCode=1}
finally{report.missing=Array.from(site.missing);report.console=consoleLines.filter(l=>/error|warning/i.test(JSON.stringify(l))).slice(0,12);writeFileSync(dir+'/fan.json',JSON.stringify(report,null,2));await closeBrowser(browser);await site.close()}
