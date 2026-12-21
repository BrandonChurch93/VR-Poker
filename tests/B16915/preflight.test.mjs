import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {snapshot,inspect,requireAuthority,exclusiveClaim,validatePCM} from './preflight.mjs';

const csv=readFileSync('audio/LEDGER.csv');
const {scope,binding,totals,status}=snapshot();
test('pinned first component only, blocked',()=>{
  assert.equal(status,'BLOCKED');
  assert.equal(binding,'2fb8165561b27ba9a12fcdae796b3898c0f19150bc5f500988ab752b96e6a55f');
  assert.deepEqual([totals.rows,totals.total,totals.after,totals.leftLower,totals.leftHard],[856,25493,25505,494,895]);
});
for(const id of ['tape.load','tape.load.T2','tape.load.T3','rocket.launch.R1','rocket.launch.R2','rocket.launch.R3'])
  test('reject '+id,()=>assert.throws(()=>inspect(csv,{...scope,id}),/one pinned/));
for(const [field,value] of Object.entries({take:2,requests:2,retries:1,format:'mp3',text:scope.text+' ',
  loop:true,duration_seconds:3,prompt_influence:0.5,model_id:'other',planned:13,lower:26000,cap:27000,extra:true}))
  test('reject '+field,()=>assert.throws(()=>inspect(csv,{...scope,[field]:value}),/one pinned/));
test('reject changed, truncated or extended ledger',()=>{
  for(const b of [csv.subarray(0,-1),Buffer.concat([csv,Buffer.from('new')]),Buffer.from(csv.toString().replace('25493','25494'))])
    assert.throws(()=>inspect(b,scope),/stale/);
});
test('cannot self-authorize or hand off an unbound recording',()=>{
  assert.throws(()=>requireAuthority({binding,journal:'yes',instruction:'yes'}),/independent opening/);
  assert.throws(()=>validatePCM(Buffer.alloc(0),null));
});
test('local exclusive claim fails on second attempt, including an unresolved first',()=>{
  const dir=mkdtempSync(join(tmpdir(),'claim-test-'));
  try { exclusiveClaim(dir); assert.throws(()=>exclusiveClaim(dir),{code:'EEXIST'}); }
  finally { rmSync(dir,{recursive:true}); }
});
for(const args of [['blind'],['--buy'],['--retry'],['--part','T1'],['blind','other.wav']])
  test('no incidental path: '+args.join(' '),()=>{
    const run=spawnSync(process.execPath,['tests/B16915/preflight.mjs',...args],{encoding:'utf8',timeout:8000});
    assert.equal(run.status,1);assert.equal(run.stdout,'');
    assert.match(run.stderr,/no reviewed post-call receipt|no buyer/);
  });
