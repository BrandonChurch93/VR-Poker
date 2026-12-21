// Run with node tests/B16974/audit.mjs in a checkout of this branch.
// No services, playback, decoding or writes. Default: JSON; --rows: sanitized CSV.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {basename} from 'node:path';
import {parseCsv,checkLedger,openRows} from '../../pipeline/sound/lib/ledger.mjs';
import {BAD,checksSay,notKept} from '../../pipeline/sound/lib/plan.mjs';
import {NOTE_VOICE} from '../../pipeline/sound/lib/note.mjs';

process.chdir(decodeURIComponent(new URL('../../',import.meta.url).pathname));
const base='23b952f879a9ccd169fb1210838e245cfa0cd090';
const git=(...args)=>execFileSync('git',['--no-lazy-fetch',...args],{encoding:'utf8',maxBuffer:8e6});
const inventory=git('ls-tree','-r',base,'--','public/audio','audio/LEDGER.csv','audio/voice/cuts',
  'pipeline/sound/rest/out-on-the-leads-word.json','audio/sfx/source','audio/voice/source');
const blobs=new Map(inventory.trimEnd().split('\n').map(line=>{
  const [meta,p]=line.split('\t'); return [p,meta.split(' ')[2]];
}));
const sha=b=>createHash('sha256').update(b).digest('hex');
function read(p){
  const b=readFileSync(p);
  assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),blobs.get(p),p);
  return b;
}
const json=p=>JSON.parse(read(p));
const ledger=read('audio/LEDGER.csv'),manifest=read('public/audio/manifest.json');
const {record:m,items}=JSON.parse(manifest),rows=parseCsv(ledger.toString());
assert.equal(openRows(rows).length,0);
const {total,faults}=checkLedger(rows,26400);
assert.deepEqual(faults,[]);
const name=r=>r.note.match(/\bkept ([^\s;]+\.wav)/)?.[1];
const byName=new Map(),links=rows.map(()=>[]),seen=new Set(),paired=new Set();
for(const [i,r] of rows.entries()){
  assert.equal(r.model,r.kind==='sound'?'eleven_text_to_sound_v3':'eleven_v4');
  if(!name(r))continue;
  assert(!byName.has(name(r)));
  byName.set(name(r),i);
}
const voiceTakes=new Map(),soundFiles=new Set(),voicePieces=new Set(m.voice.map(e=>e.piece));
const count={};
for(const k of ['sfx','voice','music']){
  const group=Object.values(items).filter(x=>(k==='voice'?['line']:k==='sfx'?['loop','sound']:['music']).includes(x.kind));
  count[k]={items:group.length,pieces:m[k].length};
  assert.equal(group.flatMap(x=>x.pieces).length,m[k].length);
  for(const e of m[k]){
    const matches=items[e.row??e.id].pieces.filter(p=>p.source===e.source);
    assert.equal(matches.length,1,e.id);
    const stem=matches[0].file;
    assert(!paired.has(stem)); paired.add(stem);
    for(const [codec,ext] of [['opus','ogg'],['mp3','mp3']]){
      const f=e.files[codec];
      assert.equal(f.file,'public/audio/'+codec+'/'+stem+'.'+ext);
      const bytes=read(f.file);
      assert.equal(bytes.length,f.bytes);
      assert.equal(f.sha256.length,16);
      assert.equal(sha(bytes).slice(0,16),f.sha256);
      seen.add(f.file);
      if(k==='voice')read(f.file.slice(0,-3)+'json');
    }
    if(k==='music')continue; // supplied assets, not bought through this ledger
    let file;
    if(k==='voice'){
      const t=json('audio/voice/cuts/'+e.id+'.json');
      assert.equal(t.id,e.id);assert.equal(e.piece,t.piece);
      file=t.take+'.wav';assert.equal(basename(t.scene.file),file);
      const piece=t.take.startsWith(NOTE_VOICE.stem+'.')?NOTE_VOICE.stem:e.piece;
      voicePieces.add(piece);voiceTakes.set(piece,file);
    }else{
      file=e.take_file??basename(e.source);soundFiles.add(file);
    }
    const i=byName.get(file);
    assert(i!==undefined&&!BAD.test(rows[i].note)&&+rows[i].credits_charged>0,file);
    assert.equal(rows[i].kind,k==='voice'?'voice':'sound');
    assert(blobs.has('audio/'+k+'/source/'+file),file);
    links[i].push(stem);
  }
}
assert.equal(seen.size,2*paired.size);
const media=[...blobs.keys()].filter(p=>/^public\/audio\/(opus|mp3)\/(voice|sfx|music)\/.*\.(ogg|mp3)$/.test(p));
assert.deepEqual(new Set(media),seen);
const excluded=new Set(json('pipeline/sound/rest/out-on-the-leads-word.json').rows.map(x=>x.take+'.wav'));
const held=new Set(['07','09','10','11','12','14','36','37','38','41','42','43','46']
  .map(n=>json('audio/voice/cuts/F1.'+n+'.json').take+'.wav'));
