import type { Inputs, Vec3 } from "../src/core/world";
import { add, len, lerp3, scale, sub } from "../src/hands/math";
import { REACH } from "../src/hands/reach";
import { shoulderOf } from "../src/hands/sleeve";
// Supply only a head sample: same target as scriptedHands. No reach flags or wrist edits.
export const leaningHead=()=>{
 let lean:Vec3=[0,0,0];
 const farther=(a:Vec3,b:Vec3)=>len(a)>len(b)?a:b;
 const limit=(p:Vec3)=>len(p)>REACH.leanMostM?scale(p,REACH.leanMostM/len(p)):p;
 const follow=(s:Vec3,w:Vec3,reach:number):Vec3=>{
   const d=sub(w,s);
   return len(d)>reach?scale(d,1-reach/len(d)):[0,0,0];
 };
 return (a:Inputs)=>{
   const l=a.hands.left.wrist.p,r=a.hands.right.wrist.p,L=shoulderOf("left"),R=shoulderOf("right");
   const to=farther(follow(L,l,REACH.comfortM),follow(R,r,REACH.comfortM));
   lean=lerp3(lean,limit(to),REACH.headFollow);
   for(let i=0;i<3;i++)lean=limit(add(lean,farther(follow(add(L,lean),l,REACH.stretchM),follow(add(R,lean),r,REACH.stretchM))));
   return {...a.head,p:add(a.head.p,lean)};
 };
};
