() => {
  "use strict";
  // Private closure; never replace a game method, clock, source, or state field.
  const api=window.vrPoker, info=api.info(), canvas=document.querySelector("#view");
  const gl=canvas.getContext("webgl2"), dbg=gl.getExtension("WEBGL_debug_renderer_info");
  const check=(ok,reason)=>{if(!ok) throw Error(reason)};
  const renderer=dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
  let lost=false;
  canvas.addEventListener("webglcontextlost",()=>{lost=true});
  check(renderer && /NVIDIA/i.test(renderer) && /ANGLE/i.test(renderer) && /T4/.test(renderer) &&
    !/swiftshader|llvmpipe|software/i.test(renderer) && !gl.isContextLost(),"hardware");
  check(info.mode==="capture" && !info.stub && info.preset==="night.first" && info.seed===1988 &&
    info.tier==="rough" && info.game.tick===0 && info.game.startTick===0 && !info.take &&
    info.tickHz===60 && !info.game.autoplay && !info.game.over,"start");
  const order=["You","Sal","Donnie","Vince"];
  const bank=Object.fromEntries(order.map(k=>[k,200]));
  const total=a=>a.reduce((x,y)=>x+y,0), values=x=>order.map(k=>x[k]);
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const dollars=a=>a.every(v=>Number.isSafeInteger(v)&&v>=0);
  const r={renderer,order,mode:info.mode,preset:info.preset,seed:info.seed,tier:info.tier,
    tick:0,decks:0,cash:0,added:0,house:0,maxQuiet:0,events:[],talk:[],refused:[],decisions:[],
    balances:[],payouts:[],hands:0,over:false,ending:null,lines:0};
  let armed=false, quiet=0, previous=null, stamp=null, line=null, open=null, pot=null, paid=false, carry=0;
  function ledger(e,v) {
    const common=[e.tick,r.tick,e.hand];
    r.events.push([...common,e.kind]);
    if(r.events.length===1) check(e.kind==="night_started"&&e.seed===1988&&e.nightNumber===1&&
      !e.lastNightBust&&e.startDollars===200,"first");
    switch(e.kind){
      case "hand_started":
        check(!open && e.carriedStacks===carry,"carry");
        open={hand:e.hand,tick:e.tick,keys:e.keysHand,carry,opening:values(bank)};
        break;
      case "man_tops_up":
        check(order.includes(e.man)&&e.man!=="You"&&e.dollars===200,"top");
        bank[e.man]+=e.dollars;r.added+=e.dollars;break;
      case "money_spent":
        bank.You-=e.dollars;
        if(e.to==="house")r.house+=e.dollars;else bank[e.to]+=e.dollars;
        break;
      case "move_refused":r.refused.push([...common,e.tried,e.reason]);break;
      case "pot_ended": {
        const n=e.winners.length, put=values(e.putInStacks),shares=order.map(k=>e.shares[k]??0);
        check(open && !pot && open.hand===e.hand && open.keys===e.keysHand && n>0 &&
          dollars(put)&&dollars(shares)&&new Set(e.winners).size===n&&
          total(put)+carry===e.potStacks && e.potStacks*10===e.potDollars &&
          total(shares)+e.oddStacksLeft===e.potStacks && e.oddStacksLeft===e.potStacks%n &&
          Object.keys(e.shares).length===n&&e.winners.every(k=>order.includes(k)&&
            e.shares[k]===Math.floor(e.potStacks/n)),"split");
        pot={...open,closed:e.tick,by:e.endedBy,winners:[...e.winners],kind:e.winnerKind,
          put,shares,odd:e.oddStacksLeft,dollars:e.potDollars};
        break;
      }
      case "pot_pushed":
        check(pot&&!paid&&pot.hand===e.hand&&eq(e.to,pot.winners),"winner");
        order.forEach((k,i)=>bank[k]+=10*(pot.shares[i]-pot.put[i]));
        carry=pot.odd;paid=true;
        check(eq(values(bank),values(v.seats).map(a=>a.dollars))&&v.potDollars===10*carry,"settlement");
        Object.assign(pot,{push:e.tick,observed:r.tick,after:values(bank)});
        r.payouts.push(pot);
        return "pot-"+r.payouts.length;
      case "hand_ended":
        check(paid&&e.hand===pot.hand&&eq(values(e.dollarsAfter),values(bank)),"close");
        pot.end=e.tick;r.hands++;open=pot=null;paid=false;break;
      case "night_ended":
        check(!r.ending&&!open&&!pot&&r.hands>0&&e.handsPlayed===r.hands,"ending");
        bank.You+=e.givenBack||0;r.house-=e.givenBack||0;
        check(bank.You===e.playerDollars&&eq(values(bank),values(v.seats).map(a=>a.dollars)),"final");
        r.ending={tick:e.tick,observed:r.tick,hands:e.handsPlayed,reason:e.reason,
          playerDollars:e.playerDollars,returned:e.givenBack||0};
    }
  }
  function inspect(w) {
    const ids=new Set();
    for(const t of w.things.list) if(t.kind==="card"){
      const k=t.data.index;
      check(Number.isInteger(k)&&k>=0&&k<52&&!ids.has(k)&&t.id==="card."+k&&
        t.data.rank===(k>>2)+2&&t.data.suit==="cdhs"[k&3],"identity");
      ids.add(k);
    }
    check(ids.size===52,"deck");
    const v=w.game.view;
    const a=[...values(v.seats).map(x=>x.dollars),v.potDollars,r.house];
    check(v.order.length===4&&dollars(a)&&total(a)===v.totalDollars&&v.totalDollars===800+r.added,"cash");
    if(!eq(a,previous)){r.balances.push([r.tick,...a]);previous=a}
  }
  inspect(api.state());
  check(eq(previous,[200,200,200,200,0,0]),"opening");
  r.initial={cards:52,tick:0,balances:previous};
  function advance(){
    check(armed&&!r.over,"sequence");
    let pic=null;
    for(let i=0;i<1000&&!pic;i++){
      check(r.tick<432000&&!lost&&!gl.isContextLost(),"limit");
      const w=api.step(1),g=w.game,v=g.view;
      r.tick++;
      check(w.tick===r.tick&&w.hands.autoplay&&w.mode==="capture"&&w.seed===1988&&
        g.happeningsBefore===r.events.length,"continuity");
      quiet=g.happenings.length?0:quiet+1;r.maxQuiet=Math.max(quiet,r.maxQuiet);
      check(quiet<=7200,"quiet");
      for(const e of g.happenings) pic=ledger(e,v)||pic;
      for(const l of w.talk.started) {
        r.talk.push([r.tick,l.what,l.lineId]);
        if(l.what==="line"){check(l.lineId&&line!==l.lineId,"adjacent");line=l.lineId;r.lines++}
      }
      inspect(w);r.decks++;r.cash++;
      if(g.stepNumber!==stamp){
        stamp=g.stepNumber;
        r.decisions.push([r.tick,stamp,v.handNumber,g.pending?.actor,g.pending?.what]);
      }
      if(g.over){
        check(!pic&&r.ending&&r.lines&&r.hands===r.payouts.length,"terminal");
        r.over=true;pic="end";
      }
    }
    return {tick:r.tick,pic,over:r.over,cash:r.cash,decks:r.decks,events:r.events.length,hands:r.hands};
  }
  function draw(){
    const before=performance.now(), data=api.still("eyes"), mid=performance.now();
    const pixels=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    const finish=performance.now(), {calls,programs}=api.stats(), {men,game}=api.info();
    let lo=255,hi=0;
    for(let i=0;i<pixels.length;i+=404){lo=Math.min(lo,pixels[i]);hi=Math.max(hi,pixels[i])}
    check(!gl.isContextLost()&&!lost&&!gl.getError()&&hi-lo>20&&calls>0&&programs>0&&
      game.tick===r.tick&&Object.keys(men).length===3&&Object.values(men).every(x=>x.drawn==="built"),"readback");
    return {data,tick:r.tick,calls,programs,lo,hi,drawPngMs:mid-before,readMs:finish-mid};
  }
  return {renderer,draw,advance,arm:()=>{check(!armed&&api.setAutoplay(true)===true,"autoplay");armed=true},
    report:()=>({...r,lost:lost||gl.isContextLost()})};
}
