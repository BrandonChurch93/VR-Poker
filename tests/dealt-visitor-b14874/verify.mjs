// Read-only audit. Run in the recorded evidence directory on any machine with Node >=20.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const r=JSON.parse(readFileSync('receipt.json'));
const ticks=JSON.parse(gunzipSync(readFileSync('ticks.json.gz')));
assert.equal(r.stamp.commit,'c56b40687722a9e0d6282db8cf87084ebcedda4f');
assert.equal(r.stamp.changes,'');
assert.equal(r.http,200);
assert.deepEqual(r.errors,[]);
assert(r.states.every(s=>s.deck===52&&!s.orders.length&&!s.bought.length));
const at=t=>r.states.find(s=>s.tick===t);
const rows=new Map(ticks.map(x=>[x[0],x]));
const inRange=(a,b)=>Array.from({length:b-a+1},(_,i)=>{let x=rows.get(a+i);assert(x,'missing '+(a+i));return x});
const game=(kind)=>r.events.filter(e=>e[1]==='game'&&e[2].kind===kind);
const you=(kind)=>game(kind).filter(e=>e[2].seat==='You');
assert.equal(you('ante_paid').length,1);
assert.equal(game('money_spent').length,0);
const five=at(4959).cards;
assert.equal(new Set(five.map(c=>c[0])).size,5);
assert.deepEqual(five.map(c=>c[6]),[-.148,-.074,0,.074,.148].map(x=>[x,.74015,.418]));
assert.equal(r.inputs.find(x=>x[0]===5005)[1],'down');
assert.equal(r.inputs.find(x=>x[0]===5107)[1],'up');
const mm=[0,0,0,0,0];
for(const [t,l,h,,,,open,cash,pot,cards] of inRange(4959,5237)){
  const held=t>=5021&&t<5123;
  assert.deepEqual([l,h,open,cash,pot,cards.length],[null,held?'house_card':null,held,190,40,5]);
  for(const [id,slot,,,,,p] of five){
    const c=cards.find(x=>x[0]===id);
    assert.deepEqual(c.slice(1,5),[slot,'row','table',null]);
    mm[slot]=Math.max(mm[slot],1000*Math.hypot(...p.map((v,i)=>v-c[5+i])));
  }
}
assert.deepEqual(mm,[0,0,0,0,0]);
assert.equal(game('thing_done').filter(x=>x[2].name==='buy.card').length,1);
console.log('279 consecutive world states; per-slot peak mm',mm);
const card=(t,id)=>rows.get(t)[9].find(x=>x[0]===id);
assert.equal(rows.get(5654)[2],'card.14');
assert.equal(card(5674,'card.14')[3],'air');
assert(r.events.some(([t,k,e])=>t===5703&&k==='table'&&e.what==='hit'&&e.on==='Sal'&&e.id==='card.14'));
assert.deepEqual(card(5734,'card.14'),card(4959,'card.14'));
assert(at(5920).cards[4][5]);
for(const x of inRange(5238,5920)){
  assert.deepEqual(x.slice(7,9),[190,40]);
  assert.deepEqual(x[9].map(c=>c[0]).sort(),five.map(c=>c[0]).sort());
}
assert.deepEqual(at(5920).view.seats.You.cards,at(4959).view.seats.You.cards);
assert.equal(rows.get(6712)[2],'card.6');
assert.deepEqual(you('cards_swapped').map(x=>[x[0],x[2].count]),[[6910,1]]);
assert.deepEqual(at(7723).cards.map(c=>c[0]),['card.22','card.10','card.3','card.33','card.14']);
assert.deepEqual(at(7723).cards.map(c=>({rank:c[7],suit:c[8]})),at(7723).view.seats.You.cards);
console.log('5h returned free in 60 ticks; one different card, 3h, became 10d.');
assert.deepEqual(you('move').map(e=>[e[0],e[2].move,e[2].dollars]),[[5978,'check',0],[8477,'call',20]]);
assert.equal(you('hand_shown')[0][0],9427);
const pot=game('pot_ended')[0][2];
assert.deepEqual([pot.endedBy,pot.winners,pot.potDollars],['showdown',['Sal'],100]);
assert.equal(game('hand_ended')[0][2].dollarsAfter.You,170);
assert.equal(Object.values(game('hand_ended')[0][2].dollarsAfter).reduce((x,y)=>x+y),800);
assert.equal(at(10978).view.handNumber,2);
console.log('Showdown: Sal $100 pot, player $170, table $800. Hand 2 started.');
