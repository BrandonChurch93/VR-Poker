// Fresh node, once. Stock buildPhase6Take, no mix, no replay simulation.
// Writes a new proof only; refuses to replace a previous recording.
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { fromSrc } from "../../tools/lib/src.mjs";
import { buildPhase6Take } from "../../tools/phase6takes.mjs";

const file = name => new URL("proof/" + name, import.meta.url);
const raw = file("list.extinguisher-sal.s1987.take.json.gz");
const record = file("list.record.json");
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
assert(!existsSync(raw) && !existsSync(record), "proof already exists");
const { countTimed, readTheList } = await fromSrc("sound", "testing", "listread.ts");
const { sound } = await fromSrc("sound", "index.ts");
const { parseWorldTake, worldAt } = await fromSrc("capture", "worldtake.ts");
const cold = countTimed();
assert.equal(cold.linesTimed, 0);
const list = await readTheList();
const bytes = readFileSync(new URL("../../public/audio/manifest.json", import.meta.url));
const { items } = JSON.parse(bytes);
assert.equal(list.items, Object.keys(items).length);
assert(list.wordTimes && list.wordKept > 0);
for (const id of ["G4.22", "C11.01"]) assert.equal(sound.lineSeconds(id), items[id].pieces[0].seconds);
const options = { seed: 1987, lean: true, checkSound: false };
console.log({ cold, list, options });
const { text, measures } = await buildPhase6Take("extinguisher-sal", options);
writeFileSync(raw, gzipSync(text), { flag: "wx" });
const packed = readFileSync(raw);
const expanded = gunzipSync(packed);
assert.equal(hash(expanded), hash(text));
const take = parseWorldTake(expanded.toString());
const hz = take.clock.tickHz, rows = take.slices;
const errors = [];
const check = (ok, description) => { if (!ok) errors.push(description); };
const log = { base: "12ae87145f6eddabe405728a8561f56d80172ce5", node: process.version, options,
  cold, list, manifest: hash(bytes), expanded: hash(expanded), gzip: hash(packed), bytes: expanded.length,
  gzipBytes: packed.length, measures, errors };
const sounds = take.sound.filter(e => e.kind === "line");
const starts = rows.talk.flatMap(([, t]) => t.started);
log.lines = starts.map(l => {
  const id = l.lineId, item = items[id], duration = item?.pieces[0]?.seconds;
  const key = "line:" + l.speaker;
  const plays = sounds.filter(e => e.id === id && e.tick === l.startTick && e.key === key && e.action === "play");
  const later = sounds.find(e => e.key === key && e.tick > l.startTick && ["play","stop"].includes(e.action));
  const timing = item?.timing;
  const last = timing?.words?.at(-1)?.end;
  const finalWord = last == null ? null : l.startTick + last * hz;
  const until = l.startTick + (timing?.sound?.to ?? duration) * hz;
  const ticks = l.endTick - l.startTick;
  const sameKeyLimit = Math.min(take.ticks, later?.tick ?? Infinity);
  const present = rows.talk.some(([,t]) => t.speaking.some(s =>
    s.lineId === id && s.startTick === l.startTick && s.cutTick != null));
  check(Number.isFinite(duration) && sound.lineSeconds(id) === duration, id + ": manifest");
  check(ticks === Math.round(duration * hz), id + ": recorded duration");
  check(plays.length === 1 && !plays[0].silent && !l.notLoaded, id + ": audible play request");
  check(l.cutTick == null && !present, id + ": talk cut");
  check(until <= sameKeyLimit && (finalWord == null || finalWord <= sameKeyLimit), id + ": protected sound");
  return { ...l, duration, ticks, plays:plays.length, finalWord, until, sameKeyLimit,
    next: later && [later.action,later.id,later.tick], cutObserved:present };
});
const words = starts.flatMap(l => (items[l.lineId]?.timing?.words ?? []).map(w => ({
  id:l.lineId, speaker:l.speaker, word:w.w,
  from:l.startTick+w.start*hz, to:l.startTick+w.end*hz,
})));
const intersections = [];
for (const [i,a] of words.entries()) for (const b of words.slice(i+1)) {
  const overlap = Math.min(a.to,b.to)-Math.max(a.from,b.from);
  if (a.speaker !== b.speaker && overlap > 1e-8) intersections.push({a,b,overlap});
}
log.alignment = { words:words.length, intersections,
  absent:starts.filter(l => !items[l.lineId]?.timing?.words?.length).map(l => l.lineId) };
