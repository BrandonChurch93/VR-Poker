// B17022: extends the B16974 accounting at 531127fc4; audit the dev tree directly.
// No services, playback, decoding or writes. Default: JSON; --rows: sanitized CSV.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {basename} from 'node:path';
import {parseCsv,checkLedger,openRows} from '../../pipeline/sound/lib/ledger.mjs';
import {BAD,checksSay,notKept} from '../../pipeline/sound/lib/plan.mjs';
import {NOTE_VOICE} from '../../pipeline/sound/lib/note.mjs';

process.chdir(decodeURIComponent(new URL('../../',import.meta.url).pathname));
const base='fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3';
const previous='531127fc4bfcd0bb61ec2c5874868fdc4bdc0013';
const git=(...args)=>execFileSync('git',['--no-lazy-fetch',...args],{encoding:'utf8',maxBuffer:8e6});
const inventory=git('ls-tree','-r',base,'--','public/audio','audio/LEDGER.csv','audio/voice/cuts',
  'pipeline/sound/rest/out-on-the-leads-word.json','audio/sfx/source','audio/voice/source','audio/records/B16967.csv',...['T1','T2','T3'].map(k=>'audio/records/tape.load.'+k+'.md'));
const blobs=new Map(inventory.trimEnd().split('\n').map(line=>{
  const [meta,p]=line.split('\t'); return [p,meta.split(' ')[2]];
}));
const sha=b=>createHash('sha256').update(b).digest('hex');
// Only tracked public files and accounting/cut metadata. No private WAVs,
// worktree contents, ignored builds, remote calls or lazy object downloads.
const files=[...blobs.keys()].filter(p=>p.startsWith('public/audio/') ||
  /^audio\/voice\/cuts\/[^/]+\.json$/.test(p) || p.startsWith('audio/records/') ||
  p==='audio/LEDGER.csv' || p.endsWith('/out-on-the-leads-word.json'));
