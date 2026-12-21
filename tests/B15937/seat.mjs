// Controller construction and card/key geometry: tests/seated-tape/controller.test.ts.
// One tracked right index, no loss/recovery, item commands, direct presses, hand edits or speech injections.
import {startNight} from '../../src/capture/worldtake';
import {config} from '../../src/core/config';
import {headsetSource,readHeadsetFrame} from '../../src/core/headset';
import {stillInputs} from '../../src/core/world';
import {add,dist,lerp3,qAxis,qMul,qSlerp,rot,sub,toRoom} from '../../src/hands/math';
import {restPose} from '../../src/hands/poses';
import {HAND} from '../../src/hands/skeleton';
import {GRIP_TO_WRIST} from '../../src/hands/sources/controllers';
import {BOOM_KEYS,keyUnder} from '../../src/shop/boomkeys';
import {getHouseCardLayout} from '../../src/shop/card';
import {cardPointOfUv,cardPoseOfWorld,cardStateOfWorld,fingerOnCard,indexTipOf} from '../../src/shop/touch';

const pose=({p:[x,y,z],q})=>({transform:{position:{x,y,z},orientation:{x:q[0],y:q[1],z:q[2],w:q[3]}}});
const grip=({p,q})=>pose({p:sub(p,rot(q,GRIP_TO_WRIST)),q});
export async function take(){
  const settings={preset:'night.later',seed:1987,mode:'live',byHands:true,autoplay:false};
  const night=startNight(settings),w=night.engine.world,first=stillInputs(0,config);
  const side='right',other=restPose('left',config);
  let wrist=restPose(side,config),lean=[0,0,0];
  const sources=['left','right'].map(handedness=>({handedness,gripSpace:handedness,gamepad:{buttons:[{value:0},{value:0}]}}));
  night.setSource(headsetSource(()=>readHeadsetFrame({
    getViewerPose:()=>pose({p:add(first.head.p,lean),q:first.head.q}),
    getPose:space=>grip(space===side?wrist:other)
  },sources,null),first));
  const frames=[],lines=[],phases=[],payment=[],touches=[],stages=[],key=[],spends=[];
  function snap(){
    const {tick,mode,hands,shop,men,game,talk,things}=w;
    const {action,args,actionSince,inbox,queue,from}=men.Sal;
    const {started,over,nextStepTick,pending,happenings,view}=game;
    const phase=shop.serve?.phase??null;
    if(phase!==phases.at(-1)?.phase) phases.push({tick,phase,serve:structuredClone(shop.serve)});
    if(view?.stage!==stages.at(-1)?.stage) stages.push({tick,stage:view?.stage});
    for(const e of happenings) if(e.kind==='money_spent') payment.push({tick,event:structuredClone(e)});
    for(const e of shop.spends) spends.push({tick,row:structuredClone(e)});
    lines.push(...talk.started);
    const hit=keyUnder(w,side);
    if(hit&&hit.key!==key.at(-1)?.key) key.push({tick,...hit});
    // Preserve the data actually consulted by player.sync, liveReach and placeOf on every step.
    frames.push(structuredClone({tick,mode,count:w.sound.events.length,
      hands:{head:hands.head,left:{wrist:hands.left.wrist},right:{wrist:hands.right.wrist}},
      things:{list:things.list.map(({id,p})=>({id,p}))},shop:{serve:shop.serve},
      men:{Sal:{action,args,actionSince,inbox,queue,from:{length:from.length}}},
      game:{started,over,nextStepTick,pending:{what:pending?.what},happenings:happenings.map(e=>({kind:e.kind})),view:{nightOver:view?.nightOver}},
      talk:{started:talk.started,speaking:talk.speaking}}));
  }
  snap();
  const step=()=>{night.engine.step(1);snap()};
  function move(to,n,body=lean){
    const from=wrist,start=lean;
    for(let i=1;i<=n;i++){
      wrist={p:lerp3(from.p,to.p,i/n),q:qSlerp(from.q,to.q,i/n)};
      lean=lerp3(start,body,i/n);step();
    }
  }
  const point=(at,q)=>({p:sub(at,indexTipOf(side,{p:[0,0,0],q},0,[.3,.25,.3,.3,.3])),q});
  move(wrist,30,[0,0,-.26]);
  for(const goal of ['open','Fun and games','boombox','buy','back']){
    const face=cardPoseOfWorld(w),state=cardStateOfWorld(w);
    const uv=goal==='open'?[.5,.5,.5,.5]:getHouseCardLayout(state).regions.find(r=>r.id===goal||r.kind===goal).uv;
    const center=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
    const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
    const at=y=>point(add(center,rot(face.q,[0,HAND.tipRadius+y,0])),q);
    move(at(.055),Math.max(10,Math.ceil(dist(wrist.p,at(.055).p)/.02)));
    move(at(.0002),8);
    touches.push({goal,tick:w.tick,touching:fingerOnCard(w,side,face,state).touching});
    move(at(.055),8);
  }
  const limit=w.tick+20*config.clock.tickHz;
  let box;
  while(w.tick<limit){
    step();
    const bought=w.shop.bought.find(b=>b.item==='boombox');
    box=bought&&w.things.list.find(t=>t.kind==='boombox'&&t.data?.bought===bought.uid);
    if(box?.asleep) break;
  }
  const delivery={tick:w.tick,box:box?.id,uid:box?.data?.bought,resting:box?.asleep,where:box?.where,p:box?.p,bought:w.shop.bought};
  await stage({settings,touches,spends,payment,phases,delivery});
  if(!box?.asleep) throw Error('No resting delivery');
  const keyPose=h=>point(toRoom(box,[BOOM_KEYS.x.play,BOOM_KEYS.topY+BOOM_KEYS.upM+HAND.tipRadius+h,BOOM_KEYS.z]),qAxis([1,0,0],-1.25));
  move({p:[.42,.88,.81],q:wrist.q},45,[0,0,0]);
  move(keyPose(.075),40,[.1,-.26,0]);
  move(keyPose(0),8);move(keyPose(.075),8);
  const playing=w.shop.boomboxPlaying;
  await stage({key,playing});
  if(!playing) throw Error('No play');
  move({p:[.42,.88,.81],q:wrist.q},40,[0,0,0]);move(restPose(side,config),40);
  const bound=w.tick+2400;
  while(w.tick<bound){
    step();
    const last=lines.find(l=>l.lineId==='G3.21');
    if(last&&w.tick>last.endTick+60) break;
  }
  const events=w.sound.events;
  await stage({stages,lines,ticks:w.tick,events,eventCount:events.length,stillPlaying:w.shop.boomboxPlaying});
  return {frames,lines,events,paid:payment.some(p=>p.event.stacks>0&&p.event.to==='house')&&delivery.uid&&touches.every(t=>t.touching)&&key.some(k=>k.key==='play'&&k.thing===box.id)};
}
