// Run once from U; keep the cleaned-up receipt worktree separate. No product code imported.
import {createServer} from 'node:http';
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const orig=read(new URL('../B16065/result.ndjson',import.meta.url));
assert.equal(sha(orig),'c4ef24cae40266df69964cfc73172e4e1c46dc020d6e448ad10fb654de95b6cf');
const [summary,...rows]=orig.toString().trim().split('\n').map(JSON.parse);
const tsv=read(new URL('../B16043/U.tsv',import.meta.url));
assert.equal(sha(tsv),summary.inventory);
const files=new Map(),seal=createHash('sha256');
for(const line of tsv.toString().trim().split('\n')){
  const [path,n,h]=line.split('\t'),buf=read('out/work/play/site/'+path);
  assert.equal(sha(buf),h);assert.equal(buf.length,+n);
  files.set(path,buf);seal.update(path+'\n').update(buf);
}
assert.equal(files.size,128);assert.equal(seal.digest('hex'),summary.site);
const manifest=JSON.parse(files.get('packs/manifest.json'));
const index=JSON.parse(files.get(manifest.audioIndex));
const rate=JSON.parse(read('audio/FORMAT.json')).game.effectsAndLoops.sampleRate;
assert.equal(rate,48000);
const selected=rows.filter(r=>!r.face.silent), clips=[], list=[];
assert.equal(selected.filter(r=>/^F1\.\d+$/.test(r.id)).length,24);
assert.equal(selected.filter(r=>r.id==='C6.21'&&r.speaker==='Vince').length,1);
for(const row of selected)for(const [codec,ext] of [['opus','ogg'],['mp3','mp3']]){
  const path='audio/'+codec+'/voice/'+row.id+'.'+ext;
  const member=row.members.find(m=>m.path===path);
  const [i,start,n]=index.entries[path],pack=index.packs[i];
  assert.deepEqual([pack,start,n],[member.pack,member.start,member.length]);
  const b=files.get(pack).subarray(start,start+n);
  assert.equal(sha(b),member.sliceSha);assert.equal(sha(b),member.sourceSha);
  list.push({id:row.id,codec,seconds:row.manifest.seconds,hash:member.sliceSha});
  clips.push(b);
}
assert.equal(clips.length,50);assert.equal(new Set(list.map(r=>r.hash)).size,50);
async function audit(list,rate){
  const line=s=>{const p=document.createElement('p');p.textContent=s;document.body.append(p)};
  const start=performance.now();
  try{
    const ctx=new AudioContext({sampleRate:rate,latencyHint:'interactive'});
    line(['CONTEXT',navigator.userAgent,ctx.sampleRate,ctx.state].join('|'));
    line('FIELDS|index|id|codec|seconds|frames|rate|channels|peak|invalidSamples|zeroOnly|deltaFrames|deltaMs|deltaPct|mp3MinusOpusFrames|pairMs|pairPct');
    const base=new Map();
    for(const [i,r] of list.entries()){
      try{
        const response=await fetch('/'+i,{cache:'no-store'});
        if(!response.ok)throw Error('HTTP '+response.status);
        const data=await response.arrayBuffer();
        const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(v=>v.toString(16).padStart(2,'0')).join('');
        if(hash!==r.hash)throw Error('hash');
        const b=await ctx.decodeAudioData(data);
        let peak=0,bad=0;
        for(let c=0;c<b.numberOfChannels;c++){
          const samples=b.getChannelData(c);
          for(const x of samples)if(!Number.isFinite(x))bad++;else peak=Math.max(peak,Math.abs(x));
        }
        if(!b.length||!b.numberOfChannels||b.sampleRate!==rate||b.length!==Math.round(b.duration*rate))throw Error('shape');
        const ref=Math.round(r.seconds*rate),delta=b.length-ref,other=base.get(r.id);
        const pair=other?[b.length-other,(b.length-other)*1000/rate,(b.length-other)*100/other]:['-','-','-'];
        if(r.codec==='opus')base.set(r.id,b.length);
        line(['ROW',i,r.id,r.codec,r.seconds,b.length,b.sampleRate,b.numberOfChannels,peak,bad,!bad&&peak===0,delta,delta*1000/rate,delta*100/ref,...pair].join('|'));
      }catch(e){line(['ERROR',i,r.id,r.codec,String(e)].join('|'))}
    }
    await ctx.close();
    line(['CLOSED',ctx.state,performance.now()-start].join('|'));
  }catch(e){line('FATAL|'+String(e))}
  line('Audit complete');
}
const html='<!doctype html><meta charset=utf-8><title>U decode audit</title><link rel="icon" href="data:,"><h1>U reaction decode</h1><script>('+audit.toString()+')('+JSON.stringify(list)+','+rate+')</script>';
const seen=new Set();
let address;
const server=createServer((req,res)=>{
  const k=req.url==='/'?-1:Number(req.url.slice(1));
  if(req.headers.host!==address||req.method!=='GET'||seen.has(req.url)||!(req.url==='/'||(req.url==='/'+k&&Number.isInteger(k)&&k>=0&&k<clips.length))){
    res.writeHead(404).end();return;
  }
  seen.add(req.url);
  res.writeHead(200,{'Cache-Control':'no-store','Content-Type':k<0?'text/html; charset=utf-8':'application/octet-stream','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:"}).end(k<0?html:clips[k]);
});
server.listen(0,'127.0.0.1',()=>{
 address='127.0.0.1:'+server.address().port;
 console.log(JSON.stringify({address,pid:process.pid,start:new Date(),site:summary.site,clips:clips.length}));
});
process.once('SIGUSR2',()=>{
 server.closeAllConnections();
 server.close(()=>{console.log(JSON.stringify({end:new Date(),served:seen.size}));if(seen.size!==51)process.exitCode=1});
});
