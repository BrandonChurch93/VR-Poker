// Run from clean joined checkout after a guest session.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
const THREE=createRequire(resolve('package.json'))('three');
const read=name=>readFileSync(new URL(name+'.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
const run=read('run'), ticks=read('ticks').flatMap(v=>v.rows);
const [width,height]=run.find(r=>r.canvas).canvas;
const cam=new THREE.PerspectiveCamera(70,width/height,.05,60);
const radius=Math.hypot(.134,.006,.063)/2;
function see(head,p){
 cam.position.set(...head.p);cam.quaternion.set(...head.q);cam.updateMatrixWorld(true);
 const pt=new THREE.Vector3(...p);
 const view=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const planes=view.planes.map(f=>f.distanceToPoint(pt));
 return {ndc:pt.clone().project(cam).toArray(),clearance:-Math.min(...planes)-radius,plane:planes.indexOf(Math.min(...planes))};
}
const changes=ticks.filter((r,i)=>r.p&&(r.where!==ticks[i-1]?.where||r.asleep!==ticks[i-1]?.asleep||r.held!==ticks[i-1]?.held||r.moves.length||r.receipts.length)).map(r=>[r.t,r.where,r.p,r.held,r.asleep,r.moves,r.receipts]);
console.log(JSON.stringify({radius,changes}));
const floor=ticks.find(r=>r.where==='floor'&&r.asleep);
if(!floor)process.exit(1);
const source=floor.p;
const landing=ticks.find(r=>r.t>floor.t&&r.where==='table'&&r.asleep&&r.receipts.some(e=>e.what==='landed'&&e.speed===0));
if(!landing)process.exit(2);
const home=landing.p;
const first=ticks.find(r=>r.t>=floor.t&&see(r.head,source).clearance>0&&see(r.head,home).clearance>0);
const bet=ticks.find(r=>r.t>landing.t&&r.moves.some(m=>m.do==='push_stacks'));
const start=ticks.find(r=>r.held&&r.t<floor.t);
const trace=ticks.filter(r=>r.t>=start.t&&(!bet||r.t<bet.t));
const bad=trace.filter((r,i)=>r.t!==start.t+i||r.bank!==start.bank||r.pot!==start.pot||r.copies!==1||r.back||r.owner!=='You'||r.spot!=='pile'||r.physical[0]!==r.bank||r.physical[1]!==r.pot||r.moves.length||r.presses.length||r.receipts.some(e=>e.what==='came_back')||r.step!==start.step);
const rounded=(p)=>p.map(a=>+a.toFixed(5));
const keyframes=ticks.filter(r=>r.t===floor.t||r.t===landing.t||r.t===landing.t-1||r.t===bet?.t||run.some(f=>f.frame&&f.tick===r.t));
console.log(JSON.stringify({start:start.t,floor:floor.t,source,home,first:first?.t,landing:landing.t,trace:trace.length,bad:bad.map(r=>r.t).slice(0,10),bet,frames:keyframes.map(r=>({t:r.t,eye:rounded(r.head.q),home:see(r.head,home),source:see(r.head,source)}))}));
