import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {parseCsv, checkLedger, openRows} from "../../pipeline/sound/lib/ledger.mjs";
import {makePlan, callCost} from "../../pipeline/sound/lib/plan.mjs";
import {rules, checks, packet42, privateAuthority, distinctions} from "./rules.mjs";

const base="6014e28c2245da555f566378dcb454a063e066d0";
const journal="278051c33f79ea65924ba9645debf171eb57a872";
const hearing="23b952f879a9ccd169fb1210838e245cfa0cd090";
const listen="e64975e362c73b3a3055fe90103f87f3b34222a0";
const sample="ff8f8c4977d737b917239a0978a1bce24a260f4b";
const git=(...a)=>execFileSync("git",["--no-lazy-fetch",...a],{maxBuffer:32<<20});
const text=(p,ref=base)=>git("show",ref+":"+p).toString();
const json=(...a)=>JSON.parse(text(...a));
const digest=b=>createHash("sha256").update(b).digest("hex");
const idOf=n=>"F1."+n;
const num=id=>id.slice(-2);
const ref=path=>new URL(path,import.meta.url);
const expectedNames=["","remake","third","fourth","fifth","sixth"];
const takeName=(id,i)=>id+".take1"+(i?"."+expectedNames[i]:"");
const liveEffects=["cigar.draw","table.fingertap"];

