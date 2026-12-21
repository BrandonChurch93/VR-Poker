// Offline evidence only. No provider client, credential, purchase, ledger writer or gate toggle.
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,mkdirSync,lstatSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkLedger,measuredPrice,parseCsv,mayBuy,openRows} from '../../pipeline/sound/lib/ledger.mjs';
import {partsPlan,partsMayBuy,PART_ROWS,partPrompt} from '../../pipeline/sound/lib/parts.mjs';
import {REST9} from '../../pipeline/sound/lib/rest.mjs';
import {wavHeader} from '../../pipeline/sound/lib/files.mjs';
import {checkBasics,checkOne} from '../../tools/lib/audiochecks.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const base='791a8667ad2ce305a578398fbc0aa484d3685e02';
const ledger='546caf6ff7a64ff25f58bdea74b1715cc533438fc15ec0ebcceb09d5060f3d26';
const sha=b=>createHash('sha256').update(b).digest('hex');
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:10000000});
const fromBase=p=>git('show',base+':'+p);
const read=p=>readFileSync(join(root,p));
const checked=p=>{
  const b=read(p);
  assert(b.equals(fromBase(p)),p+' changed');
  return JSON.parse(b);
};
const model='eleven_text_to_sound_v3', id='tape.load.T1', format='pcm_48000';
const text='The cassette door of a 1980s portable tape player popping open, one soft plastic clack. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices.';
const scope=Object.freeze({id,take:1,requests:1,retries:0,format,model_id:model,text,
  duration_seconds:1,prompt_influence:0.6,loop:false,planned:12,base,ledger,lower:25999,cap:26400});
const binding=sha(JSON.stringify(scope));
const marker='M50-T1-first.claim';
const state=()=>git('rev-parse','--path-format=absolute','--git-common-dir').toString().trim();
const history=[
  ['audio/sfx/source/tape.load.take1.wav','1ac8e516168fc74b6838fb074a1c363dfbb67ffa96f81eb79826fab30731b0cb'],
  ['audio/sfx/source/tape.load.take1.remake.wav','b0fca33d3282099f38d9eb9fc175cd29a6c98a1ea508d9890775efce99423981'],
  ['audio/records/tape.load.md','dbe661b56653fa475193df92857bbf60b2b9d02d3a5ca68348e0d57885f440f2']
];

export function inspect(csv,request){
  assert.deepEqual(request,scope,'not the one pinned action');
  assert.equal(sha(csv),ledger,'stale receipt');
  const rows=parseCsv(csv.toString()), {faults,total}=checkLedger(rows,scope.cap);
  assert.deepEqual(faults,[]); assert.equal(openRows(rows).length,0);
  assert.equal(rows.length,856); assert.equal(total,25493);
  const previous=rows.filter(r=>r.row_id==='tape.load');
  assert.equal(previous.length,2);
  assert(previous.every(r=>r.model===model&&r.seconds_or_characters==='3'&&r.planned_credits==='34'&&
    r.credits_charged==='33'&&r.note.includes('check not passed')));
  assert(!rows.some(r=>r.row_id===id||/\bT1\b/.test(r.note)&&r.row_id==='tape.load'));
  const cfg=checked('config/showcase.json').elevenlabs;
  assert.equal(cfg.paidCallsOpen,false); assert.equal(partsMayBuy().ok,false);
  assert.equal(cfg.authorizedCredits,scope.cap); assert.equal(cfg.cap,scope.cap);
  assert.equal(REST9.b4173.budget,scope.lower);
  assert.equal(checked('audio/FORMAT.json').soundFormat,format);
  const catalog=checked('sound/sounds.json'),sounds=catalog.sounds;
  assert.equal(catalog.model,model); assert.equal(sounds.find(s=>s.id==='tape.load').loop,false);
  const price=measuredPrice(rows,'sound');
  const plan=partsPlan({sounds,price,model:cfg.soundModel});
  const unit=plan.units.filter(u=>u.key==='T1');
  assert.equal(unit.length,1);
  assert.equal(partPrompt(PART_ROWS['tape.load'].parts[0]),text);
  const u=unit[0];
  assert.deepEqual([u.id,u.part,u.seconds,u.cost,u.prompt,u.prompt_influence,u.model,u.wholeCost],
    ['tape.load',1,1,12,text,.6,model,34]);
  assert.equal(plan.byRow['tape.load'],36);
  assert(mayBuy(rows,u.cost,scope.lower).ok&&mayBuy(rows,u.cost,scope.cap).ok);
  assert(total+u.cost<=scope.cap-400);
  return {rows:rows.length,total,price,after:total+u.cost,leftLower:scope.lower-total-u.cost,
    leftHard:scope.cap-total-u.cost,priorWholeCharges:previous.map(r=>Number(r.credits_charged))};
}

