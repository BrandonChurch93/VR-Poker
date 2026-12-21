// Models a policy in which a permitted resume drains the context's pending resumes.
// The initial Sit always succeeds. No native policy, trusted input or PCM claim.
import { createSound } from "../../src/sound/index";
import { FakeAudio, type FakeGain, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../../src/sound/testing/night";
import { watchSeatVisibility } from "../../src/ui/page/seat-visibility";

function gate() {
  let release!: () => void;
  const promise = new Promise<void>(r => { release = r; });
  return { release, promise };
}

async function visit(name: string) {
  const faults: string[] = [], calls: string[] = [];
  const check = (ok: boolean, why: string) => { if (!ok) faults.push(why); };
  const page = Object.assign(new EventTarget(), { hidden: false });
  const input = new EventTarget(), canvas = new EventTarget();
  Object.assign(globalThis, { document: page, window: input });
  let lost = false, label = "Sit", made = 0, desktop = true;
  const audio = new FakeAudio();
  const native = audio.resume.bind(audio);
  const first = gate(), permit = gate(), pause = gate();
  const drain = async () => { await native(); first.release(); };
  audio.resume = () => {
    calls.push(label);
    if (calls.length === 1 || name === "ordinary" || name === "pending suspend") return native();
    if (calls.length === 2) return first.promise;
    if (name === "refusal" && calls.length === 3) return Promise.reject(Error("user denied"));
    if (name === "throw" && calls.length === 3) throw Error("gesture lost");
    return permit.promise.then(drain);
  };
  const sound = createSound({ makeAudio: () => { made++; return audio; },
    fetchBytes: madeUpSite({lineSeconds: 4}).fetchBytes });
  await sound.prepare();
  const { loader, player } = sound.parts();
  if (!loader || !player || !sound.sitDown()) throw Error("fixture unavailable");
  const master = player.master as FakeGain;
  const opens = () => master.gain.calls.filter(c=>c.kind==="ramp" && c.value>0).length;
  const unwatch = watchSeatVisibility(()=>desktop,sound.visibility,{canvas,lost:()=>lost});
  await loader.idle();
  await settle();
  audio.advance(1);
  const world = stepNight(1987,"live",60,{system:sound.system, quietTable:true,
    lines:[{tick:57,speaker:"Sal",lineId:"A1.01",ticks:240}]});
  player.sync(world);
  await loader.idle();
  player.sync(world);
  audio.advance(.125);
  const find = (id:string) => audio.starts.filter(s=>s.buffer===loader.buffer(id,0));
  const bed = find("bed.room_tone")[0], line = find("A1.01")[0];
  const intact = () => [bed,line].every(s=>s && s.started && s.started.when<=audio.currentTime &&
    s.stopped===null && s.reaches(audio.destination)) &&
    find("bed.room_tone").length===1 && find("A1.01").length===1 &&
    made===1 && player===sound.parts().player && master===player.master &&
    master.gain.value===player.masterLevel && opens()===1;
  check(intact() && audio.state==="running" && calls.length===1 && !!bed?.loop && !line?.loop,"initial graph");
  async function change(hidden:boolean, loss=lost) {
    label = hidden?"hide":loss?"loss":"show";
    if (loss!==lost) {
      lost=loss;
      canvas.dispatchEvent(new Event(loss?"webglcontextlost":"webglcontextrestored"));
    }
    if (hidden!==page.hidden) {
      page.hidden=hidden;
      page.dispatchEvent(new Event("visibilitychange"));
    }
    await settle();
  }
  function press(tag:string, trusted=true, repeat=false, type="pointerdown") {
    label=tag;
    const event = new Event(type);
    Object.defineProperties(event,{isTrusted:{value:trusted},repeat:{value:repeat}});
    input.dispatchEvent(event);
    label="after press";
  }
  if (name==="external") await audio.suspend();
  if (name==="pending suspend") {
    const suspend = audio.suspend.bind(audio);
    audio.suspend=()=>pause.promise.then(suspend);
  }
  await change(true);
  press("hidden");
  check(calls.length===1,"hidden start");
  if (name!=="pending suspend") check(audio.state==="suspended","suspension");
  await change(false);
  if (name==="pending suspend") {
    press("suspend in flight");
    check(calls.length===1,"no wake before pause settles");
    pause.release();
    await settle();
  }
  const auto = name==="external"?1:2;
  const pending = !["external","ordinary","pending suspend"].includes(name);
  check(calls.length===auto && (auto===1 || calls[1]==="show" || name==="pending suspend"),"automatic call");
  if (pending) check(audio.state==="suspended","show pending");
  world.tick+=5;
  player.sync(world);
  press("synthetic",false);
  press("repeat",true,true,"keydown");
  desktop=false;
  press("XR");
  desktop=true;
  if (name==="reversal") {
    await change(true);
    press("hidden again");
    await change(true,true);
    await change(false);
    press("still lost");
    await change(false,false);
  }
  await settle();
  check(calls.length===auto && intact(),"negative press filters or graph");
  const leave = () => { unwatch(); sound.standUp(); };
  if (name==="automatic late") {
    await drain();
    await settle();
  }
  const nudge = pending && name!=="automatic late";
  press("fresh",true,false,name==="reversal"?"keydown":"pointerdown");
  const refused = name==="refusal" || name==="throw";
  check(calls.length===auto+Number(nudge) && (!nudge || calls[2]==="fresh"),"fresh in-gesture wake");
  if (!refused) press("burst");
  await settle();
  if (refused) {
    press("synthetic retry",false);
    press("repeat retry",true,true,"keydown");
    check(calls.length===3 && audio.state==="suspended","refusal waits for gesture");
    press("next fresh",true,false,"keydown");
    check(calls[3]==="next fresh","fresh retry");
  }
  press("burst again");
  await settle();
  const expected=auto+Number(nudge)+Number(refused);
  check(calls.length<=expected,"duplicate in flight");
  if (name==="leave") leave();
  permit.release();
  await settle();
  if (name==="leave") {
    // Finish even the original native call if a broken implementation never nudged.
    if (audio.state==="suspended") await drain();
    await settle();
    press("after leave");
    check(!player.stats().running && master.gain.value===0 && opens()===1,"late reopen");
  } else {
    press("after settlement");
    await settle();
    if (audio.state==="running") audio.advance(.125);
    world.tick+=7;
    player.sync(world);
    check(audio.state===(name==="external"?"suspended":"running") &&
      audio.currentTime===(name==="external"?1.125:1.25),"clock progression");
    check(intact(),"same bed, line and master");
  }
  check(calls.length<=expected,"extra call after settlement");
  const result = { name, calls, state:audio.state, time:audio.currentTime, opens:opens(), made,
    bed:find("bed.room_tone").length, line:find("A1.01").length, running:player.stats().running, faults };
  if (name!=="leave") leave();
  return result;
}

export async function run(results: unknown[]) {
  for (const name of ["ordinary","external","pending suspend","automatic late","gesture","reversal","refusal","throw","leave"])
    results.push(await visit(name));
}