const cache=new Map();
for(let a=0;a<files.length;a+=150){
  const group=files.slice(a,a+150);
  const data=execFileSync('git',['--no-lazy-fetch','cat-file','--batch'],{
    input:group.map(p=>blobs.get(p)).join('\n')+'\n',maxBuffer:128e6});
  let at=0;
  for(const p of group){
    const end=data.indexOf(10,at);
    const [oid,type,size]=data.toString('utf8',at,end).split(' ');
    assert.equal(type,'blob','requires tracked blob '+p);
    assert.equal(oid,blobs.get(p));
    at=end+1;
    cache.set(p,data.subarray(at,at+Number(size)));
    at+=Number(size);assert.equal(data[at++],10);
  }
  assert.equal(at,data.length);
}
function read(p){
  const b=cache.get(p);
  assert(b,p);
  assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),blobs.get(p),p);
  return b;
}
const json=p=>JSON.parse(read(p));
const ledger=read('audio/LEDGER.csv'),manifest=read('public/audio/manifest.json');
const {record:m,items}=JSON.parse(manifest),rows=parseCsv(ledger.toString());
assert.equal(openRows(rows).length,0);
assert.equal(rows.length,859);
const {total,faults}=checkLedger(rows,26400);
assert.equal(total,25526);
let running=0;
for(const r of rows){
  assert(/^\d+$/.test(r.credits_charged));
  running+=Number(r.credits_charged);
  assert.equal(+r.running_total,running);
}
assert.equal(running,total);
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
const held=new Set();
const index=read('audio/records/B16967.csv').toString().trimEnd().split(/\r?\n/);
assert.equal(index.shift().split(',')[5],'take');
for(const line of index){
  const match=/^"(F1\.\d+)",(?:"(?:[^"]|"")*",){4}"([^"]+)",/.exec(line);
  assert(match && line.endsWith(',"UNAPPROVED"'));
  const [,id,take]=match;
  assert(!items[id]);
  const cut=json('audio/voice/cuts/'+id+'.json');
  assert.equal(cut.id,id);assert.equal(cut.take,take);
  assert.equal(basename(cut.scene.file),take+'.wav');
  assert(blobs.has('audio/voice/source/'+take+'.wav'));
  held.add(take+'.wav');
}
assert.equal(held.size,13);
assert(!items['tape.load']);
for(const [i,label] of ['T1','T2','T3'].entries()){
  const id='tape.load.'+label,file=id+'.take1.wav',r=rows[856+i];
  assert.equal(r.row_id,id);assert.equal(name(r),file);
  const record=read('audio/records/'+id+'.md').toString();
  assert(record.includes('Row '+(857+i)+'; planned 12; charged 11; total '+r.running_total));
  assert(record.includes('audio/sfx/source/'+file+' SHA256 '));
  assert(blobs.has('audio/sfx/source/'+file));
  held.add(file);
}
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
const totalNow=totals(entries);
const rowsCsv=[Object.keys(entries[0]).join(','),...entries.map(e=>Object.values(e)
  .map(v=>typeof v==='string'?JSON.stringify(v):v).join(','))].join('\n')+'\n';
const oldRowsHash='57deaea3005597a0829e8c9f58d2bc4a31bf238f1c033502994c6d7b3292767b';
assert.equal(sha(rowsCsv),oldRowsHash,'independent dev output diverges from B16974');
if(process.argv.includes('--prior')){
  assert.equal(git('show',previous+':tests/B16974/rows.csv'),rowsCsv);
  const before=JSON.parse(git('show',previous+':tests/B16974/report.json'));
  assert.equal(before.ledgerSHA256,sha(ledger));
  assert.equal(before.manifestSHA256,sha(manifest));
  assert.deepEqual(before.total,totalNow);
  assert.deepEqual(before.stock.perCodec,count);
  assert.deepEqual(before.heldRows,entries.filter(e=>e.status==='held').map(e=>e.row));
  for(const path of ['public/audio','audio/voice/cuts','audio/LEDGER.csv','audio/sfx/source','audio/voice/source'])
    assert.equal(git('rev-parse',base+':'+path),git('rev-parse',previous+':'+path));
}
const stock=entries.filter(e=>e.status==='stock'),open=entries.filter(e=>e.status==='held');
const heldIds=new Set(open.map(e=>e.id)),stockIds=new Set(stock.map(e=>e.id));
const cross=a=>({all:sum(a),rows:a.map(x=>x.row)});
const describe=ids=>{
  const picks=entries.filter(e=>ids.includes(e.row));
  assert.equal(picks.length,ids.length);
  assert(picks.every(e=>e.status==='held'));
  const projected=[...stock,...picks],left=entries.filter(e=>unshipped(e)&&!ids.includes(e.row));
  assert.equal(projected.length+left.length,totalNow.charged.rows);
  assert.equal(sum(projected).credits+sum(left).credits,total);
  return {addRows:ids,added:sum(picks),contributing:sum(projected),notKept:sum(left),
    stillHeld:sum(left.filter(e=>e.status==='held'))};
};
const tape=[857,858,859],f10=854,f43=843;
assert.equal(rows[f10-1].row_id,'F1.10');assert.equal(rows[f43-1].row_id,'F1.43');
const contributions=stock.map(e=>({...e,n:links[e.row-1].length}));
const sharedIds=[...stockIds].filter(id=>stock.filter(e=>e.id===id).length>1);
const outputCount=contributions.reduce((n,e)=>n+e.n,0);
assert.equal(outputCount,count.sfx.pieces+count.voice.pieces);
const partition=(a,key)=>Object.fromEntries([...new Set(a.map(key))].sort().map(k=>[k,
  sum(a.filter(e=>key(e)===k))]));
const report={base,previous,ledgerSHA256:sha(ledger),manifestSHA256:sha(manifest),rowsSHA256:sha(rowsCsv),
  cap:26400,spent:total,remaining:26400-total,lowerGuard:25999,lowerGuardDifference:25999-total,
  openLedgerRows:0,total:totalNow,byModel:Object.fromEntries([...new Set(entries.map(x=>x.model))]
    .map(model=>[model,totals(entries.filter(x=>x.model===model))])),
  stock:{perCodec:count,verifiedAudioFiles:seen.size,voiceTimingFiles:2*m.voice.length,
    paidOutputStems:outputCount,paidFilesBothCodecs:2*outputCount,
    distinctLedgerIds:stockIds.size,idsWithMultipleContributors:sharedIds.length,
    stockOnSharedIds:sum(stock.filter(e=>sharedIds.includes(e.id))),
    singleOutput:sum(contributions.filter(e=>e.n===1)),
    multipleOutputs:sum(contributions.filter(e=>e.n>1)),
    method:'Direct Git inventory + SHA1, bytes and SHA256 manifest prefix per output. Music supplied. Probes outside inventory.'},
  held:{voices:cross(open.filter(e=>e.model==='eleven_v4')),cassette:cross(open.filter(e=>e.model!=='eleven_v4'))},
  special:{zero:cross(entries.filter(e=>!e.credits)),chargedNoFile:cross(entries.filter(e=>e.status==='charged_no_file')),
    explicitlyExcluded:cross(entries.filter(e=>e.status==='excluded')),
    unshippedPassingAlternate:cross(entries.filter(e=>e.status==='superseded_pass')),
    tapeWholeFailures:cross(entries.filter(e=>e.id==='tape.load')),
    F141:entries.filter(e=>e.id==='F1.41')},
  sameIdBreakdown:partition(entries.filter(unshipped),e=>
    (stockIds.has(e.id)?'anotherStock':heldIds.has(e.id)?'anotherOrThisHeld':'neither')+':'+e.status),
  projections:{stock:describe([]),cassetteOnly:describe(tape),F110Only:describe([f10]),F143Only:describe([f43]),
    bothVoicesOnly:describe([f10,f43]),cassetteAndF110:describe([...tape,f10]),
    cassetteAndF143:describe([...tape,f43]),cassetteAndBoth:describe([...tape,f10,f43])},
  rule:'Paid row counted once if any output ships from it. Holds are a subset of notKept. Alternate passing takes have another stock take of the same ledger ID. Excluded and negative-check rows are separate. No inference of listening, actual use or approval.',
  projectionRule:'Add only the indicated already-paid held rows; no replacement, new spending, approval or manifest change. Neither file count nor duration allocates credits.'};
if(process.argv.includes('--rows'))process.stdout.write(rowsCsv);
else console.log(JSON.stringify(report,null,2));
