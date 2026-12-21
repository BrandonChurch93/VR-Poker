// Offline only. No simulation, rendering, Web Audio or changes to the inputs.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {Vector3 as V, Matrix4, Quaternion} from "three";
const lines=readFileSync("tests/B16731/observe3.log","utf8").split("\n");
const rows=label=>lines.filter(l=>l.startsWith(label+" ")).map(l=>JSON.parse(l.slice(label.length+1)));
const [{eye,hz}]=rows("PLAN"), frames=rows("FRAME"), E=new V(...eye);
const say=(k,v)=>console.log(k,JSON.stringify(v));
const deg=180/Math.PI;
const metrics=[];
let prior;
for(const {dt,cards,spots} of frames){
  const p=cards.map(c=>new V(...c.p)), d=p.map(v=>E.clone().sub(v).normalize());
  const mid=p[2], angle=cards.map(c=>Math.asin(c.face)*deg);
  const row={dt,spots,midY:mid.y,angle,up:cards[2].up,gaps:cards.map(c=>c.gapMm)};
  // During the held fan only: a noncollinear triangle of centers determines
  // the whole rigid body's relative rotation. Check all five against dt0.
  if(spots==="SSSSS" || dt===0){
    const x=p[4].clone().sub(p[0]).normalize(), z=x.clone().cross(mid.clone().sub(p[0])).normalize();
    const y=z.clone().cross(x);
    const q=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z)).normalize();
    const local=p.map(a=>a.clone().sub(mid).applyQuaternion(q.clone().invert()));
    // Solve shared face normal from sight lines to two outer cards and
    // known vertical component. Select best-conditioned pair each frame.
    let best=0,n;
    for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){
      const a=d[i],b=d[j],det=a.x*b.z-a.z*b.x;
      if(Math.abs(det)<=best)continue;
      const u=cards[i].face-a.y*row.up,v=cards[j].face-b.y*row.up;
      n=new V((u*b.z-v*a.z)/det,row.up,(v*a.x-u*b.x)/det);
      best=Math.abs(det);
    }
    row.fit=Math.max(Math.abs(n.length()-1),...d.map((a,i)=>Math.abs(a.dot(n)-cards[i].face)),...cards.map(c=>Math.abs(c.up-row.up)));
    n.normalize();
    const ref=prior?.ref??local;
    row.rigidErrorMm=Math.max(...local.map((a,i)=>a.distanceTo(ref[i])*1000));
    if(prior){
      row.bodyDeg=q.angleTo(prior.q)*deg;
      row.normalDeg=n.angleTo(prior.n)*deg;
      row.eyeDeg=angle.map((a,i)=>a-prior.angle[i]);
    }
    prior={q,n,ref,angle};
  }
  metrics.push(row);
  if(dt<=68)say("POSE",row);
}
const max=f=>metrics.reduce((a,b)=>f(b)>f(a)?b:a);
for(const field of ["bodyDeg","normalDeg","midY","fit","rigidErrorMm"]){
  const v=m=>m[field]??-Infinity, high=v(max(v));
  say("MAX",{field,high,withinOneHundredth:metrics.filter(m=>high-v(m)<.01).map(m=>m.dt)});
}
const crossing=metrics.find(m=>m.angle.every(a=>a>0)).dt;
say("TURN",{crossing,eyeFastest:metrics[0].angle.map((_,i)=>max(m=>m.eyeDeg?.[i]??-Infinity).dt),
  firstFelt:metrics[0].gaps.map((_,i)=>metrics.find(m=>m.gaps[i]<=.05)?.dt??null)});
const sr=48000, window=sr/100;
function measure(path){
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8"}).trim();
  const blob=git("hash-object",path);
  if(blob!==git("rev-parse","HEAD:"+path))throw Error(path);
  const buf=execFileSync("ffmpeg",["-v","error","-i",path,"-ac","1","-ar",String(sr),"-f","f32le","-"]);
  const a=new Float32Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));
  let peak=0,sum=0,high=0,centre=0;
  for(let i=0;i<a.length;i++){
    if(Math.abs(a[i])>Math.abs(a[peak])) peak=i;
    sum+=a[i]**2;
    if(i>=window) sum-=a[i-window]**2;
    if(i>=window-1&&sum>high){high=sum;centre=i+1-window/2}
  }
  const markTicks=peak*hz/sr;
  say("PCM",{path,blob,length:a.length,peak,peakSec:peak/sr,centre,centreSec:centre/sr,markTicks,
    energyTicks:centre*hz/sr,relativeStartForCrossing:crossing-Math.round(markTicks)});
}
for(const p of JSON.parse(readFileSync("public/audio/manifest.json","utf8")).items["cards.flip"].pieces){
  for(const path of [p.source,"public/audio/opus/"+p.file+".ogg","public/audio/mp3/"+p.file+".mp3"])measure(path);
}
