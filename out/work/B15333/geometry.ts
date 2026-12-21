// X7 is the detached pinned X checkout. Offline geometry only; no game instantiated.
import {config as c} from '../../../../X7/src/core/config'
import {watchButton,watchSeat} from '../../../../X7/src/hands/watch-seat'
import {watchSpots} from '../../../../X7/src/hands/watch'
import {watchPose} from '../../../../X7/src/hands/poses'
import {HAND,handPoints} from '../../../../X7/src/hands/skeleton'
import {add,rot,scale,sub,toRoom,qAxis,qMul} from '../../../../X7/src/hands/math'
import {getHouseCardLayout} from '../../../../X7/src/shop/card'
import {cardPointOfUv,openCardFeltPose,quatOfEulerXYZ} from '../../../../X7/src/shop/touch'
const eyes=[.085,1.155,.685],lean=sub(eyes,[0,1.2,.9])
const left={...watchPose(c,eyes),lean,withHead:true}
const b=watchButton(left,c),r=Math.PI/180,seat=watchSeat(left,c)
const q=qMul(qMul(qAxis([0,1,0],-20*r),qAxis([1,0,0],40*r)),qAxis([0,0,1],-120*r))
const finger=q=>handPoints('right',{p:[0,0,0],q},0,[.3,.25,.3,.3,.3]).tips[1]
const tip=finger(q),leave=watchSpots(c,left).leave
const at=h=>({p:sub(toRoom(left,add(b.at,scale(b.out,h))),tip),q})
const exit=h=>({p:sub(toRoom(left,add(leave.at,[0,h,0])),tip),q})
const item=c.shop.items.find(i=>i.id==='camera')
if(item.price!==40 || item.category!=='Fun and games')throw Error('Catalog changed')
const grid=getHouseCardLayout({category:item.category,view:'grid',open:true} as any)
const detail=getHouseCardLayout({category:item.category,view:'detail',open:true,selectedItemId:item.id} as any)
const o=openCardFeltPose(),pose={...o,q:quatOfEulerXYZ(...o.rot),how:'open on the felt',heldBy:null} as const
const roll=qMul(qMul(qAxis([0,1,0],.28),qAxis([1,0,0],-.42)),qAxis([0,0,1],.9))
const tap=(point,normal,press)=>{
 const go=h=>({p:sub(add(point,scale(normal,HAND.tipRadius+h)),finger(roll)),q:roll})
 return {point,normal,press,high:go(.089),ready:go(.046),touch:go(-.004)}
}
const region=R=>{
 const [a,b,x,y]=R.uv
 return tap(cardPointOfUv(pose,(a+x)/2,(b+y)/2),rot(pose.q,[0,1,0]),R.press)
}
const card={
 print:tap([.011,.7422,.2391875],[0,1,0],'shop.card.pick'),
 category:region(grid.tabs.find(x=>x.id===item.category)),tile:region(grid.tiles.find(x=>x.id===item.id)),buy:region(detail.buy)}
console.log(JSON.stringify({eyes,left,b,seat,tip,approach:at(.08),touch:at(.015),center:toRoom(left,b.at),
 leave,above:exit(.056),hold:exit(.01),item,card}))
