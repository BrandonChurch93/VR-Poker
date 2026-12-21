// Offline arithmetic only. n/src/hands/{watch-seat,sleeve,math,reach}.ts from exact T.
import {watchButton} from './n/src/hands/watch-seat'
import {watchPose} from '../../../src/hands/poses'
import {config} from '../../../src/core/config'
import {handPoints} from '../../../src/hands/skeleton'
import {add,scale,sub,toRoom,qAxis,qMul} from '../../../src/hands/math'
const eyes=[.085,1.155,.685],lean=sub(eyes,[0,1.2,.9])
const left={...watchPose(config,eyes),lean,withHead:true}
const b=watchButton(left,config),r=Math.PI/180
const q=qMul(qMul(qAxis([0,1,0],-20*r),qAxis([1,0,0],40*r)),qAxis([0,0,1],-120*r))
const tip=handPoints('right',{p:[0,0,0],q},0,[.3,.25,.3,.3,.3]).tips[1]
const at=h=>({p:sub(toRoom(left,add(b.at,scale(b.out,h))),tip),q})
console.log(JSON.stringify({eyes,left,b,tip,approach:at(.08),touch:at(.015),center:toRoom(left,b.at)}))
