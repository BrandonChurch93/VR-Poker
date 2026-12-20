// node_modules/.bin/tsx out/work/B14764/drop.ts
import {writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {startNight} from '../../../src/capture/worldtake'
import {config} from '../../../src/core/config'
import {scriptedHands} from '../../../src/hands/sources/scripted'
import {scriptFor} from '../../../src/hands/player-script'
import {tablePort} from '../../../src/hands/table-port'
import {moneyOf} from '../../../src/scenes/table/money'
import {readTheList} from '../../../src/sound/testing/listread'
const list=await readTheList()
const opts={preset:'night.later',seed:1987,mode:'live' as const,byHands:true,autoplay:false}
const {engine,setSource,startTick}=startNight(opts)
const w=engine.world, hands=scriptedHands(config,tablePort,engine.ctx.random,[])
const rows:any[]=[], states:any[]=[]
setSource({name:'scripted',at(tick,world){
 const input=hands.at(tick,world)
 const {head,hands:{left,right},presses}=structuredClone(input)
 assert(!presses.length)
 rows.push({tick:tick-startTick,head,left,right})
 return input
}})
function wait(what:string){
 while(w.tick<4000&&!(w.game.pending?.actor==='You'&&w.game.pending.what===what&&hands.idle()))engine.step(1)
 assert(w.tick<4000)
}
wait('ante')
hands.add(scriptFor(config,tablePort,w,{do:'push_stacks',stacks:config.game.anteStacks},false)!)
wait('turn')
const t=moneyOf(w.things,'You').filter(t=>t.kind==='stack'&&t.where==='table'&&t.asleep).sort((a,b)=>b.p[1]-a.p[1])[0]!
hands.add([{do:'take',hand:'right',thing:t.id},{do:'toss',hand:'right',toward:[1.4,.9]},{do:'rest',hand:'right'}])
for(;w.tick<=1600;engine.step(1)){
 const v=w.game.view!,d=w.men.Donnie
 const r={tick:w.tick,id:t.id,p:[...t.p],where:t.where,heldBy:t.heldBy,asleep:t.asleep,handback:d.handback?.id,mark:t.data.stackLiftEnd,actor:w.game.pending?.actor,what:w.game.pending?.what,seats:Object.fromEntries(Object.entries(v.seats).map(([k,s])=>[k,s.dollars])),pot:v.potDollars}
 if(!states.length||states.at(-1).where!==t.where||[1509,1534,1557,1600].includes(w.tick))console.log(w.tick,t.id,t.where,t.p,d.handL,d.handR)
 states.push(r)
}
const dir='out/work/B14764/'
writeFileSync(dir+'inputs.json.gz',gzipSync(JSON.stringify(rows)))
writeFileSync(dir+'drop.json',JSON.stringify({opts,startTick,list,states})+'\n')
console.log(startTick,rows.length)
