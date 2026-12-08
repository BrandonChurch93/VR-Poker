// `npm run sal:capdepth` (npx tsx src/scenes/sal/built/cap.tool.ts): finds how deep the made cap of Sal's
// rough shirt's top must lie for the rough head the tree binds, and writes it to rough.cap.json (B2895 (2),
// B2909 (1)). `npm run sal:cap` runs this, then puts the body's cap there, then makes rough.cloth.json again.
//
// What it does. The rough man is joined once in Node from public/assets/men (the list read as the page reads
// it). The cap's 182 points are put, in the loaded body and in a copy of the body's bytes, at every whole mm
// from 0 (where the build left them, 1.045 m) to DEEPEST_READ_MM under it. At each step: the rays that find a
// level face of the shirt's top first, through the box beside the jaw, at rest and at ticks 58 and 124
// (cap.ts; the row's own reading), and the points of the body through the jacket
// (tests/scene.sal.rough-cull.test.ts's sum, on the bytes). The depth written is the least whole mm at which
// the rays are CAP_RAYS_MOST or fewer at each of the three ticks and no point is through the jacket.
//
// It refuses, writes nothing and ends with exit code 1 when no depth up to DEEPEST_READ_MM is within the
// bar: no depth deeper than the deepest kind the readers have been shown is ever written (B2909 (1)(b)).
// A level that holds other points of the shirt (4 mm: 29 points at 1.041 m) is never a depth; it is listed.
//
// No file but rough.cap.json is written, and it is written only when its words would change.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { readTheList } from "../../../sound/testing/listread";
import { CAP_FILE, CAP_POINTS, CAP_POINTS_AT_THE_BACK, CAP_RAYS_MOST, CAP_STOOD_M, CAP_TICKS, blobOf, capOfGlb, capReader, leastDepth, putCapInGlb, sha256Of, type CapMade, type CapStep } from "./cap";
import { countJacketPokeThroughs } from "./roughcull";
import { repoPath } from "./testing";

/** The deepest kind the readers have been shown (sheet c9: as it stood, 20, 35, 40 mm). Changed by the lead's ruling alone. */
export const DEEPEST_READ_MM = 40;
const DEEPEST_SAID = "the deepest kind the readers were shown on sheet c9 (B2909 (1)(b))";

const main = async (): Promise<number> => {
  // The tree's own files, whatever the machine has under out/work.
  process.env.FACES_BODY_DIR = repoPath("public", "assets", "men");
  process.env.FACES_HEAD_DIR = repoPath("public", "assets", "men");
  const headFile = repoPath("public", "assets", "men", "sal-head.rough.glb");
  const bodyFile = repoPath("public", "assets", "men", "sal-body.rough.glb");
  const rel = (f: string): string => relative(repoPath(), f).split("\\").join("/");
  const head = readFileSync(headFile);
  const body = Buffer.from(readFileSync(bodyFile));
  const inFile = capOfGlb(body, rel(bodyFile));
  const stood = Buffer.from(body);
  putCapInGlb(stood, 0, rel(bodyFile));

  await readTheList();
  const reader = await capReader("rough");
  const steps: CapStep[] = [];
  let taken: number[] = [];
  try {
    taken = reader.cap().taken;
    if (taken.join() !== inFile.taken.join()) throw new Error(`the loaded body's other levels (${taken.join()}) are not the file's (${inFile.taken.join()})`);
    for (let mm = 0; mm <= DEEPEST_READ_MM; mm++) {
      if (taken.includes(mm)) continue;
      reader.put(mm);
      const reads = reader.read();
      const bytes = Buffer.from(stood);
      putCapInGlb(bytes, mm, rel(bodyFile));
      const rays = CAP_TICKS.map((tick) => reads.find((r) => r.tick === tick)!.level) as [number, number, number];
      steps.push({ mm, rays, throughJacket: countJacketPokeThroughs(bytes).pokeCount });
    }
  } finally {
    reader.dispose();
  }
  console.log(`sal:capdepth: head ${rel(headFile)} sha256 ${sha256Of(head).slice(0, 12)} blob ${blobOf(head).slice(0, 8)}; body's cap in the file at ${inFile.depthMm} mm`);
  console.log(`sal:capdepth: mm: rays at ticks ${CAP_TICKS.join(", ")} / points through the jacket`);
  console.log(steps.map((s) => `  ${String(s.mm).padStart(2)}: ${s.rays.join(", ")} / ${s.throughJacket}`).join("\n"));
  if (taken.length > 0) console.log(`sal:capdepth: never a depth (other points of the shirt lie level there): ${taken.filter((mm) => mm <= DEEPEST_READ_MM).join(", ")} mm`);

  const depthMm = leastDepth(steps, CAP_RAYS_MOST);
  if (depthMm === null) {
    const best = steps.reduce((p, q) => (Math.max(...q.rays) < Math.max(...p.rays) ? q : p));
    console.error(
      `sal:capdepth: REFUSED, nothing written. No depth from 0 to ${DEEPEST_READ_MM} mm has ${CAP_RAYS_MOST} rays or fewer at each tick with no point through the jacket (the fewest rays: ${Math.max(...best.rays)} at ${best.mm} mm). ${DEEPEST_READ_MM} mm is ${DEEPEST_SAID}; a deeper cap wants the lead's ruling.`,
    );
    return 1;
  }
  const made: CapMade = {
    about:
      "Made by `npm run sal:capdepth` (src/scenes/sal/built/cap.tool.ts) from the rough head and the rough body of the tree. Do not edit by hand. After any change of public/assets/men/sal-head.rough.glb run `npm run sal:cap` and commit this file, the rough body and rough.cloth.json with the head.",
    head: { file: rel(headFile), sha256: sha256Of(head), blob: blobOf(head) },
    body: { file: rel(bodyFile), sha256CapAsItStood: sha256Of(stood), points: CAP_POINTS, pointsAtTheBack: CAP_POINTS_AT_THE_BACK, stoodM: CAP_STOOD_M },
    bar: { raysMost: CAP_RAYS_MOST, ticks: [...CAP_TICKS], deepestMm: DEEPEST_READ_MM, deepestSaid: DEEPEST_SAID },
    depthMm,
    taken: taken.filter((mm) => mm <= DEEPEST_READ_MM),
    steps,
  };
  const text = JSON.stringify(made, null, 1) + "\n";
  const before = existsSync(CAP_FILE) ? readFileSync(CAP_FILE, "utf8") : null;
  if (before === text) console.log(`sal:capdepth: depth ${depthMm} mm; ${rel(CAP_FILE)} holds it already; nothing to write`);
  else {
    writeFileSync(CAP_FILE, text);
    console.log(`sal:capdepth: depth ${depthMm} mm written to ${rel(CAP_FILE)}${before === null ? "" : ` (it held ${(JSON.parse(before) as CapMade).depthMm} mm)`}`);
  }
  return 0;
};

main().then(
  (code) => process.exit(code),
  (e) => {
    console.error(`sal:capdepth: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(2);
  },
);
