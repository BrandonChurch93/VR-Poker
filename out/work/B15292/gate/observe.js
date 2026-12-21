()=>{
 const inputs=[],intervals=[],rows=[],events=[],faults=[]
 let loss=false,prev=null,key='',frames=0
 const read=()=>{
  const a=window.vrPoker,w=a.state(),g=w.game,v=g.view,p=g.pending,q=w.shop
  const seats=Object.entries(v?.seats||{}),all=w.things.list,deck=all.filter(x=>x.kind==='card')
  const spots={},physical=[]
  for(const t of deck){
   const spot=t.data.spot
   spots[spot]=(spots[spot]||0)+1
   if(t.data.seat==='You'&&spot!=='deck'&&spot!=='discards')physical.push([t.id,t.data.slot,t.data.rank+t.data.suit,spot])
  }
  const dollars=Object.fromEntries(seats.map(([k,s])=>[k,s.dollars]))
  const topups=seats.reduce((n,[k,s])=>n+s.topUpsTonight,0)
  const sum=seats.reduce((n,[k,s])=>n+s.dollars,v?.potDollars??0)
  const cam=all.find(t=>t.kind==='camera'),house=all.find(t=>t.kind==='house_card')
  return {tick:w.tick,ms:performance.now(),seed:w.seed,mode:w.mode,screen:w.ui.screen,seated:a.seated(),auto:w.hands.autoplay,
   lamp:[w.room.lamp.on,w.room.lamp.level],over:g.over,nightOver:v?.nightOver,reason:v?.nightEndReason,
   memory:[w.talk.memory.nightsPlayed,w.talk.memory.lastNightBust],night:v?.nightNumber,hand:v?.handNumber,stage:v?.stage,
   step:g.stepNumber,since:g.waitingSince,actor:p?.actor,what:p?.what,owed:v?.toCallDollars,raises:v?.raisesLeftThisRound,
   allIn:v?.player.allIn,keys:v?.player.hasKeys,bet:v?.betStacks,dollars,sum,total:v?.totalDollars,topups,pot:v?.potDollars,
   move:v?.lastMove,showdown:v?.showdown,swapped:v?.seats.You.swapped,cards:v?.seats.You.cards.map(c=>c.rank+c.suit),
   counts:seats.map(([k,s])=>s.cards.length),deck:deck.length,ids:new Set(deck.map(t=>t.id)).size,spots,physical,
   holds:[w.hands.left.holds,w.hands.right.holds],help:w.ui.helpOpen,watch:w.ui.watchUp,hold:w.ui.hold,
   open:q.cardOpen,face:q.card,held:q.held,bought:q.bought,serve:q.serve,orders:q.orders,spends:q.spends,
   camera:cam&&[cam.id,cam.where,cam.p,cam.heldBy],house:house&&[house.where,house.p,house.q,house.heldBy]}
 }
 for(const type of ['pointerdown','pointerup','click','keydown','keyup'])addEventListener(type,e=>{
  const w=vrPoker.state(),g=w.game
  inputs.push({type,code:e.code,repeat:e.repeat,trusted:e.isTrusted,target:e.target.id||e.target.tagName,
   x:e.clientX,y:e.clientY,tick:w.tick,night:g.view?.nightNumber,hand:g.view?.handNumber,step:g.stepNumber,
   actor:g.pending?.actor,what:g.pending?.what,ms:performance.now()})
 },true)
 document.querySelector('#view').addEventListener('webglcontextlost',()=>loss=true)
 const observe=t=>{
  try{
   if(vrPoker.seated()){
    if(prev!=null)intervals.push(Math.round(100*(t-prev)))
    prev=t;frames++
    const w=vrPoker.state(),g=w.game,v=g.view,q=w.shop
    if(v){
     const seats=Object.values(v.seats)
     const total=seats.reduce((n,s)=>n+s.dollars,v.potDollars)
     const expected=seats.reduce((n,s)=>n+200*s.topUpsTonight,800)
     const charged=v.totalDollars-total
     const sig=[v.nightNumber,g.stepNumber,v.nightOver,g.over,v.stage,v.potDollars,v.seats.You.dollars,
        v.seats.You.swapped,q.cardOpen,q.card.category,q.card.selected,q.serve?.phase,q.bought.length,q.held.length,
        w.hands.left.holds,w.hands.right.holds,w.ui.watchUp,w.ui.helpOpen,w.ui.hold?.item,charged].join('/')
     if(key!==sig&&rows.length<500){rows.push(structuredClone(read()));key=sig}
     if((expected!==v.totalDollars||![0,40].includes(charged)||seats.some(s=>s.dollars<0)||w.hands.autoplay)
        &&faults.length<12)faults.push([v.nightNumber,w.tick,total,charged,expected,v.totalDollars])
     for(const e of g.happenings)if(events.length<350&&/hand_started|hand_ended|spent|keys|tops_up|night_|player_left|refused|roll_broken/.test(e.kind))
       events.push([w.tick,structuredClone(e)])
    }
   }else prev=null
  }catch(e){if(faults.length<12)faults.push(String(e))}
  requestAnimationFrame(observe)
 }
 requestAnimationFrame(observe)
 return {read,summary:()=>({inputs,events,rows,loss,faults,frames,intervals})}
}
