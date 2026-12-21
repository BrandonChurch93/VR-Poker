// Standalone IWER visitor. Device inputs only; no engine, clock or game writes.
(()=>{
const D=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true})
D.installRuntime({forceInstall:true})
D.primaryInputMode='hand'
const mul=([a,b,c,d],[x,y,z,w])=>[d*x+a*w+b*z-c*y,d*y-a*z+b*w+c*x,d*z+a*y-b*x+c*w,d*w-a*x-b*y-c*z]
const inv=([a,b,c,d])=>[-a,-b,-c,d]
const rot=(q,p)=>mul(mul(q,[...p,0]),inv(q)).slice(0,3)
const minus=(a,b)=>a.map((v,i)=>v-b[i])
const norm=q=>q.map(x=>x/Math.hypot(...q))
const floor=p=>minus(p,[0,-.4,.9])
const rest={left:{p:[-.14,.825,.52],q:[.04993,-.04426,.00221,.99777]},right:{p:[.14,.825,.52],q:[.04993,.04426,-.00221,.99777]}}
const look=(y,x,p=[0,1.2,.9])=>({p,q:mul([0,Math.sin(y/2),0,Math.cos(y/2)],[Math.sin(x/2),0,0,Math.cos(x/2)])})
rest.head=look(0,-.47)
const now={}
function set(side,a){
 const q=norm(a.q),p=floor(a.p)
 now[side]={p:a.p,q,down:!!a.down}
 if(side==='head'){D.position.set(...p);D.quaternion.set(...q);return}
 const d=D.hands[side],curls=a.down?[0,0,.9,.9,.9]:[.05,.08,.1,.1,.1]
 if(d.poseId!=='open')d.poseId='open'
 for(const [i,name] of ['thumb','index','middle','ring','pinky'].entries())d.setFingerPose(name,'fist',curls[i])
 d.updatePinchValue(a.down?1:0)
 d.setPin({anchor:'wrist',target:p,wristRotation:q})
}
for(const s in rest)set(s,rest[s])
const rows=[],inputs=[],intervals=[]
let loss=false,prev=null,tag='',phase='chair'
addEventListener('click',e=>inputs.push([e.target.id,e.isTrusted]),true)
addEventListener('webglcontextlost',()=>loss=true,true)
function read(){
 const w=vrPoker.state(),h=w.hands,g=w.game,v=g.view,a=vrPoker.headset.state()
 const house=w.things.list.find(t=>t.kind==='house_card'),cam=w.things.list.find(t=>t.kind==='camera')
 const all=Object.values(v?.seats||{}),sum=all.reduce((n,s)=>n+s.dollars,v?.potDollars??0)
 const chip=w.things.list.find(t=>t.id==='stack.You.14')
 const cards=w.things.list.filter(t=>t.kind==='card'),cardIds=cards.map(t=>t.id).sort()
 const myCards=cards.filter(t=>t.data.seat==='You').map(t=>({id:t.id,slot:t.data.slot,spot:t.data.spot,
  heldBy:t.heldBy,p:t.p,q:t.q,path:!!t.data.path,where:t.where,faceUp:t.data.faceUp,asleep:t.asleep})).sort((a,b)=>a.slot-b.slot)
 const hand=s=>({tracked:h[s].tracked,holds:h[s].holds,wrist:h[s].wrist,shown:h.more?.[s]?.shown,
   playByJoints:h.more?.[s]?.seen?.playByJoints,seenPinch:h.more?.[s]?.seen?.pinch,
   real:h.more?.[s]?.real,pinch:h[s].pinch,curl:h[s].curl,recover:!!h.more?.[s]?.recoveryStep,awaiting:!!h.more?.[s]?.awaitingOpen})
 return {phase,tick:w.tick,ms:performance.now(),mode:w.mode,seed:w.seed,auto:h.autoplay,session:a,head:h.head,
  left:hand('left'),right:hand('right'),body:h.more?.bodyWithHead,command:now,watch:w.ui.watchUp,help:w.ui.helpOpen,
  since:w.ui.helpSince,fold:w.ui.helpFold,touch:h.more?.watch?.touching,press:h.presses,step:g.stepNumber,
  actor:g.pending?.actor,what:g.pending?.what,cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,
  watchState:h.more?.watch,hold:w.ui.hold,shop:w.shop?.cardOpen,face:w.shop?.card,
  orders:w.shop?.orders,bought:w.shop?.bought,serve:w.shop?.serve,spends:w.shop?.spends,
  camera:cam&&[cam.id,cam.where,cam.p,cam.heldBy],house:house&&[house.where,house.p,house.q,house.heldBy],
  loss,sum,stage:v?.stage,reason:v?.nightEndReason,over:g.over,nightOver:v?.nightOver,lamp:w.room.lamp.level,
  chip:chip&&[chip.where,chip.p,chip.heldBy],handNumber:v?.handNumber,turn:v?.turn,round:v?.round,
  folded:v?.seats.You.folded,inHand:v?.seats.You.inHand,stillIn:v?.stillIn,toCall:v?.toCallDollars,
  seats:Object.fromEntries(all.map(s=>[s.name,s.dollars])),putIn:Object.fromEntries(all.map(s=>[s.name,s.putInThisHandStacks])),
  showdown:v?.showdown,lastMove:v?.lastMove,latestEvents:g.happenings,happeningsBefore:g.happeningsBefore,
  deckCount:new Set(cardIds).size,indexCount:new Set(cards.map(c=>c.data.index)).size,cardIds,myCards,
  fanCount:myCards.filter(c=>c.spot==='fan'&&c.heldBy==='right').length,
  rowCount:myCards.filter(c=>c.spot==='row'&&!c.path&&c.heldBy===null).length,
  seated:vrPoker.seated(),screen:w.ui.screen}
}
// Capture only observed frames. Missing event ordinals are explicit, never reconstructed.
const events=[],gaps=[],kindCounts={},faults=[]
let beforeRelease=null,afterRelease=null,firstBothTracked=null,notBothAfter=0
let next=0,samples=0,badDeck=0,badTotals=0,firstTick=null,lastTick=null,skippedTicks=0,
 maxTickDelta=0,prePush=null,postPush=null,rowsOmitted=0,withView=0,firstFold=null,nextAnte=null
