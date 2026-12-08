// B3593 (3), B3601 (3): from a gag's own take, made-up takes: the shop's loop rows as the gag wrote them, the four
// beds, and at the tick where the loops alone read highest (given): the line of the highest listed peak and LUFS
// (C6.19, -1 dB, -15.4 LUFS, 2.82 s) at its speaker's mouth at gain 1, started 20 ticks before; then the same with
// cards.deal four times on that one tick (3 from one seat, 1 from another; the loudest piece, gain 1) and menu.tap
// twice on that one tick (the loudest piece, gain 1). node variants2.mjs <gag take> <name> <loop ids> <tick> <who>
import fs from "node:fs";
const B = "/tmp/look/mend/b3593/takes";
const [file, name, loopsArg, tickArg, who] = process.argv.slice(2);
const T = Number(tickArg);
const g = JSON.parse(fs.readFileSync(file, "utf8"));
const loops = loopsArg.split(",");
const count = (sound, ticks) => { const out = []; for (let t = 0; t <= ticks; t++) { const n = sound.filter((r) => r.tick < t || (t === 0 && r.tick === 0)).length; if (!out.length || out[out.length - 1][1] !== n) out.push([t, n]); } return out; };
const keysOf = new Set(g.sound.filter((r) => r.action === "play" && loops.includes(r.id)).map((r) => r.key));
const isLoopRow = (r) => loops.includes(r.id) || (r.key !== null && keysOf.has(r.key));
const isBed = (r) => typeof r.id === "string" && r.id.startsWith("bed.");
const mouth = { Donnie: [0.6654, 1.2062, -0.0014], Sal: [-0.0066, 1.1303, -0.5329], Vince: [-0.6556, 1.2607, -0.0014] }[who];
const base = { action: "play", gain: 1, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0 };
const line = { ...base, tick: T - 20, id: "C6.19", kind: "line", at: mouth, source: `${who}.mouth`, take: 0, key: `line:${who}` };
const deal = (seat, at) => ({ ...base, tick: T, id: "cards.deal", kind: "sound", at, source: `seat:${seat}`, take: 1 });
const tap = () => ({ ...base, tick: T, id: "menu.tap", kind: "sound", at: [0.005, 0.7405, 0.286], source: "house_card", take: 1 });
const write = (variant, more, withLoops = true) => {
  const sound = [...g.sound.filter((r) => (withLoops && isLoopRow(r)) || isBed(r)), ...more].sort((a, b) => a.tick - b.tick);
  fs.writeFileSync(`${B}/${name}.${variant}.take.json`, JSON.stringify({ ...g, preset: `${name}.${variant}`, sound, soundCount: count(sound, g.ticks) }));
  console.log(`${name}.${variant}: ${sound.length} rows; added at tick ${T}: ${more.map((r) => `${r.id}@${r.tick}`).join(", ")}`);
};
write("loops+beds+line", [line]);
write("loops+beds+line+deal4+tap2", [line, deal("Donnie", [0.4, 0.74, 0]), deal("Donnie", [0.4, 0.74, 0]), deal("Donnie", [0.4, 0.74, 0]), deal("Vince", [-0.4, 0.74, 0]), tap(), tap()]);
write("beds+deal4+tap2", [deal("Donnie", [0.4, 0.74, 0]), deal("Donnie", [0.4, 0.74, 0]), deal("Donnie", [0.4, 0.74, 0]), deal("Vince", [-0.4, 0.74, 0]), tap(), tap()].map((r) => r), false);