export function snapshot(){
  for(const [p,h] of history){
    assert.equal(sha(fromBase(p)),h);
    if(existsSync(join(root,p))) assert.equal(sha(read(p)),h);
  }
  for(const p of ['pipeline/sound/lib/parts.mjs','pipeline/sound/lib/ledger.mjs','pipeline/sound/lib/plan.mjs',
    'pipeline/sound/lib/rest.mjs','pipeline/sound/lib/spending.mjs','pipeline/sound/sound.mjs']){
    assert(read(p).equals(fromBase(p)),p+' changed');
  }
  assert(!existsSync(join(state(),marker)),'prior or uncertain attempt');
  assert(!existsSync(join(root,'audio/sfx/source/tape.load.T1.take1.wav')));
  const totals=inspect(read('audio/LEDGER.csv'),scope);
  return {status:'BLOCKED',reason:'No verified prior journal opening and no separate live T1 instruction',
    scope,binding,totals,checks:'Local snapshot only. Remote tip, reservations and authority not inferred.'};
}

// Never manufacture clearance from CLI flags, environmental values, budget or a self-supplied journal.
// A future reviewed integration must independently pin the journal and live instruction before use.
const verifiedJournal=null, verifiedInstruction=null;
export function requireAuthority(proof){
  assert(verifiedJournal&&verifiedInstruction,'no independent opening');
  assert.deepEqual(proof,{binding,journal:verifiedJournal,instruction:verifiedInstruction});
}

// Local replay primitive, shared by linked worktrees. Never auto-remove, including after ambiguity.
// Not called by the CLI. Only exercised in a disposable test directory.
export function exclusiveClaim(dir){
  writeFileSync(join(dir,marker),JSON.stringify({binding,ledger,id})+'\n',{flag:'wx',mode:0o600,flush:true});
}

// Future receipt-bound handoff. This snapshot pins no completed receipt: no real file can be exported.
// 'pinned' must be separately verified by the lead, not inferred from a supplied WAV.
export function validatePCM(wav,pinned){
  assert(pinned&&pinned.binding===binding&&pinned.id===id&&pinned.take===1&&pinned.measured==='pass');
  assert.equal(sha(wav),pinned.wavSha256);
  assert(!history.some(([,h])=>h===pinned.wavSha256));
  const channels=wav.readUInt16LE(22),bytes=wav.length-44;
  assert([1,2].includes(channels)&&bytes%(2*channels)===0);
  assert(wav.subarray(0,44).equals(wavHeader(bytes,48000,channels)),'noncanonical WAV or metadata');
  const frames=bytes/(channels*2);
  assert(frames>=43200&&frames<=52800,'raw duration');
  const checks=checked('config/showcase.json').elevenlabs.checks;
  for(let c=0;c<channels;c++){
    const samples=Float32Array.from({length:frames},(_,i)=>wav.readInt16LE(44+2*(i*channels+c))/32768);
    assert([...checkBasics(samples,48000,null,checks),...checkOne(samples,48000,checks)].every(x=>x.pass));
  }
}
const pinnedReceipt=null;
function packet(){
  assert(pinnedReceipt,'no reviewed post-call receipt');
  const source=join(root,'audio/sfx/source/tape.load.T1.take1.wav');
  assert(lstatSync(source).isFile());
  const wav=readFileSync(source);
  validatePCM(wav,pinnedReceipt);
  const dir=join(root,'out/work',randomUUID());
  mkdirSync(dir,{mode:0o700});
  const file=join(dir,randomUUID()+'.wav');
  writeFileSync(file,wav,{flag:'wx',mode:0o600});
  assert.equal(sha(readFileSync(file)),pinnedReceipt.wavSha256);
  return {file,question:'What do you hear?'};
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  if(args.length===1&&args[0]==='blind') console.log(JSON.stringify(packet()));
  else {
    assert.deepEqual(args,[],'no buyer, selectors, overrides or retries');
    console.log(JSON.stringify(snapshot(),null,2));
    process.exitCode=2;
  }
}
