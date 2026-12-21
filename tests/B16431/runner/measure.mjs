// Offline readout only. No browser. Run with the evidence directory as argv[2].
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const read=f=>readFileSync(join(process.argv[2],f));
const r=JSON.parse(read('gift.json')), t=r.trace;
const snap=k=>r.snapshots.find(s=>s.name===k);
const first=snap('aim').tick+40, caught=snap('01-catch').gift.caught, release=snap('01-catch').gift.launch;
const dist=(a,b)=>1000*Math.hypot(...a.map((v,i)=>v-b[i]));
const pose=t.pose.filter(x=>x.tick>=first);
const windowOf=(start,end)=>Array.from({length:end-start+1},(_,i)=>i+start);
const focus=[...windowOf(first,caught+8),...windowOf(release-3,release+3)];
const delta=pose.map((x,i)=>({tick:x.tick,cashToInstanceMm:x.nearest?.[0]?.error*1000,
  indexToTopMm:x.gapMm,drawnInstance:x.nearest?.[0]?.i,visible:x.visible,
  tickSpan:i?x.tick-pose[i-1].tick:null,
  cashMoveMm:i&&x.cash?dist(x.cash,pose[i-1].cash):null,
  wristMoveMm:i&&x.wrist?dist(x.wrist,pose[i-1].wrist):null}));
const missingSteps=focus.filter(n=>!t.frames.some(f=>f[0]===n-1&&f[1]===n));
const noMatch=focus.filter(n=>!delta.some(d=>d.tick===n&&d.visible&&d.cashToInstanceMm<.1));
const badScreens=r.pictures.filter(x=>x.tick!==x.end||x.sha256!==createHash('sha256').update(read(x.name+'.png')).digest('hex'));
const rows=t.events.flatMap(x=>x.rows);
console.log(JSON.stringify({pin:r.sha,aim:first-40,caught,release,focus,missingSteps,noMatch,
  stills:r.pictures.length,badScreens,checks:r.checks,missing:r.missing,errors:r.errors,sealSame:r.seal.sha256===r.endSeal?.sha256,
  hit:t.hits,spent:rows.filter(x=>x.kind==='money_spent'),ante:rows.filter(x=>x.kind==='ante_paid'&&x.seat==='You'),
  anteID:r.ante,pending:snap('turn')?.pending,presses:t.trusted.filter(x=>x.type!=='pointermove'),
  start:t.starts.filter(x=>x.m.id==='catch.palm'),delta},null,2));
