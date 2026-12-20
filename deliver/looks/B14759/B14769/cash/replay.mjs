// Copy replay.mjs and inputs.json.gz into out/work/B14769, then run from repo root:
// node out/work/B14769/replay.mjs fresh-output-name
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {serveDirs} from '../../../tools/lib/frozen.mjs'
import {launch,closeBrowser} from '../../../tools/lib/browser.mjs'
const root='out/work/B14769/', dir=root+process.argv[2]+'/'
mkdirSync(dir)
const file=readFileSync(root+'inputs.json.gz')
const rows=JSON.parse(gunzipSync(file))
const stamp=JSON.parse(readFileSync('out/work/play/dist.stamp.json'))
assert.equal(stamp.changes,'')
const site=await serveDirs([process.cwd()+'/out/work/play/site'])
const {browser,page,consoleLines}=await launch({width:1280,height:720,frameLimit:true})
page.setDefaultTimeout(180000)
const r={stamp,inputsSha256:createHash('sha256').update(file).digest('hex'),errors:[],frames:[],states:[],scope:'Scripted hands replay through the packaged live API, not a normal mouse visitor. Coordinates in metres; handL, handR are world anchors, not measured mesh surfaces.'}
page.on('pageerror',e=>r.errors.push(String(e)))
const wide=[[0.05,1.18,2.06],[1.07,.71,.45],54]
const near=[[-.06,1.18,1.10],[.88,.90,.25],43]
const end=[[.04,1.54,.75],[-.04,.73,.20],47]
const shots=[[1509,wide],[1524,wide],[1534,wide],[1534,near],[1545,near],[1551,near],[1554,near],[1557,near],[1558,near],[1570,near],[1600,end]]
try{
 await page.goto(site.address+'?seed=1987&preset=night.later&w=800&h=450&tier=rough')
 await page.waitForFunction(()=>window.vrPoker?.ready)
 await page.evaluate(()=>window.vrPoker.ready)
 await page.evaluate(()=>window.vrPoker.step(0).tick)
 await page.click('#sit');await page.waitForFunction(()=>window.vrPoker.seated())
 r.start=await page.evaluate(rows=>{const v=window.vrPoker,w=v.state();return {tick:w.tick,preset:w.preset,seed:w.seed,accepted:v.hands(rows)}},rows)
 console.log(r.start);assert.equal(r.start.tick,0);assert.equal(r.start.accepted,rows.length)
 for(const [tick,camera] of shots){
  const {png,states}=await page.evaluate(async ({tick,camera})=>{
   const v=window.vrPoker,states=[]
   let w=v.state()
   if(w.tick<1296)w=v.step(1296-w.tick)
   while(w.tick<tick){
    w=v.step(1)
    const t=w.things.list.find(t=>t.id==='stack.You.12')
    const d=w.men.Donnie,b=w.game.view
    const gap=h=>Math.hypot(...h.map((n,i)=>n-t.p[i]))
    states.push(structuredClone({tick:w.tick,id:t.id,p:t.p,where:t.where,heldBy:t.heldBy,asleep:t.asleep,handback:d.handback?.id,mark:t.data.stackLiftEnd,handL:d.handL,handR:d.handR,gapL:gap(d.handL),gapR:gap(d.handR),actor:w.game.pending?.actor,what:w.game.pending?.what,pot:b.potDollars,seats:Object.fromEntries(Object.entries(b.seats).map(([k,s])=>[k,s.dollars]))}))
   }
   v.setCamera(...camera);const png=await v.still('eyes');v.setCamera(null)
   return {png,states}
  },{tick,camera})
  r.states.push(...states)
  const name=tick+'-'+(camera===wide?'wide':camera===near?'near':'end')+'.png'
  const data=Buffer.from(png.split(',')[1],'base64')
  writeFileSync(dir+name,data)
  r.frames.push({tick,camera,name,sha256:createHash('sha256').update(data).digest('hex')})
  console.log(name,r.states.at(-1)?.where,r.states.at(-1)?.p)
 }
 r.observed={byLocation:[...new Set(r.states.map(s=>s.where))],constant:r.states.every(s=>s.pot===40&&Object.values(s.seats).every(v=>v===190)&&s.actor==='You'&&s.what==='turn'),rested:r.states.at(-1).where==='table'&&r.states.at(-1).asleep}
 console.log(r.observed)
 assert(r.observed.constant&&r.observed.rested)
 assert.deepEqual(r.observed.byLocation,['table','hand','air','floor','man'])
 assert(!r.errors.length)
}catch(e){r.failure=String(e);console.error(e);process.exitCode=1}
finally{r.missing=Array.from(site.missing);r.console=consoleLines.filter(l=>/error|warning/i.test(JSON.stringify(l))).slice(0,12);writeFileSync(dir+'replay.json',JSON.stringify(r,null,2)+'\n');await closeBrowser(browser);await site.close()}
