// One mouse, one engine, one sale, one hand. No capture preset, shortcuts or restart.
// Gesture references: house-card-tap/desktop, hands.mouse-boombox,
// hands.mouse-switch-draw and table.leaveaward. No test module is imported.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {config,clockNumbers} from '../../src/core/config.ts';
import {startNight,TAKE_SLICES} from '../../src/capture/worldtake.ts';
import {readyForLobby} from '../../src/capture/remember.ts';
import {gameViews,eyesFovDegrees} from '../../src/capture/views.ts';
import {sub} from '../../src/hands/math.ts';
import {mouseHands} from '../../src/hands/sources/mouse.ts';
import {tablePort} from '../../src/hands/table-port.ts';
import {moneyOf,potOf,worthOf} from '../../src/scenes/table/money.ts';
import {cardsOf} from '../../src/scenes/table/cards.ts';
import {getHouseCardLayout} from '../../src/shop/card.ts';
import {cardStateOfWorld,cardPoseOfWorld,cardPointOfUv} from '../../src/shop/touch.ts';
import {readTheList} from '../../src/sound/testing/listread.ts';
import {mixTake,soundLogOf} from '../../tools/mix.mjs';
import {RATE} from '../../tools/lib/mixer.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const settings={preset:'night.first',seed:1987,mode:'live',byHands:true,autoplay:false};
const clock=clockNumbers(config), hz=clock.tickHz, value=config.game.stackValue;
const r={startUTC:new Date().toISOString(),clock,settings,commit:git('rev-parse','HEAD'),
  starts:0,steps:0,stage:'preflight',status:'INCOMPLETE',chargesUSD:0,paidCalls:0,
  used:null,missing:null,shop:[],watch:[],events:[],milestones:[],checks:0,deckTicks:0,
  inputCount:0,lateInputs:0,leavePresses:0,fees:{purchase:0,other:0,refund:0,ante:0}};
let w,night,mouse,x=0,y=-.2;
const started=performance.now(),inputHash=createHash('sha256');
const ledger=()=>w?.game.view && ({hand:w.game.view.handNumber,stage:w.game.view.stage,
  you:w.game.view.seats.You.stacks*value,pot:w.game.view.potStacks*value,
  pending:w.game.pending?.what,actor:w.game.pending?.actor,grip:[w.hands.left.holds,w.hands.right.holds]});
