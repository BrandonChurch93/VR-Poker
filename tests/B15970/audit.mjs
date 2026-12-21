// File-only audit; no browser, gameplay or audio generation. Run from clean J checkout.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('.',import.meta.url)),o=root+'observed/';
const data=f=>JSON.parse(fs.readFileSync(o+f+'.json'));
const heads=data('listener-api'),events=data('sound-events-api'),visit=data('visit'),{starts,decodes}=data('webaudio-api');
const manifest=JSON.parse(fs.readFileSync('out/work/play/site/audio/manifest.json'));
const hash=b=>createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync('out/work/play/site/audio/manifest.json')),visit.audioManifest);
const rows=fs.readFileSync(o+'timeline.jsonl','utf8').trimEnd().split('\n').map(JSON.parse);
const shots=rows.filter(r=>r.type==='image');
for(const {detail:d} of shots)for(const f of ['png','jpg'])assert.equal(hash(fs.readFileSync(o+d.name+'.'+f)),d[f]);
assert.equal(rows[0].detail.output,rows.at(-1).detail.output);
assert.equal(heads.length,visit.finalTick+1);
assert.equal(heads.at(-1).count,events.length);
assert(heads.every((h,i)=>h.tick===i&&h.p.length===3&&h.q.length===4&&[...h.p,...h.q,h.ms].every(Number.isFinite)&&(!i||h.count>=heads[i-1].count&&h.ms>=heads[i-1].ms)));
assert(events.every((e,i)=>heads[e.tick]&&(!i||e.tick>=events[i-1].tick)));
const game=visit.game.flatMap(x=>x.rows);
const pot=game.find(x=>x.kind==='pot_ended');
const paid=visit.game.find(x=>x.rows.some(r=>r.kind==='pot_pushed'));
assert.equal(paid.previous.pot,pot.potStacks);assert.equal(paid.state.pot,pot.oddStacksLeft);
for(const [seat,n] of Object.entries(paid.previous.stacks))assert.equal(paid.state.stacks[seat],n+(pot.shares[seat]??0));
assert(game.some(x=>x.kind==='night_ended'&&x.reason==='left'&&x.handsPlayed===1));
assert(visit.closed&&visit.input.every(i=>i.trusted)&&visit.gaps.length===0);
const plays=events.map((e,i)=>({e,i})).filter(r=>r.e.action==='play');
// For repeated short effects only, use the unique same-piece row inside
// src/sound/player.ts's 0.25 s grace interval. This is attribution, not a player callback.
const matches=new Map();
for(const s of starts){
  assert.equal(s.context,'running');assert.equal(s.candidates.length,1);
  const {id,file,piece}=s.candidates[0];
  const d=decodes[s.decode];assert(d.ready&&s.ms>=d.ready.ms);
  assert.equal(hash(fs.readFileSync('public/'+file)),d.sha);
  const candidates=plays.filter(({e})=>e.id===id&&e.take%manifest.items[id].pieces.length===piece&&e.tick<s.tick&&
    (e.kind!=='sound'||e.loop||s.tick-e.tick-1<=15));
  assert.equal(candidates.length,1);assert(!matches.has(candidates[0].i));
  matches.set(candidates[0].i,s);
}
const table=[['index0','game_tick','kind','id','take0','silent','association','start_state','start_page_ms','offset_s','sha256','listed_s','next_sampled_draw','age_s','status_at_sample']];
for(const {e,i} of plays){
  const s=matches.get(i);
  const label=!s?'no associated start':e.kind==='sound'&&!e.loop?'piece + grace window':'unique ID and piece';
  const pieces=manifest.items[e.id]?.pieces,seconds=pieces?.[e.take%pieces.length]?.seconds;
  const draw=visit.frames.find(f=>f.tick>e.tick)?.tick,age=(draw-e.tick-1)/visit.meta.tickHz;
  const status=e.loop?'loop':!seconds?'unknown duration':age*e.rate+e.offsetTicks/visit.meta.tickHz>=seconds?'past listed span':'within listed span';
  table.push([i,e.tick,e.kind,e.id,e.take,e.silent===true,label,s?.tick,s?.ms,s?.args[1],s?decodes[s.decode].sha:null,seconds,draw,age,status]);
}
const report=table.map(row=>row.join('\t')).join('\n')+'\n';
if(process.argv.includes('--write'))fs.writeFileSync(root+'play.tsv',report);
console.log({images:shots.length,events:events.length,plays:plays.length,starts:starts.length,unmatched:plays.length-starts.length,
  linePlays:plays.filter(p=>p.e.kind==='line').length,lineStarts:plays.filter(p=>p.e.kind==='line'&&matches.has(p.i)).length,
  skips:visit.frames.filter(f=>f.note.includes('skipped')),silent:plays.filter(p=>p.e.silent),
  noManifest:plays.filter(p=>!manifest.items[p.e.id]),failedDecodes:decodes.filter(d=>d.failed).length,
  rawDigest:hash(report),fileErrors:visit.errors,missing:visit.missing});