function observe(t){
 requestAnimationFrame(observe)
 if(!window.vrPoker?.seated?.())return
 const r=read()
 if(prev!=null&&intervals.length<24000)intervals.push(t-prev)
 prev=t
 samples++
 if(firstTick===null)firstTick=r.tick
 if(lastTick!==null){
  maxTickDelta=Math.max(maxTickDelta,r.tick-lastTick)
  skippedTicks+=Math.max(0,r.tick-lastTick-1)
 }
 lastTick=r.tick
 const k=[r.session.hands?.left,r.session.hands?.right].join('/')
 kindCounts[k]=(kindCounts[k]||0)+1
 if(k==='tracked/tracked'&&r.left.tracked&&r.right.tracked)firstBothTracked??=r.tick
 else if(firstBothTracked!==null)notBothAfter++
 if(r.total!=null)withView++
 const money=r.total!=null&&(r.total!==800||r.sum!==800)
 const deck=r.deckCount!==52||r.cardIds.length!==52||r.indexCount!==52
 if(money)badTotals++
 if(deck)badDeck++
 if((money||deck)&&faults.length<4)faults.push(structuredClone(r))
 if(r.happeningsBefore>next){
  gaps.push({from:next,to:r.happeningsBefore-1,observedAt:r.tick})
  next=r.happeningsBefore
 }
 r.latestEvents.forEach((event,i)=>{
  const index=r.happeningsBefore+i
  if(index<next)return
  events.push({index,tick:r.tick,event:structuredClone(event)})
  next=index+1
 })
 const key=[phase,k,r.left.holds,r.right.holds,r.left.tracked,r.right.tracked,r.left.playByJoints,r.right.playByJoints,r.auto,r.press,r.step,
  r.handNumber,r.actor,r.what,r.stage,r.cash,r.pot,r.folded,r.rowCount,r.fanCount,r.shop,r.help,r.loss,next].join('/')
 if(key===tag)return
 tag=key
 const snap=structuredClone(r)
 if(rows.length<160)rows.push(snap)
 else rowsOmitted++
 if(r.handNumber===1){
  if(r.folded&&!firstFold)firstFold=snap
  if(r.what==='push_pot')prePush=snap
  if(r.what==='end_hand'&&!postPush)postPush=snap
 }
 if(r.handNumber===2&&r.actor==='You'&&r.what==='ante'&&!nextAnte)nextAnte=snap
}
requestAnimationFrame(observe)
const frame=()=>new Promise(resolve=>D.activeSession.requestAnimationFrame(()=>resolve()))
async function move(label,target,duration=6){
 phase=label
 const from={...now},tick=vrPoker.state().tick
 let u=0
 do{
  await frame()
  u=Math.min(1,(vrPoker.state().tick-tick+1)/duration)
  for(const [s,b] of Object.entries(target)){
   const a=from[s],sign=a.q.reduce((k,v,i)=>k+v*b.q[i],0)<0?-1:1
   set(s,{p:a.p.map((v,i)=>v*(1-u)+u*b.p[i]),q:a.q.map((v,i)=>v*(1-u)+u*b.q[i]*sign),down:b.down})
  }
 }while(u<1)
 await frame()
}
async function grips(){
 const sess=D.activeSession,ref=await sess.requestReferenceSpace('local-floor')
 return new Promise((resolve,reject)=>sess.requestAnimationFrame((t,f)=>{
  try{
   const out={tick:vrPoker.state().tick,ms:performance.now(),xrTime:t,sourceCount:sess.inputSources.length,
    mode:D.primaryInputMode,sources:[]}
   for(const s of sess.inputSources){
    const info={handedness:s.handedness,profiles:Array.from(s.profiles),handSize:s.hand?.size??0,targetRayMode:s.targetRayMode}
    out.sources.push(info)
    if(!s.hand)continue
    const poses={}
    let valid=0
    for(const [name,space] of s.hand){
     const pose=f.getJointPose(space,ref)
     if(!pose){poses[name]=null;continue}
     const {position:p,orientation:q}=pose.transform
     poses[name]=[p.x,p.y,p.z,q.x,q.y,q.z,q.w,pose.radius]
     if(poses[name].slice(0,7).every(Number.isFinite))valid++
    }
    const wrist=poses.wrist&&minus(poses.wrist.slice(0,3),[0,.4,-.9])
    const a=poses['thumb-tip'],b=poses['index-finger-tip']
    out[s.handedness]={...info,wrist,q:poses.wrist?.slice(3,7),joints:Object.keys(poses).length,valid,
     delta:wrist&&Math.hypot(...minus(wrist,now[s.handedness].p)),poses,
     pinchGap:a&&b?Math.hypot(...minus(a.slice(0,3),b)):null,buttons:Array.from(s.gamepad?.buttons||[],b=>b.value)}
   }
   resolve(out)
  }catch(e){reject(e)}
 }))
}
async function eyes(seat){
 const sess=D.activeSession,ref=await sess.requestReferenceSpace('local-floor')
 return new Promise(resolve=>sess.requestAnimationFrame((t,f)=>{
  const viewer=f.getViewerPose(ref),layer=sess.renderState.baseLayer
  resolve(viewer.views.map(v=>{
   const {position:p,orientation:q}=v.transform
   const {x,y,width,height}=layer.getViewport(v)
   const origin=minus([p.x,p.y,p.z],[0,.4,-.9]),turn=[q.x,q.y,q.z,q.w],m=Array.from(v.projectionMatrix)
   const project=(dx,dz)=>{
    const point=minus(seat.p,rot(seat.q,[-dx,-.0021,-dz]))
    const [a,b,c]=rot(inv(turn),minus(point,origin))
    return [width*(1-m[8]-a*m[0]/c)/2,height*(1+m[9]+b*m[5]/c)/2]
   }
   const rim=Array.from({length:48},(_,i)=>project(.0136*Math.cos(i*Math.PI/24),.0136*Math.sin(i*Math.PI/24)))
   return {eye:v.eye,p:origin,q:turn,viewport:[x,y,width,height],matrix:m,center:project(0,0),rim}
  }))
 }))
}
// The B15273 left wrist waypoints. Only the device mapping differs.
async function leftPath(mode){
 const grip=[.07452,.10406,-.00782,.99174],pay=[.07444,-.11368,.00854,.99069]
 const go=(p,down=true,q=grip,head)=>move(mode,{left:{p,down,q},...(head?{head}:{})},5)
 if(mode==='pick'){
  await go([-.162,.871,.503],false,rest.left.q,look(.46,-.62,[-.01,1.19,.845]))
  await go([-.23,.90,.47],false)
  await go([-.292,.892,.427],false,grip,look(.49,-.62,[-.018,1.17,.79]))
  await go([-.332,.85,.395],false)
  await go([-.34056,.82958,.38027],false)
  await go([-.34056,.82958,.38027])
  await go([-.337,.819,.391])
  await go([-.337,.817,.398])
 }else{
  await go([-.337,.849,.40]);await go([-.33,.889,.387])
  await go([-.285,.895,.335],true,[.075,.06,0,.995],look(.38,-.62,[-.013,1.159,.736]))
  await go([-.225,.899,.274],true,[.075,.02,0,.996],look(.26,-.59,[0,1.141,.67]))
  await go([-.164,.884,.218],true,[.075,-.04,0,.996],look(.15,-.56,[.01,1.121,.61]))
  await go([-.11,.864,.18],true,pay,look(.06,-.53,[.026,1.109,.562]))
  await go([-.068,.807,.147],true,pay,look(0,-.54,[.041,1.1,.548]))
  await go([-.05349,.78,.13922],true,pay);await go([-.05349,.77175,.13922],true,pay)
  for(const p of [[-.05349,.77175,.13922],[-.05349,.796,.139],[-.054,.823,.166],[-.07,.869,.22],[-.09,.897,.28]])await go(p,false,pay)
  await move('clear',rest,32)
 }
}
const add=(a,b)=>a.map((x,i)=>x+b[i])
const raised=(a,y)=>({...a,p:add(a.p,[0,y,0])})
function palm(target,down){
 const q=look(Math.atan2(.2-target[0],.9-target[2]),.15).q
 return {q,p:minus(target,rot(q,[-.034,-.042,-.092])),down}
}
function requireState(ok,message){if(!ok)throw Error(message)}
async function path(mode){
 const r=read()
 requireState(r.session.hands?.left==='tracked'&&r.session.hands?.right==='tracked'&&!r.auto,'expected tracked hands')
 requireState(r.handNumber===1&&r.actor==='You','not first player hand')
 if(mode==='pick'||mode==='pay'){
  requireState(r.what==='ante'&&!r.right.holds&&(mode==='pick'?!r.left.holds:r.left.holds==='stack.You.14'),'wrong ante or hold')
  return leftPath(mode)
 }
 requireState(r.what==='turn'&&r.stage==='before_draw'&&!r.left.holds,'not first betting turn')
 if(mode==='fan'){
  const row=r.myCards.filter(c=>c.spot==='row'&&!c.path&&!c.heldBy)
  requireState(!r.right.holds&&row.length===5,'need five landed cards')
  const center=row.reduce((a,c)=>add(a,c.p),[0,0,0]).map(x=>x/5)
  const at=palm(add(center,rot(row[2].q,[0,0,.05])),false)
  await move('approach',{right:raised(at,.12),head:look(0,-.71,[0,1.17,.79])},32)
  await move('lower',{right:at},16)
  await move('settle',{},6)
  await move('fan',{right:{...at,down:true}},30)
  return
 }
 requireState(mode==='fold'&&r.right.holds==='fan.You'&&r.fanCount===5,'need five cards in right fan')
 // As in B15016, put the flat fan plate just above the felt on the far side of the line.
 const at=palm([0,.775,.06],true)
 await move('lift',{right:raised(now.right,.14)},16)
 await move('carry',{right:raised(at,.1),head:look(0,-.55,[-.04,1.10,.548])},40)
 await move('place',{right:at},14)
 await move('still',{},20)
 const held=read()
 requireState(held.right.holds==='fan.You'&&held.fanCount===5&&held.what==='turn'&&held.actor==='You','lost fan or betting prompt')
 const open={...at,down:false}
 beforeRelease=structuredClone(held)
 await move('release',{right:open},10)
 afterRelease=structuredClone(read())
 await move('rise',{right:raised(open,.15)},12)
 await move('withdraw',rest,32)
}
const summary=()=>({intervals,loss,inputs,rows,rowsOmitted,events,gaps,firstTick,lastTick,skippedTicks,maxTickDelta,
 samples,withView,badDeck,badTotals,faults,kindCounts,firstBothTracked,notBothAfter,
 beforeRelease,afterRelease,firstFold,prePush,postPush,nextAnte})
window.visitor={move,grips,look,read,rest,eyes,path,summary}
})()
