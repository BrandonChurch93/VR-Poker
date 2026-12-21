// One offline pass from clean U, using the retained play directory. Output to stdout only.
import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual as eq} from 'node:util';
import assert from 'node:assert/strict';
const sha=b=>createHash('sha256').update(b).digest('hex');
const inventory=read(new URL('../B16043/U.tsv',import.meta.url));
assert.equal(sha(inventory),'3976f5c22606603a3f88c39a540bd27689bb8265d3382c7cecb5d0bd75c68162');
const bytes=new Map(),seal=createHash('sha256');
for(const line of inventory.toString().trimEnd().split('\n')){
  const [file,n,h]=line.split('\t');
  assert(!file.includes('..')&&!file.startsWith('/')&&!bytes.has(file));
  const b=read('out/work/play/site/'+file);
  assert.equal(b.length,+n,file);assert.equal(sha(b),h,file);
  bytes.set(file,b);seal.update(file+'\n').update(b);
}
const site=seal.digest('hex');
assert.equal(site,'3deff4590eefc49e168e074d444aae3d688678fe6de425ae37c0cf6febd8ff87');
const json=k=>JSON.parse(bytes.get(k)), m=json('packs/manifest.json'), idx=json(m.audioIndex);
const first=json(m.faces),later=json(m.facesLater),index=json('faces/index.json');
assert.deepEqual(m.audioPacks,idx.packs);assert.deepEqual(index,first.index);
const audio=json('audio/manifest.json'), source=JSON.parse(read('public/audio/manifest.json'));
const lines=JSON.parse(read('script/lines.json')).filter(r=>/^F1\.\d+$/.test(r.id)||r.id==='C6.21');
const faults=[],deltas=[],rows=[],models={},speakers={};
let media=0,timing=0,spoken=0,silent=0,matched=0;
for(const {id,speaker} of lines){
 const row={id,speaker};rows.push(row);
 const check=(ok,reason)=>{if(!ok)faults.push([id,reason])};
 try{
  const item=audio.items[id],expected=source.items[id],quiet=!expected;
  quiet?silent++:spoken++;
  const packs=[m.faces,m.facesLater].filter(k=>(k===m.faces?first:later).rows[id]);
  check(packs.length===1,'face uniqueness');
  const f=first.rows[id]??later.rows[id], ix=index.rows[id],raw=read('public/faces/'+id+'.json');
  const same=eq(f,JSON.parse(raw));
  row.face={pack:packs[0],sourceSha:sha(raw),packedJsonSha:sha(JSON.stringify(f)),same,man:f.man,silent:f.silent,seconds:f.seconds,indexSeconds:ix.seconds};
  check(f.id===id&&same&&f.man===speaker&&ix.man===speaker&&ix.silent===quiet&&f.silent===quiet,'face semantics');
  if(same&&f.man===speaker&&ix.man===speaker&&ix.silent===quiet&&f.silent===quiet)matched++;
  const sec=quiet?1.2:item.pieces[0].seconds;
  function compare(field,value){
   check(Number.isFinite(value)&&value>0,field+' missing');
   if(value!==sec)deltas.push({id,field,value,expected:sec,deltaSeconds:value-sec});
  }
  compare('face',f.seconds);compare('index',ix.seconds);
  if(quiet)check(!item&&id.startsWith('F1.'),'unexpected or missing recording');
  else {
   const p=item.pieces[0];row.manifest={file:p.file,seconds:sec,source:p.source};
   check(item.pieces.length===1&&p.file==='voice/'+id&&p.id===id&&p.file===expected.pieces[0].file,'piece');
   compare('publicManifest',expected.pieces[0].seconds);
   speakers[speaker]=(speakers[speaker]||0)+1;
  }
  row.members=[];
  for(const {dir,ext} of Object.values(audio.sets)){
   for(const suffix of [ext,'json']){
    const path='audio/'+dir+'/voice/'+id+'.'+suffix,range=idx.entries[path];
    if(quiet){check(!range,'unexpected '+path);continue}
    const [i,start,length]=range,pack=idx.packs[i],body=bytes.get(pack);
    const slice=body.subarray(start,start+length),src=read('public/'+path);
    const same=range.every(Number.isSafeInteger)&&start>=0&&length>0&&start+length<=body.length&&src.equals(slice);
    check(same,path);
    const member={path,pack,start,length,sourceSha:sha(src),sliceSha:sha(slice),same};row.members.push(member);
    if(suffix==='json'){
     const t=JSON.parse(slice);if(same)timing++;
     Object.assign(member,{speaker:t.speaker,seconds:t.seconds,model:t.model??null,sceneFile:t.scene?.file??null});
     models[t.model??'unspecified']=(models[t.model??'unspecified']||0)+1;
     check(t.id===id&&t.speaker===speaker,'timing identity '+dir);compare(dir,t.seconds);
    }else if(same)media++;
   }
  }
 }catch(e){faults.push([id,e.message])}
}
if(new Set(lines.map(r=>r.id)).size!==47||lines.length!==47||spoken!==25||silent!==22||media!==50||timing!==50||matched!==47)faults.push('counts');
const summary={site,inventory:sha(inventory),files:bytes.size,commit:m.commit,spoken,silent,matched,media,timing,models,speakers,deltas,faults};
console.log(JSON.stringify(summary));
for(const r of rows)console.log(JSON.stringify(r));
if(faults.length||deltas.length)process.exitCode=1;
