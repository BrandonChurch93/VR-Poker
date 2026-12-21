// One Node pass per mix containing actual Sal draws. No renderer, GL, scene
// registry or file names from the recording. All loader stubs die on exit.
import { readFileSync } from "node:fs";
import { deserialize } from "node:v8";
import { fromSrc } from "./src.mjs";

const { config, states, sound } = deserialize(readFileSync(0));

async function join() {
  const { repoPath, parseGlb, lineOnDisk } = await fromSrc("scenes", "sal", "built", "testing.ts");
  const { joinSal, seatSal } = await fromSrc("scenes", "sal", "built", "man.ts");
  const { cigarTipOf, cigarTipNow } = await fromSrc("scenes", "sal", "built", "measure.ts");
  const { headOf } = await fromSrc("faces", "head.ts");
  // Deliberately bypass builtPaths: local experiments and override directories
  // are not the shipped figure. Takes are tierless; use preview/film.
  const set = "film";
  const asset = part => parseGlb(repoPath("public", "assets", "men", `sal-${part}.${set}.glb`));
  const [body, head] = await Promise.all([asset("body"), asset("head")]);
  const index = JSON.parse(readFileSync(repoPath("public", "faces", "index.json"), "utf8"));
  const held = new Map(Object.entries(index.rows).filter(([, row]) => row.man === "Sal")
    .map(([id]) => [id, lineOnDisk(id)]));
  const lines = { get: id => held.get(id) ?? null };
  const man = joinSal({ config, body: body.scene, animations: body.animations,
    head: headOf("Sal", set, head.scene), lines, stepped: false });
  seatSal(man, config);
  const tip = cigarTipOf(man.head);
  if (!tip) throw Error("No cigar");
  return world => {
    man.drawAt(world, world.tick);
    return cigarTipNow(man.head, tip);
  };
}

const pose = await join();
const points = [];
for (const [world, count] of states) {
  world.sound = { events: sound.slice(0, count) };
  try {
    const p = pose(world);
    if (p.every(Number.isFinite)) points.push([world.tick, p]);
  } catch { /* A missing pose keeps its logged seat. */ }
}
process.stdout.write(JSON.stringify(points));
