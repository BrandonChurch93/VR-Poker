// Standalone IWER visitor. Device inputs only; no engine, clock or game writes.
(()=>{
const D=new IWER.XRDevice(IWER.metaQuest3,{stereoEnabled:true})
D.installRuntime({forceInstall:true})
D.primaryInputMode='controller'
const offsets={
 left:{p:[-.003979802,-.015857875,.049641883],q:[.38196960,.05640149,-.02336225,.92215633]},
 right:{p:[.003979832,-.015857875,.049641824],q:[.38196963,-.05640150,.02336225,.92215632]}
}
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
 const c=D.controllers[side],o=offsets[side],ray=mul(q,inv(o.q))
 c.position.set(...minus(minus(p,rot(q,[0,.02,.07])),rot(ray,o.p)))
 c.quaternion.set(...ray)
 c.updateButtonValue('trigger',a.down?1:0)
 c.updateButtonValue('squeeze',a.down?.923:0)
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
 const hand=s=>({tracked:h[s].tracked,holds:h[s].holds,wrist:h[s].wrist,shown:h.more?.[s]?.shown,
   real:h.more?.[s]?.real,pinch:h[s].pinch,curl:h[s].curl,recover:!!h.more?.[s]?.recoveryStep,awaiting:!!h.more?.[s]?.awaitingOpen})
 return {phase,tick:w.tick,ms:performance.now(),mode:w.mode,seed:w.seed,auto:h.autoplay,session:a,head:h.head,
  left:hand('left'),right:hand('right'),body:h.more?.bodyWithHead,command:now,watch:w.ui.watchUp,help:w.ui.helpOpen,
  since:w.ui.helpSince,fold:w.ui.helpFold,touch:h.more?.watch?.touching,press:h.presses,step:g.stepNumber,
  actor:g.pending?.actor,what:g.pending?.what,cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,
  watchState:h.more?.watch,hold:w.ui.hold,shop:w.shop?.cardOpen,face:w.shop?.card,
  orders:w.shop?.orders,bought:w.shop?.bought,serve:w.shop?.serve,spends:w.shop?.spends,
  camera:cam&&[cam.id,cam.where,cam.p,cam.heldBy],house:house&&[house.where,house.p,house.q,house.heldBy],
  loss,sum,stage:v?.stage,reason:v?.nightEndReason,over:g.over,nightOver:v?.nightOver,lamp:w.room.lamp.level,
  seated:vrPoker.seated(),screen:w.ui.screen}
}
function observe(t){
 if(window.vrPoker?.seated?.()){
   if(prev!=null&&intervals.length<12000)intervals.push(t-prev)
   prev=t
   const w=vrPoker.state(),h=w.hands
   const key=[phase,h.left.holds,h.right.holds,h.left.tracked,h.right.tracked,h.more?.right?.recoveryStep,
     h.more?.right?.awaitingOpen,h.more?.watch?.touching,w.ui.helpOpen,w.ui.watchUp,h.presses,w.game.stepNumber,w.shop?.cardOpen,w.shop?.card?.category,w.shop?.card?.selected,
     w.shop?.bought?.length,w.game.view?.seats.You.dollars,w.game.over,w.game.view?.nightEndReason].join('/')
   if(key!==tag&&rows.length<125){rows.push(structuredClone(read()));tag=key}
 }
 requestAnimationFrame(observe)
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
 return new Promise(resolve=>sess.requestAnimationFrame((t,f)=>{
  const out={}
  for(const s of sess.inputSources){
   const g=f.getPose(s.gripSpace,ref)
   if(!g)continue
   const {position:p,orientation:o}=g.transform,q=[o.x,o.y,o.z,o.w]
   const wrist=minus(minus([p.x,p.y,p.z],[0,.4,-.9]),rot(q,[0,-.02,-.07]))
   out[s.handedness]={wrist,q,delta:Math.hypot(...minus(wrist,now[s.handedness].p)),buttons:Array.from(s.gamepad.buttons,b=>b.value)}
  }
  resolve(out)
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
window.visitor={move,grips,look,read,rest,eyes,summary:()=>({intervals,loss,inputs,rows})}
})()
