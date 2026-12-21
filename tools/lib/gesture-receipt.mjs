// Private diagnostic, never loaded by the page or stock mix command.
// A receipt is a deny filter, not a source of approvals, rows or files.
import { createHash } from "node:crypto";
import { fromSrc } from "./src.mjs";
import { gesturePlan } from "./gesture-plan.mjs";

const { liveGestures } = await fromSrc("sound", "wordless.ts");
const { recordedVetoes } = await fromSrc("sound", "wordless-reservation.ts");
const { firstSpeech } = await fromSrc("talk", "system.ts");
const { finiteMouth } = await fromSrc("sound","line-mouth.ts");
// Sal alone defaults to a stepped pose; his live system explicitly reads
// the smooth slice (src/scenes/sal/index.ts). Preserve the other defaults.
const pose = (man,draw) => man==="Sal" && typeof draw==="function"
  ? (state,tick,cfg) => draw(state,tick,cfg,{stepped:false}) : draw;
const heads = new Map();
for (const man of ["Sal","Donnie","Vince"]) {
  const { headDrawnAt } = await fromSrc("scenes",man.toLowerCase(),"built","headdrawn.ts");
  heads.set(man,pose(man,headDrawnAt));
}

// For a private worldAt -> live reader adapter only. The built head is a
// non-enumerable live getter, not recorded geometry. Use the same per-man
// sums and published tick as gesturePlan. Never borrow a stand-in mouth,
// another man's head or a supplied headDrawn property from the file.
export function receiptMen(state,cfg,owners) {
  const men = {...state.men};
  for (const [man,draw] of heads) {
    const seat = men[man] = {...men[man]};
    delete seat.headDrawn;
    if (!owners.has(man)) continue;
    try {
      const head = draw(state,state.tick,cfg);
      if (finiteMouth(head?.mouth)) Object.defineProperty(seat,"headDrawn",{value:head});
    } catch { /* A missing pose cannot enable playback. */ }
  }
  return men;
}
const hash = text => createHash("sha256").update(text).digest("hex");
const takeHash = take => hash(JSON.stringify(take) + "\n");
const fileOf = (list, id) => list.items[id]?.pieces?.[0]?.file;
const matches = (take,w) => w.mode === "live" && w.seed === take.seed && w.preset === take.preset;
const validTake = take => take?.format === "vr-poker-world-take" && take.version === 1 &&
  take.mode === "capture" && Number.isSafeInteger(take.startTick) && take.startTick >= 0 &&
  Number.isSafeInteger(take.ticks) && take.ticks > 0 && Number.isSafeInteger(take.startTick + take.ticks);

// Observe each *published* state once, before any sync, including states
// without draws. Keep the normal pre-publication reader.step call intact.
export function recordTriggers({ list, cfg, loaded, accepted, windows }) {
  const starts = [], cold = [], skipped = [], queues = [];
  let owner, log, start, tick, drawn, sealed = false, checked;
  const invalid = () => { sealed = true; throw Error("non-contiguous private gesture observation"); };
  const gate = liveGestures(list, cfg, id => {
    const ready = loaded(id);
    if (!ready) cold.push([tick,id,null]);
    return ready;
  }, accepted, windows, "table");
  if (!gate) return;
  const current = w => !sealed && owner === w && w.tick === tick && log === w.sound.events;
  const close = () => {
    if (!drawn && tick !== undefined) {
      const last = skipped.at(-1);
      if (last?.[1] === tick - 1) last[1] = tick;
      else skipped.push([tick,tick]);
    }
  };
  const reader = {
    ...gate,
    read(w, open, extra) {
      if (!current(w)) invalid();
      checked = undefined;
      drawn = true;
      return gate.read(w, open, extra);
    },
    matchesFile(row, file) {
      const ok = gate.matchesFile(row, file);
      checked = ok ? {row,file} : undefined;
      return ok;
    },
    attach(row, cancel) {
      // createPlayer reaches this point only after begin and a buffered,
      // positioned source. A claim alone (including a busy sink) is not a hit.
      const release = gate.attach(row, cancel);
      if (release) {
        if (!current(owner) || checked?.row !== row || row.tick + 1 !== tick ||
            starts.at(-1)?.[0] === tick) invalid();
        starts.push([tick,row.id,checked.file]);
        checked = undefined;
      }
      return release;
    },
  };
  return {
    reader,
    observe(w) {
      if (sealed || w.mode !== "live" || !Number.isSafeInteger(w.tick)) invalid();
      if (!owner) { owner = w; log = w.sound.events; start = w.tick; }
      else if (w !== owner || w.sound.events !== log || w.tick !== tick + 1) invalid();
      close();
      tick = w.tick;
      drawn = false;
      const q = firstSpeech(w).map(({lineId,due}) => ({lineId,due}));
      const last = queues.at(-1);
      if (last && JSON.stringify(last[2]) === JSON.stringify(q)) last[1]++;
      else queues.push([tick-start,tick-start,q]);
    },
    // Optional loader notification, never poll or reprioritize a cold file.
    decoded(w,id) {
      if (!current(w)) invalid();
      for (const miss of cold) if (miss[1] === id && miss[2] === null) miss[2] = tick;
    },
    finish(take) {
      if (!owner || !current(owner) || !validTake(take) || !matches(take,owner) ||
          start !== take.startTick || tick !== start + take.ticks) invalid();
      close();
      sealed = true;
      const text = JSON.stringify({format:"private-gesture-v1", take:takeHash(take), starts, cold, skipped, queues});
      // Retain this pin independently from the sidecar; never trust a
      // self-reported hash read from the playback file.
      return {text, pin:hash(text)};
    },
  };
}

