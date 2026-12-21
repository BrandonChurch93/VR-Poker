// One diagnostic-only offline render, from the clean U worktree.
import {createServer} from 'node:http';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const tsv=read(new URL('../B16043/U.tsv',import.meta.url));
assert.equal(sha(tsv),'3976f5c22606603a3f88c39a540bd27689bb8265d3382c7cecb5d0bd75c68162');
const files=new Map(),seal=createHash('sha256');
for(const line of tsv.toString().trim().split('\n')){
 const [path,n,h]=line.split('\t'),buf=read('out/work/play/site/'+path);
 assert.equal(sha(buf),h);assert.equal(buf.length,+n);
 files.set(path,buf);seal.update(path+'\n').update(buf);
}
const site=seal.digest('hex');
assert.equal(site,'3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87');
const json=k=>JSON.parse(files.get(k)),m=json('packs/manifest.json'),idx=json(m.audioIndex);
const audio=json('audio/manifest.json'),piece=audio.items['bed.room_tone'].pieces[0];
assert.deepEqual(piece.loop,{start:0.5,end:30.5});
assert.equal(piece.seconds,31);assert.equal(piece.file,'sfx/bed.room_tone');
const rate=JSON.parse(read('audio/FORMAT.json')).game.effectsAndLoops.sampleRate;
assert.equal(rate,48000);
const settings=JSON.parse(read('config/showcase.json')).elevenlabs.checks;
const win=Math.round(settings.loopJoinWindowSeconds*rate);assert.equal(win,2400);
const clips=[],list=[];
for(const {dir,ext} of Object.values(audio.sets)){
 const path='audio/'+dir+'/'+piece.file+'.'+ext;
 const [i,start,n]=idx.entries[path],pack=idx.packs[i],buf=files.get(pack).subarray(start,start+n);
 assert.equal(buf.length,n);assert(buf.equals(read('public/'+path)));
 list.push({path,pack,start,n,sha:sha(buf)});clips.push(buf);
}
assert.equal(clips.length,2);
async function run(list,rate,piece,win){
 const line=o=>{const p=document.createElement('p');p.textContent=JSON.stringify(o);document.body.append(p)};
 const started=performance.now();
 try{
  const a=piece.loop.start*rate,b=piece.loop.end*rate,half=rate/8;
  const ctx=new OfflineAudioContext(4,2*half,rate),mux=ctx.createChannelMerger(4);
  mux.connect(ctx.destination);
  line({ua:navigator.userAgent,rate,piece,a,b,win,half});
  const decoded=[];
  for(const [i,info] of list.entries()){
   const data=await (await fetch('/'+i)).arrayBuffer();
   const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(v=>v.toString(16).padStart(2,'0')).join('');
   if(h!==info.sha)throw Error('slice digest');
   const buf=await ctx.decodeAudioData(data);
   line({i,...info,frames:buf.length,rate:buf.sampleRate,channels:buf.numberOfChannels});
   if(buf.sampleRate!==rate||buf.numberOfChannels!==2||buf.length<b)throw Error('shape');
   decoded.push(buf);
   const src=ctx.createBufferSource(),split=ctx.createChannelSplitter(2);
   src.buffer=buf;src.loop=true;src.loopStart=piece.loop.start;src.loopEnd=piece.loop.end;
   src.playbackRate.value=1;src.connect(split);
   for(let c=0;c<2;c++)split.connect(mux,c,2*i+c);
   src.start(0,(b-half)/rate);
  }
  const out=await ctx.startRendering();
  for(const [i,buf] of decoded.entries()){
   const left=buf.getChannelData(0),right=buf.getChannelData(1);
   function stats(x){
    let max=0,head=0,tail=0;
    for(let j=1;j<win;j++)max=Math.max(max,Math.abs(x[a+j]-x[a+j-1]));
    for(let j=b-win;j<b;j++)max=Math.max(max,Math.abs(x[j]-x[j-1]));
    for(let j=0;j<rate;j++){head+=x[a+j]**2;tail+=x[b-rate+j]**2}
    const step=Math.abs(x[b-1]-x[a]);
    return {before:x[b-1],after:x[a],step,max,ratio:step/max,headDb:10*Math.log10(head/rate),tailDb:10*Math.log10(tail/rate),endDeltaDb:Math.abs(10*Math.log10(head/tail))};
   }
   for(const [c,x] of [left,right].entries()){
    const y=out.getChannelData(2*i+c);
    let mismatches=0,error=0,invalid=0,headGuard=0,tailGuard=0,peak=0;
    for(let j=0;j<y.length;j++){
     const d=Math.abs(y[j]-x[(j<half?b:a)+j-half]);
     if(d!==0)mismatches++;
     error=Math.max(error,d);
    }
    for(let j=0;j<x.length;j++){
     if(!Number.isFinite(x[j]))invalid++;
     if(j>=a&&j<b)peak=Math.max(peak,Math.abs(x[j]));
    }
    for(let j=0;j<Math.min(a,x.length-b);j++){
     headGuard=Math.max(headGuard,Math.abs(x[j]-x[b-a+j]));
     tailGuard=Math.max(tailGuard,Math.abs(x[b+j]-x[a+j]));
    }
    line({i,c,peak,invalid,...stats(x),renderedFrames:y.length,mismatches,error,actual:Array.from(y.slice(half-2,half+2)),headGuard,tailGuard});
   }
   const mono=new Float32Array(left.length);
   for(let j=0;j<mono.length;j++)mono[j]=(left[j]+right[j])/2;
   line({i,c:'mono',...stats(mono)});
  }
  line({state:ctx.state,ms:performance.now()-started});
 }catch(e){line({error:String(e)})}
 document.body.append('Audit complete');
}
const html='<!doctype html><meta charset=utf-8><title>U stereo seam</title><link rel="icon" href="data:,"><h1>Room tone</h1><script>('+run.toString()+')('+[list,rate,piece,win].map(v=>JSON.stringify(v)).join(',')+')</script>';
let address;const served=new Set();
const server=createServer((req,res)=>{
 if(req.headers.host!==address||req.method!=='GET'||!['/','/0','/1'].includes(req.url)||served.has(req.url)){res.writeHead(404).end();return}
 served.add(req.url);
 res.writeHead(200,{'Content-Type':req.url==='/'?'text/html; charset=utf-8':'application/octet-stream','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:"}).end(req.url==='/'?html:clips[+req.url[1]]);
});
server.listen(0,'127.0.0.1',()=>{
 address='127.0.0.1:'+server.address().port;
 console.log({site,address,pid:process.pid,ready:new Date()});
});
process.once('SIGUSR2',()=>{
 server.closeAllConnections();
 server.close(()=>{console.log({served:served.size,end:new Date()});if(served.size!==3)process.exitCode=1});
});
