// Offline only; no engine or browser. Argument: directory holding run output.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const get=k=>JSON.parse(readFileSync(process.argv[2]+'/'+k+'.json'));
const events=get('events'), talk=get('talk'), end=get('final'), report=get('report');
const seats=Object.fromEntries(end.view.order.map(s=>[s,200]));
let carry=0,open=null,pot=null,pushed=false,done=0;
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
for(const e of events){
 switch(e.kind){
  case 'hand_started':
   assert(!open);assert.equal(e.carriedStacks,carry);open=e;break;
  case 'man_tops_up':
   assert.equal(e.dollars,200);seats[e.man]+=e.dollars;console.log('top up',e.tick,e.man,e.dollars);break;
  case 'money_spent':
   seats.You-=e.dollars;if(e.to!=='house')seats[e.to]+=e.dollars;break;
  case 'pot_ended':
   assert(open&&!pot&&e.hand===open.hand&&e.keysHand===open.keysHand);
   assert.equal(e.potStacks,sum(e.putInStacks)+carry);
   assert.equal(e.potDollars,10*e.potStacks);
   assert.equal(e.potStacks,sum(e.shares)+e.oddStacksLeft);
   assert.equal(e.oddStacksLeft,e.potStacks%e.winners.length);
   assert.deepEqual(Object.keys(e.shares).sort(),[...e.winners].sort());
   for(const winner of e.winners)assert.equal(e.shares[winner],Math.floor(e.potStacks/e.winners.length));
   pot=e;break;
  case 'pot_pushed':
   assert(pot&&!pushed&&e.hand===pot.hand);assert.deepEqual(e.to,pot.winners);
   for(const s in seats)seats[s]+=10*((pot.shares[s]||0)-pot.putInStacks[s]);
   carry=pot.oddStacksLeft;pushed=true;break;
  case 'hand_ended':
   assert(pushed&&e.hand===pot.hand);assert.deepEqual(e.dollarsAfter,seats);
   console.log(e.hand,e.tick,open.phase,open.keysHand?'keys':'cash',pot.endedBy,pot.winners.join('+'),pot.winnerKind,pot.potDollars,10*carry,JSON.stringify(seats));
   done++;open=pot=null;pushed=false;break;
  case 'night_ended':
   assert.equal(e.handsPlayed,done);assert.equal(e.playerDollars,seats.You+(e.givenBack||0));
   assert.equal(e.playerDollars,end.view.seats.You.dollars);console.log(e);break;
 }
}
assert(!pot&&done>0&&done===report.kinds.pot_pushed&&end.info.game.over);
console.log('verified settlements',done,'total',end.view.totalDollars);
const tally=a=>Object.fromEntries([...new Set(a)].sort().map(k=>[k,a.filter(x=>x===k).length]));
const lines=talk.filter(l=>l.what==='line');
console.log('all starts',talk.length,tally(talk.map(l=>l.what)));
console.log('spoken',lines.length,tally(lines.map(l=>l.speaker)));
console.log('spoken by moment block',tally(lines.map(l=>l.momentId?.split('.')[0]||'none')));
console.log('unique spoken moments',new Set(lines.map(l=>l.momentId).filter(Boolean)).size);
console.log('unique spoken lines',report.distinct,'once rows started',report.once);
console.log('adjacent spoken repeats',report.adjacent,'once repeats',report.repeats);
console.log('first spoken',lines[0]);
