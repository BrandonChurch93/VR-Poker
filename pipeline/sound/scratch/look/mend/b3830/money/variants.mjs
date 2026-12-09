// B3830 (4): made-up takes for the mixer. From a gag's own take (the four beds, the head): a man's line at his
// mouth (C6.19, the line of the highest listed peak and LUFS, Donnie's place, gain 1) from tick 40, and at tick 60
// money.drop: the put-down (gain 0.393, at 0.1, 0.74, 0.3) or the bounce (gain 0.363, at 0, 0.74, 0.1), each of
// the four pieces (the row's `take` is the piece's index in the list). The gains are the table's builder's print
// (9:57 AM MT). node variants.mjs
import fs from "node:fs";
const B = "/tmp/look/mend/b3783/money/takes";
const g = JSON.parse(fs.readFileSync("/tmp/look/mend/b3593/takes/use.boombox.play.whole.take.json", "utf8"));
const isBed = (r) => typeof r.id === "string" && r.id.startsWith("bed.") && r.action === "play";
const count = (sound, ticks) => { const out = []; for (let t = 0; t <= ticks; t++) { const n = sound.filter((r) => r.tick < t || (t === 0 && r.tick === 0)).length; if (!out.length || out[out.length - 1][1] !== n) out.push([t, n]); } return out; };
const base = { action: "play", gain: 1, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0 };
const line = { ...base, tick: 40, id: "C6.19", kind: "line", at: [0.6654, 1.2062, -0.0014], source: "Donnie.mouth", take: 0, key: "line:Donnie" };
const drop = (piece, gain, at) => ({ ...base, tick: 60, id: "money.drop", kind: "sound", at, source: null, take: piece, gain });
const write = (name, rows, beds = true) => {
  const sound = [...(beds ? g.sound.filter(isBed) : []), ...rows].sort((a, b) => a.tick - b.tick);
  fs.writeFileSync(`${B}/${name}.take.json`, JSON.stringify({ ...g, ticks: 240, preset: name, sound, soundCount: count(sound, 240) }));
  console.log(name, sound.length, "rows");
};
write("beds+line", [line]);
for (const p of [0, 1, 2, 3]) {
  write(`beds+line+putdown.p${p + 1}`, [line, drop(p, 0.393, [0.1, 0.74, 0.3])]);
  write(`beds+line+bounce.p${p + 1}`, [line, drop(p, 0.363, [0, 0.74, 0.1])]);
  write(`beds+putdown.p${p + 1}`, [drop(p, 0.393, [0.1, 0.74, 0.3])]);
  write(`beds+bounce.p${p + 1}`, [drop(p, 0.363, [0, 0.74, 0.1])]);
  write(`putdown.p${p + 1}.alone`, [drop(p, 0.393, [0.1, 0.74, 0.3])], false);
  write(`bounce.p${p + 1}.alone`, [drop(p, 0.363, [0, 0.74, 0.1])], false);
}
