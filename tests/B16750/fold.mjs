// Reproduction of the in-memory pre-edit measurement, originally run via
// node --input-type=module -e from the repository root. No audio files written.
import {execFileSync} from "node:child_process";
import {integratedLufs,truePeakDb} from "../../tools/lib/mixer.mjs";
const db=v=>10*Math.log10(v);
for(const file of ["public/audio/opus/sfx/spray.stream.ogg","public/audio/mp3/sfx/spray.stream.mp3"]) {
  const b=execFileSync("ffmpeg",["-loglevel","error","-i",file,"-ac","2","-ar","48000","-f","f32le","-"],{maxBuffer:8388608});
  const pcm=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  if(pcm.length!==480000)throw Error("length");
  for(const [a,z] of [[0,240000],[24000,216000]]) {
    const l=Float32Array.from({length:z-a},(_,i)=>pcm[(a+i)*2]);
    const r=Float32Array.from({length:z-a},(_,i)=>pcm[(a+i)*2+1]);
    const m=l.map((v,i)=>(v+r[i])/2);
    function stats(a,z){
      let ll=0,rr=0,lr=0,mm=0;
      for(let i=a;i<z;i++){ll+=l[i]**2;rr+=r[i]**2;lr+=l[i]*r[i];mm+=m[i]**2}
      return {a,z,rho:lr/Math.sqrt(ll*rr),lossDb:db(2*mm/(ll+rr)),stereoRms:db((ll+rr)/(2*(z-a)))};
    }
    const windows=[];
    for(const w of [960,4800,19200]){
      const rows=[];for(let i=0;i+w<=l.length;i+=240)rows.push(stats(i,i+w));
      const active=rows.filter(s=>s.stereoRms>-70).sort((x,y)=>x.lossDb-y.lossDb);
      windows.push({ms:w/48,count:rows.length,active:active.length,worst:active[0],median:active[Math.floor(active.length/2)],negative:active.filter(s=>s.rho<0).length});
    }
    const before=integratedLufs([l,r]),after=integratedLufs([m,m]);
    console.log(JSON.stringify({file,a,z,before,after,delta:after-before,peak:truePeakDb([l,r]),foldPeak:truePeakDb([m]),stats:stats(0,l.length),windows}));
  }
}
