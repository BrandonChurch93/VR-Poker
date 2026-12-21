import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const name=process.argv[2]??'visit.jsonl';
const file=readFileSync(name);
const entries=(name.endsWith('.gz')?gunzipSync(file):file).toString().trim().split('\n').map(JSON.parse);
const id='stack.You.14',radius=Math.hypot(.134,.006,.063)/2;
const cash=t=>t.ten.find(a=>a[0]===id);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const mm=v=>+(1000*v).toFixed(4);
const clearance=(eye,p)=>mm(Math.max(...eye.map(([x,y,z,d])=>-(x*p[0]+y*p[1]+z*p[2]+d)/Math.hypot(x,y,z)))-radius);
const fields=(t,p)=>['left','right'].flatMap(e=>[clearance(t.view[e],p),clearance(t.view.previous[e],p)]);
const steps=[],errors=[],draws=[],pairs=[],missing=[],events=[],breaks=[],moves=[];
let prior=null,group=[],auto=0;
for(const row of entries){
 if(row.error||row.problem)errors.push(row.error||row.problem);
 if(row.type==='step'){
  if(row.tick!==steps.length)breaks.push(row.tick);
  steps.push(row);group.push(row);if(row.auto)auto++;
  if(row.moves.length)moves.push([row.tick,row.moves]);
  for(const h of row.happen)if(h.kind==='ante_paid'||h.kind==='move_refused')events.push(h);
 }
 if(row.type==='submit'){
  for(const t of group){
   if(!t.view){missing.push(t.tick);continue}
   const v=t.view;
   const current={head:v.head,left:v.left,right:v.right};
   if(!(prior&&row.valid&&v.tick===t.tick&&equal(v.head,t.head)&&equal(current,row.view)&&equal(v.previous,prior)))pairs.push(t.tick);
   t.draw=draws.length;
  }
  draws.push(group.length);group=[];prior=row.valid?row.view:null;
 }
}
const first=entries.find(e=>e.type==='motion'&&e.mode==='rise');
const active=steps.filter(a=>a.tick>=(first?.tick??Infinity));
const byArm=(t,raw=false)=>{
 let [x,y,z]=t.head.p,[a,b,c]=(raw?t.hand.wrist:t.actual).p;
 return mm(Math.hypot(a-(x-.2),b-(y-.16),c-z))
};
const peak=(rows,raw=false)=>rows.map(t=>[t.tick,byArm(t,raw)]).sort((a,b)=>b[1]-a[1])[0];
const grip=active.find(t=>t.held===id);
const release=active.find(t=>t.tick>grip?.tick&&t.held!==id);
const floor=active.find(t=>t.tick>=release?.tick&&cash(t)?.[1]==='floor'&&cash(t)?.[3]);
const back=active.find(t=>t.tick>floor?.tick&&cash(t)?.[1]==='table');
const pick=active.find(t=>t.tick>back?.tick&&t.held===id);
const bet=active.find(t=>t.tick>pick?.tick&&cash(t)?.[5]==='pot');
const receipt=t=>t&&({tick:t.tick,draw:t.draw,head:t.head.p,actual:t.actual.p,armMm:byArm(t),held:t.held,cash:cash(t),events:t.happen,land:t.land,bank:t.bank,pot:t.pot});
const summary={ticks:steps.length,first:steps[0]?.tick,last:receipt(steps.at(-1)),breaks,draws:draws.length,groups:draws.reduce((a,n)=>(a[n]=(a[n]||0)+1,a),{}),pendingGroup:group.length,errors,auto,missing,pairs,events,moves,activeFrom:first?.tick,peak:peak(active),peakRequested:peak(active,true),throwPeak:peak(active.filter(t=>t.tick<=release?.tick)),grip:receipt(grip),release:receipt(release),floor:receipt(floor),back:receipt(back),pick:receipt(pick),bet:receipt(bet),identityFault:steps.filter(t=>t.ten.filter(a=>a[0]===id).length!==1).map(t=>t.tick)};
if(floor){
 const old=cash(floor)[2],home=back?cash(back)[2]:[-.3276,.785,.2859];
 summary.rearMarginMm=mm(old[2]-1.274-radius);
 summary.clearanceOrder='millimetres outside side plane, L current, L previous, R current, R previous';
 summary.eyeChanges=[];
 let state;
 for(const t of active.filter(t=>t.tick>=floor.tick&&t.tick<=(pick?.tick??Infinity))){
  if(!t.view) continue;
  const f=fields(t,old),h=fields(t,home),k=f.concat(h).map(x=>+(x>.001)).join('');
  if(state!==k||t===back||t===pick||t.draw===back?.draw-1){
   summary.eyeChanges.push({tick:t.tick,draw:t.draw,floor:f,home:h,where:cash(t)?.[1]});
  }
  state=k;
 }
}
console.log(JSON.stringify(summary,null,2));
