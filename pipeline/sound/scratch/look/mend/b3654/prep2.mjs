// B3683: the made-up takes for the prints on the SHIPPED files (the tree's own list; no file of the tree is written).
// (a) the head nearer the rocket than the gag's take has it (0.901 m, the shop's builder, MEASURED by him): 0.5 m
//     and 0.3 m on the same line, and 0.3 m with the rocket straight off the right ear and straight off the left.
// (b) the gag's own take (made on this tree by tools/take.mjs) with G4.18 moved to tick 470 and G4.19 to 736, the
//     ticks the shop's builder STATED for his tip 2ebcff3d; every other row as the take has it.
import fs from "node:fs";
const B = "/tmp/look/mend/b3654";
const c = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const at = [0.2, 0.76, 0.14];
const seat = [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3];
const dir = seat.map((v, i) => v - at[i]);
const len = Math.hypot(...dir);
const row = (id) => ({ tick: 350, action: "play", at, source: "bottle_rocket", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, id, kind: "sound" });
const take = (name, p, ids = ["rocket.launch", "rocket.skitter"]) => {
  const sound = ids.map(row);
  const t = { format: "vr-poker-world-take", version: 1, preset: name, seed: 1987, startTick: 0, ticks: 600, linesTimed: "no line in it (made up for the print of B3683)", slices: { hands: [[0, { head: { p, q: [0, 0, 0, 1] } }]], things: [[0, { list: [] }]] }, sound, soundCount: [[0, 0], [351, sound.length]] };
  fs.writeFileSync(`${B}/takes/${name}.take.json`, JSON.stringify(t));
  console.log(name, "head", JSON.stringify(p.map((v) => Math.round(v * 1000) / 1000)), "distance m", Math.hypot(...p.map((v, i) => v - at[i])).toFixed(3));
};
take("rocket.sum.d0901", seat);
take("rocket.sum.d05", at.map((v, i) => v + (dir[i] / len) * 0.5));
take("rocket.sum.d03", at.map((v, i) => v + (dir[i] / len) * 0.3));
take("rocket.sum.d03.right", [at[0] - 0.3, at[1], at[2]]); // the head faces -z (q identity): +x is its right
take("rocket.sum.d03.left", [at[0] + 0.3, at[1], at[2]]);
take("rocket.launch.alone.shipped", seat, ["rocket.launch"]);
const g = JSON.parse(fs.readFileSync(`${B}/takes/gag.rocket.take.json`, "utf8"));
console.log("the gag's take: soundCount first", JSON.stringify(g.soundCount.slice(0, 6)), "last", JSON.stringify(g.soundCount.slice(-2)), "rows", g.sound.length, "linesTimed", g.linesTimed, "line", JSON.stringify(g.line).slice(0, 200));
const moved = g.sound.map((r) => (r.id === "G4.18" ? { ...r, tick: 470 } : r.id === "G4.19" ? { ...r, tick: 736 } : r));
moved.sort((a, b) => a.tick - b.tick);
g.sound = moved;
g.preset = "gag.rocket.g418at470";
fs.writeFileSync(`${B}/takes/gag.rocket.g418at470.take.json`, JSON.stringify(g));