for(const n of [1,2,3])held.add('tape.load.T'+n+'.take1.wav');
for(const f of [...held,...excluded])assert(byName.has(f)&&!links[byName.get(f)].length,f);
const entries=rows.map((r,i)=>{
  const file=name(r),credits=+r.credits_charged,outputs=links[i];
  const status=!credits?'zero':outputs.length?'stock':held.has(file)?'held':excluded.has(file)?'excluded':
    !file||BAD.test(r.note)?'charged_no_file':checksSay(r.note)==='not passed'?'unshipped_negative_check':'superseded_pass';
  if(status==='held')assert.equal(checksSay(r.note),'passed');
  if(status==='superseded_pass')assert(rows.some((s,j)=>s.row_id===r.row_id&&links[j].length),r.row_id);
  return {row:i+1,id:r.row_id,model:r.model,credits,status,file:file??'',outputs:outputs.join('|')};
});
const sum=a=>({rows:a.length,credits:a.reduce((v,x)=>v+x.credits,0)});
const unshipped=x=>x.credits>0&&!x.outputs;
const official=notKept(rows,{soundFiles,voiceTakes,voicePieces});
assert.deepEqual(official.rows.map(x=>[x.row_id,x.file??'',x.credits]),
  entries.filter(unshipped).map(x=>[x.id,x.file,x.credits]));
function totals(a){
  const select=f=>sum(a.filter(f));
  return {all:sum(a),charged:select(x=>x.credits>0),notKept:select(unshipped),
    notKeptLessHeld:select(x=>unshipped(x)&&x.status!=='held'),
    partition:Object.fromEntries([...new Set(a.map(x=>x.status))].sort().map(s=>[s,select(x=>x.status===s)]))};
}
const report={base,ledgerSHA256:sha(ledger),manifestSHA256:sha(manifest),cap:26400,spent:total,open:0,
  stock:{perCodec:count,verifiedAudioFiles:seen.size,voiceTimingFiles:2*m.voice.length,
    method:'Both codecs: matched item stem, Git blob, byte length and manifest SHA256 prefix. Music supplied. Decode probes outside inventory.'},
  rule:'Count a charged row once if any piece ships from its take. Not kept means no stock output, not necessarily discarded. Actual gameplay use and listening unknown.',
  evidence:'pipeline/sound/lib/plan.mjs:337-364; pipeline/sound/sound.mjs:1972-1989; pipeline/sound/rest/out-on-the-leads-word.json; audio/records/B16967.csv; audio/records/tape.load.T{1,2,3}.md',
  total:totals(entries),byModel:Object.fromEntries([...new Set(entries.map(x=>x.model))].map(model=>[model,totals(entries.filter(x=>x.model===model))])),
  heldRows:entries.filter(x=>x.status==='held').map(x=>x.row),excludedRows:entries.filter(x=>x.status==='excluded').map(x=>x.row),
  audit:'Full row order matched repository notKept(). Negative check means final ledger check wording, not permanent rejection. Superseded pass has a different stock take for the same ID.'};
if(process.argv[2]==='--rows'){
  console.log(Object.keys(entries[0]).join(','));
  for(const e of entries)console.log(Object.values(e).map(v=>typeof v==='string'?JSON.stringify(v):v).join(','));
}else console.log(JSON.stringify(report,null,2));
