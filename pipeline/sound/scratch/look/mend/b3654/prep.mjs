// B3654 B: the made-up takes and the list for the print of the sum (no file of the tree is written).
// rocket.launch is not on the game's list: the list here is the tree's with one more item, the padded cut encoded
// with the ship's own encoder line (libopus, ogg, 128 kbps, 2 channels, 48000 Hz).
import fs from "node:fs";
const B = "/tmp/look/mend/b3654";
const m = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
m.items["rocket.launch"] = { kind: "sound", pieces: [{ file: "sfx/rocket.launch", seconds: 3, loop: null, peakDb: Number(process.argv[2]), index: 0, id: "rocket.launch", take: 1, source: "pipeline/sound/scratch/look/mend/b3628/rocket.launch.take1.third.cut.padded.wav" }] };
fs.writeFileSync(`${B}/base/public/audio/manifest.json`, JSON.stringify(m));
const c = JSON.parse(fs.readFileSync("config/showcase.json", "utf8"));
const head = { p: [0, c.seat.eyeHeightM, c.seat.tableDiameterM / 2 + 0.3], q: [0, 0, 0, 1] };
const at = [0.2, 0.76, 0.14];
const row = (id) => ({ tick: 350, action: "play", at, source: "bottle_rocket", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, id, kind: "sound" });
const take = (name, ids) => {
  const sound = ids.map(row);
  const t = { format: "vr-poker-world-take", version: 1, preset: name, seed: 1987, startTick: 0, ticks: 600, linesTimed: "no line in it (made up for the print of B3654 B)", slices: { hands: [[0, { head }]], things: [[0, { list: [] }]] }, sound, soundCount: [[0, 0], [351, sound.length]] };
  fs.writeFileSync(`${B}/takes/${name}.take.json`, JSON.stringify(t));
};
take("rocket.sum", ["rocket.launch", "rocket.skitter"]);
take("rocket.launch.alone", ["rocket.launch"]);
take("rocket.skitter.alone", ["rocket.skitter"]);
console.log("head", JSON.stringify(head), "the rocket", JSON.stringify(at), "distance m", Math.hypot(...at.map((v, i) => v - head.p[i])).toFixed(3));
