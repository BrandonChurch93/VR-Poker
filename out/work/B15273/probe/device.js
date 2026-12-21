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
 const chip=w.things.list.find(t=>t.id==='stack.You.14')
 const hand=s=>({tracked:h[s].tracked,holds:h[s].holds,wrist:h[s].wrist,shown:h.more?.[s]?.shown,
   real:h.more?.[s]?.real,pinch:h[s].pinch,curl:h[s].curl,recover:!!h.more?.[s]?.recoveryStep,awaiting:!!h.more?.[s]?.awaitingOpen})
 return {phase,tick:w.tick,ms:performance.now(),mode:w.mode,seed:w.seed,auto:h.autoplay,session:a,head:h.head,
  left:hand('left'),right:hand('right'),body:h.more?.bodyWithHead,command:now,watch:w.ui.watchUp,help:w.ui.helpOpen,
  since:w.ui.helpSince,fold:w.ui.helpFold,touch:h.more?.watch?.touching,press:h.presses,step:g.stepNumber,
  actor:g.pending?.actor,what:g.pending?.what,cash:v?.seats.You.dollars,pot:v?.potDollars,total:v?.totalDollars,
  chip:chip&&[chip.where,chip.p,chip.heldBy],shop:w.shop?.cardOpen,loss}
}
function observe(t){
 if(window.vrPoker?.seated?.()){
   if(prev!=null&&intervals.length<12000)intervals.push(t-prev)
   prev=t
   const w=vrPoker.state(),h=w.hands
   const key=[phase,h.left.holds,h.right.holds,h.left.tracked,h.right.tracked,h.more?.right?.recoveryStep,
     h.more?.right?.awaitingOpen,h.more?.watch?.touching,w.ui.helpOpen,w.ui.watchUp,h.presses,w.game.stepNumber].join('/')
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
async function path(mode){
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
window.visitor={move,grips,look,read,rest,path,connect:b=>{phase=b?'resume':'loss';D.controllers.right.connected=b},
 summary:()=>({intervals,loss,inputs,rows})}
})()