function open(take,cfg,text,pin) {
  if (!validTake(take) || typeof text !== "string" || hash(text) !== pin ||
      take.clock?.tickHz !== cfg.clock.tickHz) return;
  let r;
  try { r = JSON.parse(text); } catch { return; }
  if (r?.format !== "private-gesture-v1" || r.take !== takeHash(take) || !Array.isArray(r.starts)) return;
  const starts = new Map();
  let previous = take.startTick;
  for (const row of r.starts) {
    if (!Array.isArray(row) || row.length !== 3) return;
    const [tick,id,file] = row;
    if (!Number.isSafeInteger(tick) || tick <= previous || tick > take.startTick + take.ticks ||
        typeof id !== "string" || !/^F1\.\d{2}$/.test(id) || typeof file !== "string" ||
        !file.startsWith("voice/" + id + ".") || !/^[a-f0-9]{64}$/.test(file.slice(12))) return;
    starts.set(tick,{id,file});
    previous = tick;
  }
  // Do not let the optional sidecar replace stricter native evidence.
  const view = { ...take, speechReservations:r.queues };
  const vetoes = recordedVetoes(view,cfg,"table");
  if (!vetoes) return;
  if (Object.hasOwn(take,"speechReservations")) {
    const native = recordedVetoes(take,cfg,"table");
    if (!native) return;
    for (let t=0; t<=take.ticks; t++) {
      if (JSON.stringify(native.at(t)) !== JSON.stringify(vetoes.at(t))) return;
    }
  }
  return {view,vetoes,allows(tick,id,list) {
    const hit = starts.get(tick);
    return hit?.id === id && hit.file === fileOf(list,id);
  }};
}

// Recompute eligible voices from real snapshots and verified assets first.
// Do not use the diagnostic draw ranges or decode times to create offers.
export function receiptPlan(options,text,pin) {
  const {take,cfg,list} = options;
  const receipt = open(take,cfg,text,pin);
  if (!receipt) return [];
  const drawnHead = {...options.drawnHead,Sal:pose("Sal",options.drawnHead?.Sal)};
  return gesturePlan({...options,drawnHead,take:receipt.view,scope:"table",missedDraws:undefined})
    .filter(v => receipt.allows(take.startTick + v.startTick + 1,v.row.id,list));
}

// A fresh live reader rechecks current acts, current readiness, current
// speech AND the recorded queue. It can lose a start, never synthesize it.
export function receiptReader({take,cfg,list,loaded,accepted,windows},text,pin) {
  const receipt = open(take,cfg,text,pin);
  if (!receipt) return;
  let owner, log, tick, closed = false;
  const gate = liveGestures(list,cfg,id => receipt.allows(tick,id,list) && loaded(id),accepted,windows,"table");
  if (!gate) return;
  return {...gate, read(w,openNow) {
    if (!owner) { owner = w; log = w.sound.events; }
    const local = w.tick - take.startTick;
    if (closed || w !== owner || log !== w.sound.events || !matches(take,w) ||
        !Number.isSafeInteger(local) || local < 0 || local > take.ticks || w.tick < tick) {
      closed = true;
      gate.pause();
      return;
    }
    tick = w.tick;
    return gate.read(w,openNow,receipt.vetoes.at(local));
  }};
}