function mark(stage,extra={}){
  r.stage=stage;
  const row={stage,tick:w?.tick,...extra,state:ledger()};
  r.milestones.push(row);console.log(JSON.stringify(row));
}
const seen=k=>r.events.filter(e=>e.kind===k);
const mine=k=>seen(k).filter(e=>e.seat==='You');
const asked=what=>w.game.pending?.actor==='You'&&w.game.pending?.what===what;
const one=a=>{assert.equal(a.length,1,'expected exactly one row');return a[0]};
const slices=Object.fromEntries(TAKE_SLICES.map(s=>[s,[]])),last={},soundCount=[];
function snap(){
  const t=w.tick-night.startTick;
  for(const k of TAKE_SLICES){
    const json=JSON.stringify(w[k]);
    if(last[k]!==json){slices[k].push([t,JSON.parse(json)]);last[k]=json}
  }
  const size=w.sound.events.length;
  if(soundCount.at(-1)?.[1]!==size)soundCount.push([t,size]);
}
function step(n=1){
  for(let i=0;i<n;i++){
    assert(r.steps<18000,'bounded observer tick limit');
    night.engine.step(1);r.steps++;
    assert.equal(w.tick,night.startTick+r.steps);
    assert(!w.hands.autoplay,'unexpected autoplay');
    for(const event of w.game.happenings){
      const {kind,seat}=event;
      if(['night_started','hand_started','money_spent','ante_paid','deal_done','draw_started',
        'cards_swapped','hand_shown','move_refused','pot_ended','pot_pushed','hand_ended',
        'player_left','night_ended','stacks_returned'].includes(kind)||kind==='move'&&seat==='You'||
        kind==='thing_done'&&event.name.includes('boombox')){
        const {readerWhy,why,...rest}=event;
        r.events.push({...rest,observed:w.tick});
      }
      if(kind==='money_spent')r.fees[event.what==='boombox'?'purchase':'other']+=event.dollars;
      if(kind==='ante_paid'&&seat==='You')r.fees.ante+=event.dollars;
      if(kind==='player_left')r.fees.refund=event.givenBack??0;
      // Individual stacks can be offered one at a time. The reader marks
      // this unpaid part "too_few" until the full call is physically in.
      if(kind==='move_refused')assert(event.tried==='push_stacks'&&event.reason==='too_few'&&
        r.stage==='poker turn'&&r.currentCall>1,'unexpected refusal: '+event.reason);
    }
    for(const p of night.set.shop.cardTouch().presses)if(!p.startsWith('shop.hover:'))r.shop.push([w.tick,p]);
    for(const p of w.hands.presses)if(p.startsWith('watch.')){
      r.watch.push([w.tick,p]);if(p==='watch.leave')r.leavePresses++;
    }
    const g=night.set.game.night()?.game;
    if(g){assert.equal(g.totalStacks(),g.expectedTotalStacks(),'cash conservation');r.checks++}
    const cards=cardsOf(w.things);
    if(cards.length){
      assert.equal(cards.length,52);assert.equal(new Set(cards.map(c=>c.id)).size,52);
      assert.equal(new Set(cards.map(c=>c.data.rank+':'+c.data.suit)).size,52);r.deckTicks++;
    }
    snap();
  }
}
function wait(label,done,cap=3600){
  for(let t=0;t<cap&&!done();t++)step();
  assert(done(),'timeout: '+label);
}
function send(e){
  const tick=w.tick;
  if(r.releaseInput!==undefined&&tick>r.releaseInput)r.lateInputs++;
  r.inputCount++;inputHash.update(JSON.stringify([tick,e])+'\n');
  mouse.push(tick,e);
}
function move(a,b,t=20,rest=10){
  assert(Number.isFinite(a)&&Number.isFinite(b)&&Math.max(Math.abs(a),Math.abs(b))<=1,'target outside picture '+[a,b]);
  const u=x,v=y;
  for(let i=1;i<=t;i++){x=u+(a-u)*i/t;y=v+(b-v)*i/t;send({type:'move',x,y});step()}
  step(rest);
}
function point(p,t=20,rest=10){
  const at=mouse.screenOf(p);assert(at,'target behind eyes');move(...at,t,rest);
}
const button=(type,n)=>{send({type});step(n)};
const key=(code,down)=>send({type:'key',code,down,focused:false});
const tap=(code,n=2,after=3)=>{key(code,true);step(n);key(code,false);step(after)};
function touch(control,result=control){
  mark('tap '+control);
  const area=getHouseCardLayout(cardStateOfWorld(w)).regions.find(a=>a.press===control);
  assert(area,'no card target '+control);
  const [a,b,c,d]=area.uv;
  const before=r.shop.length;
  point(cardPointOfUv(cardPoseOfWorld(w),(a+c)/2,(b+d)/2));
  send({type:'move',x,y});button('down',8);send({type:'move',x,y});button('up',120);
  assert.deepEqual(r.shop.slice(before).map(e=>e[1]),[result]);
  assert(asked('ante'));
}
function drag(a,b,c,d){
  move(a,b,5,0);button('down',2);move(c,d,20,0);button('up',5);
}
function pay(count){
  for(let i=0;i<count;i++){
    const stack=moneyOf(w.things,'You').filter(t=>t.kind==='stack'&&!t.heldBy&&t.p[2]>.2)
      .sort((a,b)=>b.p[1]-a.p[1]||b.p[0]-a.p[0])[0];
    assert(stack,'no loose stack');
    point(stack.p,28,18);button('down',90);
    assert.equal(w.hands[mouse.active()].holds,stack.id);
    point([-.04,tablePort.layout(w).feltY,.09],28,18);button('up',60);
  }
}
const ids=()=>tablePort.playerCards(w).sort((a,b)=>a.place-b.place).map(c=>c.id);
const card=id=>w.things.list.find(t=>t.id===id).p;
function exchange(){
  const old=ids(),slot=1;assert.equal(old.length,5);
  if(mouse.active()!=='right')tap('Tab',3,12);
  point(card(old[2]),20,32);button('down',110);assert.equal(w.hands.right.holds,'fan.You');
  tap('KeyF',3,70);tap('Tab',3,6);button('up',12);
  point(card(old[slot]),20,32);button('down',110);assert.equal(w.hands.left.holds,old[slot]);
  point([-.07,config.seat.tableHeightM,.085],1,59);button('up',0);
  point([-.25,config.seat.tableHeightM,.38],1,0);
  wait('return after draw',()=>asked('turn'));
  const next=ids();r.exchange={slot,old,next};
  assert.equal(one(mine('cards_swapped')).count,1);
  assert(!old.includes(next[slot]));assert.deepEqual(next,old.map((id,i)=>i===slot?next[i]:id));
  tap('Tab',3,10);point([0,config.seat.tableHeightM,.42],1,22);
  button('down',100);button('up',100);assert.equal(w.hands.right.holds,null);
}
function balances(){
  const seats=['Donnie','You','Vince','Sal'];
  const shown=seats.map(s=>worthOf(moneyOf(w.things,s)));
  const booked=seats.map(s=>w.game.view.seats[s].stacks);
  const pot=worthOf(potOf(w.things));
  return {seats,shown,booked,pot,ok:shown.every((v,i)=>v===booked[i])&&pot===w.game.view.potStacks};
}
function play(){
  night=startNight(settings);r.starts++;w=night.engine.world;
  const {aim,from}=gameViews['room.v1'];
  mouse=mouseHands(config,tablePort,{ahead:sub(aim,from),aspect:16/9,fovDegrees:eyesFovDegrees(config,16/9)});
  night.setSource(mouse);snap();mark('seated');
  wait('initial ante',()=>asked('ante'),7200);step(120);r.opening=ledger();
  const tab='shop.category:Fun and games';
  touch(tab,'shop.card.pick');touch(tab);touch('shop.tile:boombox');touch('shop.buy');touch('shop.back');
  mark('delivery');
  const box=()=>w.things.list.find(t=>t.kind==='boombox'&&t.data?.bought&&t.data.bought===w.shop.bought[0]?.uid);
  wait('paid box at rest',()=>box()?.asleep,20*hz);
  assert.deepEqual(w.shop.bought.map(b=>b.item),['boombox']);
  const paid=one(seen('money_spent'));
  assert.equal(paid.what,'boombox');assert.equal(paid.to,'house');assert.equal(paid.dollars,50);
  assert.equal(ledger().you,r.opening.you-paid.dollars);
  r.box={id:box().id,uid:box().data.bought,rest:w.tick};
  mark('take box',r.box);
  drag(-.9,.95,.9,-.95);
  const top=()=>[box().p[0],box().p[1]+.149,box().p[2]];
  point(top());key('KeyE',true);step(60);point(top(),6,20);button('down',120);
  assert(ledger().grip.includes(r.box.id),'box not held');
  mark('press Play');tap('KeyT',20,60);assert(w.shop.boomboxPlaying,'no play');
  const tape=one(w.sound.events.filter(e=>e.action==='play'&&e.key==='boombox.tape'));
  r.tape=structuredClone(tape);assert.equal(tape.source,'thing:'+r.box.id);
  assert.equal(tape.kind,'music');assert.equal(tape.id,config.music.tape.id);assert(!tape.loop);
  button('up',150);key('KeyE',false);step(90);
  assert.deepEqual(ledger().grip,[null,null]);assert(w.shop.boomboxPlaying);
  mark('return to table');
  // Reverse one full normalized drag from the saturated yaw/pitch to the table centre.
  drag(.94,-.18,-.06,.82);step(40);
  assert(asked('ante'));mark('ante');pay(1);assert.equal(one(mine('ante_paid')).dollars,value);
  while(!seen('hand_ended').length){
    wait('prompt or settlement',()=>seen('hand_ended').length||w.game.pending?.actor==='You');
    if(seen('hand_ended').length)break;
    const what=w.game.pending.what,serial=w.game.stepNumber;
    mark('poker '+what);step(100);assert(asked(what));
    if(what==='turn'){
      const due=w.game.view.toCallStacks;r.currentCall=due;
      if(due){
        const before=mine('move').length;
        pay(due);
        wait('full call',()=>mine('move').length>before,600);
        const call=mine('move').at(-1);
        assert.equal(call.move,'call');assert.equal(call.dollars,due*value);
      }
      else{point([.10,config.seat.tableHeightM,.30]);tap('KeyK');step(60)}
    }else if(what==='draw')exchange();
    else if(what==='show'){
      point(tablePort.shape(w,'fan.You').p,28,18);button('down',90);
      for(const delay of [12,12,40])tap('KeyF',1,delay+1);
      point([.05,config.seat.tableHeightM,.32],28,18);button('up',30);
    }else throw Error('unexpected prompt: '+what);
    wait('gesture accepted',()=>w.game.stepNumber!==serial||seen('hand_ended').length,600);
  }
  mark('payout');
  const result=one(seen('pot_ended')),push=one(seen('pot_pushed')),end=one(seen('hand_ended'));
  assert.deepEqual(push.to,result.winners);assert.equal(one(mine('cards_swapped')).count,1);one(mine('hand_shown'));
  r.payout={putIn:result.putInStacks.You*value,share:(result.shares.You??0)*value,
    after:end.dollarsAfter.You,settled:null};
  assert.equal(r.payout.after,r.opening.you-paid.dollars-r.payout.putIn+r.payout.share);
  wait('physical payout settled',()=>balances().ok&&!w.things.list.some(t=>
    ['stack','roll'].includes(t.kind)&&(t.heldBy||t.data?.path||t.data?.potThen))&&ledger().grip.every(v=>!v),1800);
  r.payout.settled=w.tick;r.atSettlement=balances();one(mine('ante_paid'));
  assert.equal(ledger().you,r.payout.after);
  mark('watch');tap('KeyW');wait('watch up',()=>w.ui.watchUp,240);step(50);
  tap('KeyH');wait('help open',()=>w.ui.helpOpen,240);step(50);
  mark('hold leave');r.leaveDown=w.tick;key('KeyL',true);wait('watch.leave',()=>r.leavePresses===1,400);
  r.releaseInput=w.tick;key('KeyL',false);step();
  wait('leave finalized',()=>seen('night_ended').length,2400);
  wait('lamp farewell',()=>readyForLobby(w,false),1200);step(120);
  const leave=one(seen('player_left')),nightEnd=one(seen('night_ended'));
  r.exit={leave,nightEnd,table:balances(),terminal:w.things.terminal?.settled?.tick};
  assert.equal(nightEnd.reason,'left');assert.equal(nightEnd.handsPlayed,1);
  assert.equal(leave.dollars,r.payout.after);assert.equal(nightEnd.playerDollars,leave.dollars);
  assert(r.exit.table.ok);assert.equal(r.leavePresses,1);assert.equal(r.lateInputs,0);
  assert.equal(r.fees.ante,value);assert.equal(r.fees.refund,0);assert.equal(r.fees.other,0);
  one(seen('money_spent'));one(mine('ante_paid'));one(seen('hand_ended'));
  assert(r.checks>0&&r.deckTicks>0);
  mark('exit settled');
}
function audio(){
  const take={format:'vr-poker-world-take',version:1,...settings,startTick:night.startTick,
    ticks:r.steps,clock,slices,soundCount,sound:w.sound.events};
  const events=soundLogOf(take);
  r.soundRows={raw:take.sound.length,reach:events.length,silent:events.filter(e=>e.silent).map(e=>e.id)};
  mark('offline shipped mix');
  const m=mixTake(take,config,{shipped:true});
  r.used=Object.keys(m.used).length;r.missing=Object.keys(m.missing);
  r.audio={sampleRate:RATE,samples:m.left.length,duck:m.stats.tapeUnderVoice,
    skipped:m.skipped.length,lufs:m.stats.lufs,deckFiles:Object.entries(m.used).filter(([k])=>k.includes(r.tape.id))};
  assert(r.used>0);assert.deepEqual(r.missing,[]);assert(Object.values(m.used).every(u=>u.road==='shipped'));
  assert.equal(r.audio.duck.depthDb,6);assert.equal(r.audio.duck.rampSeconds,.08);
  // Mixer's played duration is rounded to 0.1 ms. Report only conservative
  // interior overlap, never treat a few samples of rounding as concurrency.
  const span=p=>{const a=p.startSample??p.tick*(RATE/hz);return [a,Math.min(m.left.length,a+Math.floor(p.seconds*RATE)-4)]};
  const deck=one(m.played.filter(p=>p.key==='boombox.tape'&&p.id===r.tape.id));
  const [a,b]=span(deck);r.audio.deckSpan=[a,b];
  r.audio.concurrent=m.played.filter(p=>p.class==='voice').flatMap(p=>{
    const [c,d]=span(p),lo=Math.max(a,c),hi=Math.min(b,d);
    return hi>lo?[{id:p.id,tick:p.tick,start:lo,end:hi}]:[];
  });
  assert(r.audio.concurrent.some(s=>s.end-s.start>RATE*.08));
  assert.equal(m.left.length,m.right.length);assert.equal(m.left.length,r.steps*RATE/hz);
  for(const track of [m.left,m.right])assert(track.every(Number.isFinite)&&track.some(v=>v!==0));
  r.audio.stereoHash=createHash('sha256').update(m.left).update(m.right).digest('hex');
}
try{
  assert.equal(git('status','--porcelain'),'');
  assert.equal(git('rev-parse','HEAD^'),'6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31');
  r.list=(await readTheList()).said;play();audio();r.status='PASS';
}catch(err){
  r.status='FAIL';r.error=String(err.stack).split('\n').slice(0,8).join('\n').replaceAll(process.cwd(),'.');
  process.exitCode=1;
}finally{
  r.final=ledger();r.tick=w?.tick;r.elapsedSeconds=(performance.now()-started)/1000;
  r.inputHash=inputHash.digest('hex');r.endUTC=new Date().toISOString();r.maxRSSKiB=process.resourceUsage().maxRSS;
  console.log('RECEIPT '+JSON.stringify(r));
}