check(!intersections.length, "different speakers' aligned words intersect");
const events = rows.game.flatMap(([,g]) => g.happenings);
const paid = events.filter(e => e.kind === "money_spent");
const done = events.filter(e => e.kind === "thing_done" && e.name.includes("extinguisher"));
const blast = done.filter(e => e.name === "use.extinguisher.blast.sal");
const answer = log.lines.filter(l => l.lineId === "G4.22");
const stare = log.lines.filter(l => l.lineId === "C11.01");
const presses = rows.hands.flatMap(([,h]) => h.presses).filter(s => /^shop[.](buy|use)/.test(s));
const held = measures.usedHand;
const on = worldAt(take,measures.useTriggeredTick);
const thing = on.things.list.find(t => t.id === measures.boughtThingId);
const pins = take.sound.filter(e => e.id === "ext.pin" && e.action === "play");
const path = { paid, done, presses, pins, hand:held, heldId:on.hands[held]?.holds,
  tracked:on.hands[held]?.tracked, heldBy:thing?.heldBy, item:thing?.data.item,
  bought:on.shop.bought, mark:on.shop.marks?.Sal };
log.path = path;
check(measures.faults.length === 0 && measures.cardSkipped.length === 0, "stock hand checks");
check(paid.length === 1 && paid[0].what === "extinguisher" && paid[0].to === "house" &&
  paid[0].dollars === 40 && paid[0].stacks === 4, "single payment");
check(!presses.length && measures.handSliceChanges >= 100, "no injected purchase/use");
check(held === "right" && path.tracked && path.heldId === measures.boughtThingId &&
  path.heldBy === held && path.bought.some(b => b.uid === path.heldId && b.item === "extinguisher"), "two-way physical ownership");
check(measures.notHeldTicks === 0 && measures.heldTicks > 0 && pins.length === 1 &&
  pins[0].tick < measures.useTriggeredTick && measures.maxMarkUntil > measures.useTriggeredTick &&
  measures.recoveredTick > measures.useTriggeredTick, "pin, blast and thaw");
check(blast.length === 1 && answer.length === 1 && answer[0].speaker === "Sal" &&
  answer[0].setOffTick === blast[0].happenedTick && answer[0].startTick === blast[0].happenedTick + 2*hz,
  "Sal responds to this blast after the written pause");
check(stare.length === 1 && stare[0].speaker === "Sal" && stare[0].startTick >= answer[0]?.endTick,
  "same speaker waits");
let samples = 0;
for (let t=0; t<=take.ticks; ++t) {
  const w=worldAt(take,t);
  if (w.tick !== t + take.startTick || !w.hands || !w.game || !w.shop || !w.men.Sal || !w.talk) {
    errors.push("unreadable at "+t); break;
  }
  samples++;
}
const end = worldAt(take,take.ticks);
log.replay = { format:take.format, version:take.version, hz, samples, end:end.tick, sounds:end.sound.events.length,
  slices:Object.fromEntries(Object.entries(rows).map(([k,v]) => [k,v.length])) };
check(end.sound.events.length === take.sound.length && samples === take.ticks+1, "complete parsed timeline");
writeFileSync(record, JSON.stringify(log,null,2)+"\n", { flag:"wx" });
console.log(JSON.stringify({ digest:log.expanded, replay:log.replay, path, lines:log.lines, errors }));
assert.deepEqual(errors,[]);
