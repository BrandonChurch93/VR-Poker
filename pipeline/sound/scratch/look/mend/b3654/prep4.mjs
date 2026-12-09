// B3683, beside print (a): is the read over the line at 0.3 m straight off the left ear the cut's, or the place's?
// One shipped sound alone at the rocket's place, the head 0.3 m away with the sound straight off its left ear.
import fs from "node:fs";
const B = "/tmp/look/mend/b3654";
const at = [0.2, 0.76, 0.14];
const p = [at[0] + 0.3, at[1], at[2]];
for (const id of ["rocket.launch", "rocket.skitter", "camera.shot", "glass.tip", "beer.crate"]) {
  const sound = [{ tick: 350, action: "play", at, source: "bottle_rocket", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, id, kind: "sound" }];
  const t = { format: "vr-poker-world-take", version: 1, preset: `left03.${id}`, seed: 1987, startTick: 0, ticks: 660, linesTimed: "no line in it (made up for the print of B3683)", slices: { hands: [[0, { head: { p, q: [0, 0, 0, 1] } }]], things: [[0, { list: [] }]] }, sound, soundCount: [[0, 0], [351, 1]] };
  fs.writeFileSync(`${B}/takes/left03.${id}.take.json`, JSON.stringify(t));
}