export function build() {
  const inputs=["audio/voice","audio/sfx","audio/trials","src/faces","src/sound","src/scenes","script/lines.json",
    "sound/sounds.json","config/showcase.json","public/audio/manifest.json","public/faces/index.json","parts/PARTS.json",
    "pipeline/sound/lib","pipeline/sound/rest/first.json","pipeline/sound/proposals"];
  assert.equal(git("diff","--name-only",base,"--",...inputs).toString(),"","working inputs drifted");
  assert.equal(git("diff","--name-only",base,hearing,"--","audio/voice").toString(),"","voice evidence advanced");
  const ids=new Map(git("ls-tree","-r",base,"audio/voice","audio/sfx","audio/trials","audio/records")
    .toString().trim().split("\n").map(line=>{const [a,p]=line.split("\t");return [p,a.split(" ")[2]];}));
  const wav=p=>{
    assert.ok(ids.has(p),p);
    const b=git("cat-file","blob",ids.get(p));
    assert.equal(b.toString("ascii",0,4),"RIFF",p);
    return {path:p,blob:ids.get(p),bytes:b.length,sha256:digest(b)};
  };
  const csv=text("audio/LEDGER.csv",hearing), charged=parseCsv(csv);
  assert.equal(digest(csv),"7874af3c477b28700b0bcd231bd84796afa88d2283f0607101d8d6cf9def1998");
  assert.ok(csv.startsWith(text("audio/LEDGER.csv")));
  assert.equal(charged.length,859);
  assert.deepEqual(openRows(charged),[]);
  assert.deepEqual(checkLedger(charged,26400),{total:25526,faults:[]});
  assert.deepEqual(charged.slice(856).map(r=>r.row_id),["tape.load.T1","tape.load.T2","tape.load.T3"]);
  const log=text("kit/PROGRESS.md",journal);
  assert.match(log,/B16952, Dec 21,.*tape\.load\.T3 only/);
  assert.match(log,/1171: .*Three V4 reactions.*Six V4 reactions.*Comparing the two groans/);
  const old=text("kit/journal/PROGRESS-0001-0930.md",journal);
  assert.ok(old.includes("one file of the two goes with Status 344"));
  assert.ok(old.includes("Status 344 (stamp 11:15 PM MT, Dec 8) reached the chat"));
  const gainProof=text("tests/B16942/RESULT.md",packet42.evidence.split(":")[0]);
  for(const hash of [packet42.raw,packet42.pcm,packet42.timing])assert.ok(gainProof.includes(hash));
  const pilot=text("pipeline/sound/scratch/look/mend/b4057/cutfirst.txt");
  for(const x of ["14 of 73","9 of 76"])assert.ok(pilot.includes(x));
  assert.ok(text("pipeline/sound/HANDOVER.md").includes("B2795 (2)"));
  const config=json("config/showcase.json"), e=config.elevenlabs;
  assert.equal(e.paidCallsOpen,false);
  assert.equal(e.authorizedCredits,26400);
  const order=json("pipeline/sound/rest/first.json");
  const policy=order.rows.filter(x=>x.ordered?.startsWith("B16826,"));
  assert.equal(policy.length,13);
  assert.deepEqual(policy.map(x=>x.id),charged.slice(842,855).map(x=>x.row_id));
  assert.equal(order.rows.find(x=>x.id==="F1.40").after,"F1.15");
  assert.deepEqual(order.heldByTheLead.map(x=>x.id),["F1.21","F1.28","F1.30"]);
  assert.ok(!order.rows.some(x=>["F1.13","F1.39"].includes(x.id)));
  const fx=json("pipeline/sound/proposals/sounds-vince-F1.28-F1.30.json").rows;
  const plan=makePlan({config,sounds:fx,pieces:[],lines:[],ledger:charged});
  const sounds=json("sound/sounds.json").sounds;
  const m=json("public/audio/manifest.json"), face=json("public/faces/index.json").rows;
  const lines=json("script/lines.json"), f1=lines.filter(x=>x.block==="F1");
  const held=f1.filter(x=>!m.items[x.id]);
  assert.equal(f1.length,46);
  assert.equal(held.length,22);
  assert.deepEqual(held.map(x=>x.id).sort(),Object.keys(rules).map(idOf).sort());
  assert.deepEqual(json("parts/PARTS.json").rows.filter(x=>x.unit==="sound"&&x.state==="stand-in"&&x.id.startsWith("sound.voice.")).map(x=>x.id.slice(12)).sort(),held.map(x=>x.id).sort());
  const acts=text("src/faces/acts.ts"), gates=text("src/sound/gesture-approval.ts");
  assert.ok(text("src/faces/gesture-cue.ts").includes('a.id !== "F1.17" && a.id !== "F1.44"'));
  assert.ok(gates.includes("const approved: readonly Acceptance[] = []"));
  assert.ok(m.notShipped.some(x=>x.row==="F1.17"&&x.outOnTheLeadsWord));
  assert.equal(m.items["F1.16"].pieces[0].file,"voice/F1.16");
  assert.ok(text("src/faces/wordless.ts").includes('id: "F1.16", man: "Sal"'));
  assert.ok(text("src/scenes/men/drawn.ts").includes("TELL_SETTLE_STEPS = 8"));
  assert.deepEqual([config.clock.tickHz,config.clock.puppetStepHz],[60,15]);
  const holds=[...text("src/scenes/sal/built/sip-windows.ts").matchAll(/holdEnd: (\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(holds,distinctions["14"].holdEndSteps);
  const components=[...ids.keys()].filter(p=>/^audio\/voice\/(?:cuts\/(?:levelled\/)?|source\/)F1\.\d\d\..*wav$/.test(p));
  const receipts=id=>charged.flatMap((r,i)=>r.row_id===id?[{row:i+1,planned:+r.planned_credits,charged:+r.credits_charged}]:[]);
  const recordings=f1.map(l=>{
    const {id,speaker,text:direction}=l,n=num(id);
    const files=components.filter(p=>p.includes("/"+id+"."));
    const history=receipts(id);
    assert.equal(history.length,files.filter(p=>p.startsWith("audio/voice/source/")).length,id);
    const sources=history.map((h,i)=>{
      const take=takeName(id,i),path="audio/voice/source/"+take;
      const raw=wav(path+".wav"),meta=json(path+".json");
      assert.equal(meta.take,take);
      assert.equal(meta.piece,id);
      assert.equal(meta.model_sent,"eleven_v4");
      assert.equal(meta.inputs.length,1);
      assert.equal(meta.inputs[0].voice_id,e.voices[speaker].id);
      const r=charged[h.row-1];
      assert.equal(+r.seconds_or_characters,meta.inputs[0].text.length,take);
      assert.equal(+meta.headers["character-cost"],h.charged,take);
      return {take,...h,sent:meta.inputs[0].text,voice:meta.inputs[0].voice_id,model:meta.model_sent,
        receiptBlob:ids.get(path+".json"),raw,verdict:checks[n]?.[i]??(r.note.includes("check not passed")?"historical miss":"see receipt")};
    });
    const path="audio/voice/cuts/"+id;
    let cut=null;
    if(files.includes(path+".wav")){
      const c=json(path+".json"),source=sources.find(x=>x.take===c.take);
      assert.ok(source,id);
      assert.equal(c.id,id);assert.equal(c.speaker,speaker);assert.equal(c.voice_id,source.voice);
      assert.equal(c.model,source.model);assert.equal(c.scene.file,source.raw.path);
      assert.equal(c.text_sent,source.sent);
      cut={...wav(path+".wav"),metaBlob:ids.get(path+".json"),take:c.take,
        from:c.scene.start,to:c.scene.end,seconds:c.seconds,pulses:c.pulses?.map(x=>[x.start,x.peak,x.end])??[],
        bursts:c.noWord?.bursts?.count??null,stopStart:c.noWord?.bursts?.stopStart?.named??null};
    }
    const levelled=files.filter(p=>p.includes("/levelled/")).map(wav);
    assert.equal(files.length,sources.length+Number(!!cut)+levelled.length);
    return {id,speaker,direction,detail:l.detail??null,manifest:m.items[id]?.pieces.map(p=>p.file)??[],
      record:history.length?"audio/records/talk."+id+".md":null,sources,cut,levelled};
  });
  assert.equal(recordings.reduce((s,x)=>s+x.sources.length,0),65);
  assert.equal(recordings.reduce((s,x)=>s+x.sources.length+Number(!!x.cut)+x.levelled.length,0),components.length);
  const sent=recordings.flatMap(x=>x.sources.map(s=>s.sent));
  const review=json("tests/B16884/receipt.json",listen).movies.flatMap(m=>m.cards);
  const three=json("tests/B16847/selection.json");
  assert.deepEqual(three.map(x=>x.id),["F1.43","F1.36","F1.37"]);
  assert.deepEqual(review.map(x=>x.row),["07","09","10","11","12","14","41","41","41"].map(idOf));
  const measured=text("tests/B16936/README.md",sample).split("\n").filter(l=>l.startsWith("| F1."))
    .map(l=>l.split("|").slice(1,7).map(c=>c.trim().split("→").at(-1)));
  assert.equal(measured.length,13);
  const rows=held.map(l=>{
    const {id,speaker}=l,n=num(id);
    const [clock,event,proof,state="private-only",authority=privateAuthority]=rules[n];
    assert.ok(acts.includes('id: "'+id+'", man: "'+speaker+'"'));
    assert.ok(l.kind==="sound"&&l.spoken===""&&!l.sound_id&&face[id].silent&&face[id].man===speaker);
    const group=acts.split("export const "+clock.toUpperCase()+"_ACTS:")[1].split("];")[0];
    assert.ok(group.includes('id: "'+id+'"'),id);
    const owner=["17","44"].includes(n)?null:speaker;
    const {cut,sources}=recordings.find(x=>x.id===id);
    const a=order.rows.find(x=>x.id===id)??order.heldByTheLead.find(x=>x.id===id);
    if(a){assert.equal(a.script,l.text,id);assert.equal(a.man,speaker);}
    const variants=[a?.sentAs,a?.again].filter(Boolean).map(prompt=>({
      prompt,spentOn:sources.filter(x=>x.sent===prompt).map(x=>x.row),seenInF1:sent.filter(x=>x===prompt).length,
      paperOnly:callCost(prompt.length,plan.prices.voice),maySend:false}));
    let ticket=null;
    if(state==="private-only"){
      assert.ok(policy.includes(a)&&cut&&cut.stopStart===false&&cut.pulses.length);
      assert.equal(sources.length,n==="41"?2:1);
      assert.deepEqual(sources.map(x=>x.sent),variants.slice(0,sources.length).map(x=>x.prompt));
      assert.equal(cut.take,sources.at(-1).take);
      const role=n==="12"?"breath-only":"wordless";
      ticket={action:"inspect-local-only",id,owner,role,take:cut.take,raw:cut.sha256,
        alias:id+"."+cut.sha256,stem:"voice/"+id+"."+cut.sha256,credits:0,
        ...(n==="42"?{packet:packet42}:{})};
    }
    const effect=fx.find(x=>x.script_row===id);
    let survey=null;
    if(effect){
      assert.ok(!m.items[effect.id]&&!sounds.some(x=>x.id===effect.id)&&!receipts(effect.id).length);
      const units=plan.rows.find(x=>x.key==="order3").units.filter(u=>u.id===effect.id);
      assert.deepEqual(units.map(x=>x.cost),n==="28"?[6,6,6]:[34,34]);
      survey={id:effect.id,proposalTakes:effect.takes,keep:effect.keep,seconds:effect.seconds,
        costs:units.map(x=>x.cost),mustNot:effect.must_not,active:false};
    }
    const cards=review.filter(x=>x.row===id).map(({source,sha256,label})=>({source,sha256,label}));
    const earlier=three.find(x=>x.id===id);
    if(earlier)assert.equal(earlier.wav,cut.sha256);
    if(cards.length)assert.equal(cards[0].sha256,n==="41"?sources[0].raw.sha256:cut.sha256);
    const exposure=earlier?"1171 Donnie three; B16847 selection":cards.length?
      (n==="41"?"1171 whole first and two extracts only, NOT the later remake":"1171 Sal six; B16884 selection"):
      n==="17"?"Status 344 comparison D2.r04 then fourth; unresolved":
      n==="15"?"B4285 prepared; delivery not established":
      n==="44"?"B4360 prepared; delivery not established":
      ["38","42","46"].includes(n)?"B16897 private export failed -0.6 dBTP vs -1.0. No 1171 exposure established.":"No cue-specific delivery established";
    const counts=measured.find(x=>x[0]===id);
    const historical=counts&&n!=="41"?{starts:+counts[1],signal:+counts[2],wholeFirstBurst:+counts[3],eof:+counts[4],releases:+counts[5]}:null;
    const reuse= ticket?"same-cut offline inspection only":n==="44"?"existing physical marks only":
      n==="17"?"existing pool/scene routing only":n==="13"?"existing tobacco only":
      n==="15"?"archive for explicit same-take exception only":"none established";
    return {id,speaker,text:l.text,detail:l.detail??null,owner,clock,event,state,proof,authority,reuse,
      newSpendAllowed:false,inspectionCredits:0,conditions:distinctions[n]??null,
      recordingKey:id,priorRows:sources.map(x=>x.row),variants,hold:a?.heldBy??a?.afterBy??null,survey,
      exposure,cards,hearing:"unknown",decision:null,historical,ticket};
  });
  const byId=id=>rows.find(r=>r.id===id);
  assert.equal(byId("F1.42").ticket.raw,packet42.raw);
  assert.equal(rows.filter(r=>r.ticket).length,13);
  assert.equal(rows.filter(r=>r.owner).length,20);
  const v=json("src/scenes/vince/built/seconds.json").sips;
  assert.deepEqual(Object.values(v).map(x=>[x.top,x.lowers,x.back,x.steps]),[[23,28,39,51],[23,28,39,54],[23,28,39,51]]);
  const sal=json("src/scenes/sal/built/seconds.json").steps;
  assert.deepEqual([1,2,3].map(i=>sal["sal.action.shuffle."+i]),[60,74,53]);
  const forces=[0.4,0.5,0.45,0.55,0.45,0.35];
  assert.ok(text("src/sound/system.ts").includes('id: "table.fingertap", forces: ['+forces.join(", ")+']'));
  const physical=liveEffects.map(id=>({id,history:receipts(id),manifest:m.items[id].pieces.map(p=>p.file),
    source:[...ids.keys()].filter(p=>p.startsWith("audio/sfx/source/"+id+".")&&p.endsWith(".wav")).map(wav),
    cuts:m.items[id].pieces.map(p=>wav(p.source))}));
  const cue=lines.find(x=>x.id==="D2.r04");
  assert.equal(cue.sound_id,"F1.17");assert.equal(cue.text,byId("F1.17").text);
  const trials=[...ids.keys()].filter(p=>/^audio\/trials\/b(4285|4360|4493|4697)\/.*\.wav$/.test(p)).map(wav);
  assert.equal(trials.length,6);
  const reach=order.rows.find(x=>x.id==="F1.16");
  const live=recordings.find(x=>x.id===reach.id);
  assert.equal(live.direction,reach.script);
  assert.deepEqual(live.sources.map(x=>x.sent),[reach.sentAs]);
  assert.equal(live.cut.take,live.sources[0].take);
  assert.ok(!sent.includes(reach.again));
  assert.equal(physical[1].cuts.length,1);
  assert.ok(physical[1].cuts[0].sha256.startsWith("43d3797f7a18bf37"));
  return {schema:"B16965.offline.1",base,hearing,journal,listen,sample,
    ledger:{sha256:digest(csv),rows:charged.length,charged:25526,limit:26400,orderStop:25999,
      prices:plan.prices,authorizedHere:0,last:"tape.load.T3 only"},
    controls:{maySend:false,mayAsk:false,mayShip:false,approvals:[],first:"F1.42"},
    exceptions:{reach:"F1.16 already ships via Sal's own reach pushing another seat the pot, 0.5 s window, at most twice; not a held cue or .15 substitute.",
      reachVariants:{id:reach.id,retained:reach.sentAs,unused:reach.again,maySend:false,owner:"wordless.ts",decision:"no change; not proof of subjective approval"},
      scene:{id:cue.id,scriptLink:cue.sound_id,manifest:m.items[cue.id].pieces[0].file,
        source:wav("audio/voice/source/pride.take1.wav"),cut:wav("audio/voice/cuts/D2.r04.wav"),
        linkOnly:true,sceneBounds:json("audio/voice/cuts/D2.r04.json").scene},
      physical,forces,sips:v,trials},rows,recordings};
}

// Never trust a caller-provided allowlist or construct an approval object.
export function inspect(request, data=JSON.parse(readFileSync(ref("closure.json"),"utf8"))) {
  const current=build();
  assert.deepEqual(data,current,"inventory changed");
  return match(request,current);
}
function match(request,current){
  assert.ok(Array.isArray(request)&&request.length>0&&request.length<=13,"bounded array");
  const seen=new Set();
  for(const t of request){
    const expected=current.rows.find(r=>r.id===t?.id)?.ticket;
    assert.ok(expected,"held, exhausted, shipped or unknown");
    assert.ok(!seen.has(t.id),"duplicate");
    assert.deepEqual(t,expected,"noncanonical inspection");
    seen.add(t.id);
  }
  return {inspectOnly:[...seen],orders:[],approvals:[],credits:0};
}
export function checkedReader(){
  const current=build();
  assert.deepEqual(JSON.parse(readFileSync(ref("closure.json"),"utf8")),current,"snapshot mismatch");
  return request=>match(request,current);
}
