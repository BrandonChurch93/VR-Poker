// THE OTHER FIFTEEN ROWS OF F1 WITH NO RECORDING, COUNTED BY ID (the lead's B9118 and B9131, Dec 16, 2026).
// Nine are live directions of src/faces/witness.ts (no file is played); six are the men's own business.
// Reads only; prints measures on night.first seeds 2 and 1987 and bars one thing: no sound row, line or face
// row carries any of the 22 ids. Nothing is called MET. Run from the repo root:
//   node_modules/.bin/tsx kit/notes/third_reader/rest15.ts [out folder]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.env.REPO ?? ".");
const OUT = resolve(process.argv[2] ?? join(ROOT, "out/third_reader/rest15"));
const WITNESS = ["F1.07", "F1.09", "F1.36", "F1.37", "F1.38", "F1.39", "F1.40", "F1.43", "F1.46"];
const BODY: { id: string; man: string; action?: string; tell?: string }[] = [
  { id: "F1.13", man: "Sal", action: "puff his cigar", tell: "sal_puffs_faster" },
  { id: "F1.14", man: "Sal", action: "sip" },
  { id: "F1.15", man: "Sal", action: "shuffle" },
  { id: "F1.28", man: "Vince", tell: "vince_toothpick_stops" },
  { id: "F1.30", man: "Vince", action: "sip" },
  { id: "F1.44", man: "Donnie", action: "drum the rail" },
];
const ALL22 = new Set([...WITNESS, ...BODY.map((b) => b.id), "F1.10", "F1.11", "F1.12", "F1.17", "F1.21", "F1.41", "F1.42"]);
const MEN = ["Sal", "Vince", "Donnie"] as const;

const main = async () => {
  const at = (p: string) => import(join(ROOT, p));
  const { config } = await at("src/core/config.ts");
  const { witnessAt } = await at("src/faces/witness.ts");
  const { faceAt } = await at("src/faces/face.ts");
  const { isEyeLook, isMouthShape } = await at("src/faces/names.ts");
  const { readPerformance } = await at("src/faces/performance.ts");
  const { faceRowWorld } = await at("src/scenes/men/facerow.ts");
  const { startNight } = await at("src/capture/worldtake.ts");
  const { readTheList } = await at("src/sound/testing/listread.ts");
  mkdirSync(OUT, { recursive: true });
  await readTheList();
  const files = new Map<string, any>();
  const fileOf = (id: string | null | undefined) => {
    if (!id) return null;
    if (!files.has(id)) { const p = join(ROOT, `public/faces/${id}.json`); files.set(id, existsSync(p) ? readPerformance(JSON.parse(readFileSync(p, "utf8")), () => {}) : null); }
    return files.get(id) ?? null;
  };
  const face = (world: any, man: string, tick: number) => {
    const w = faceRowWorld(world, man);
    return faceAt({ man, world: w, tick, config, performance: fileOf(w.men[man].lineId), lastPerformance: fileOf(w.men[man].lastLineId), stepped: false });
  };
  const heard: string[] = [];
  const runs: Record<string, any> = {};
  for (const seed of [2, 1987]) {
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const wit: Record<string, { begun: number[]; ticks: number; shown: number; differs: number; mouth: number; peak: number; shape: string }> = {};
    const begun: Record<string, number> = {};
    const underTell: Record<string, number> = {};
    const tell: Record<string, number> = {};
    const marks: Record<string, number> = {};
    let seen = 0, vinceWitness = 0;
    for (let i = 0; i < 400000 && !world.game.over; i++) {
      n.engine.step(1);
      const tick = world.tick;
      for (; seen < world.sound.events.length; seen++) {
        const e = world.sound.events[seen];
        for (const id of ALL22) if (e.id === id || String(e.id ?? "").startsWith(`${id}.`) || String(e.key ?? "").includes(id)) heard.push(`seed ${seed} sound ${id} at ${e.tick}`);
        if (e.action === "play" && ["table.fingertap", "cigar.draw", "glass.down_felt"].includes(e.id)) marks[e.id] = (marks[e.id] ?? 0) + 1;
      }
      for (const l of [...world.talk.started, ...world.talk.speaking]) if (ALL22.has(l.lineId)) heard.push(`seed ${seed} talk ${l.lineId}`);
      for (const man of MEN) {
        const s = world.men[man];
        for (const id of [s.lineId, s.faceLineId, s.lastLineId]) if (id && ALL22.has(id)) heard.push(`seed ${seed} ${man} row ${id}`);
        if (s.actionSince === tick && s.action !== "idle") {
          begun[`${man} ${s.action}`] = (begun[`${man} ${s.action}`] ?? 0) + 1;
          for (const t of s.tells) underTell[`${man} ${s.action} under ${t}`] = (underTell[`${man} ${s.action} under ${t}`] ?? 0) + 1;
        }
        for (const t of s.tells) tell[t] = (tell[t] ?? 0) + 1;
        const w = s.witness;
        if (!w) continue;
        if (man === "Vince") vinceWitness++;
        const st = (wit[w.id] ??= { begun: [], ticks: 0, shown: 0, differs: 0, mouth: 0, peak: 0, shape: "" });
        if (!st.begun.includes(w.since)) st.begun.push(w.since);
        st.ticks++;
        const live = witnessAt(world, man, tick, config);
        if (live && Object.values(live.values as Record<string, number>).some((v) => Math.abs(v) > 1e-9)) st.shown++;
        const withIt = face(world, man, tick);
        const { witness: _gone, ...bare } = s;
        const muted = face({ ...world, men: { ...world.men, [man]: bare } }, man, tick);
        let top = 0, name = "", mouth = 0;
        for (const k of new Set([...Object.keys(withIt.shapes), ...Object.keys(muted.shapes)])) {
          const d = Math.abs((withIt.shapes[k] ?? 0) - (muted.shapes[k] ?? 0));
          if (d <= 1e-9) continue;
          if (isMouthShape(k, man, config)) mouth++;
          else if (!isEyeLook(k) && d > top) (top = d), (name = k);
        }
        if (top > 0) st.differs++;
        if (mouth) st.mouth++;
        if (top > st.peak) (st.peak = top), (st.shape = name);
      }
    }
    runs[`night.first seed ${seed}`] = { ticks: world.tick, witness: Object.fromEntries(WITNESS.map((id) => [id, wit[id] ? { begun: wit[id]!.begun.length, first: wit[id]!.begun.slice(0, 4), ticks: wit[id]!.ticks, shown: wit[id]!.shown, differs: wit[id]!.differs, mouth: wit[id]!.mouth, peak: +wit[id]!.peak.toFixed(4), shape: wit[id]!.shape } : { begun: 0 }])), vinceWitness, body: Object.fromEntries(BODY.map((b) => [b.id, { begun: b.action ? (begun[`${b.man} ${b.action}`] ?? 0) : null, begunUnderTell: b.action && b.tell ? (underTell[`${b.man} ${b.action} under ${b.tell}`] ?? 0) : null, tellTicks: b.tell ? (tell[b.tell] ?? 0) : null }])), marks };
  }
  writeFileSync(join(OUT, "rest15.json"), JSON.stringify({ heard, runs }, null, 1) + "\n");
  for (const [k, r] of Object.entries(runs)) {
    console.log(`[rest15] ${k}: ${r.ticks} ticks; Vince witness ticks ${r.vinceWitness}; mark sounds ${JSON.stringify(r.marks)}`);
    for (const id of WITNESS) console.log(`[rest15]   ${id} witness ${JSON.stringify(r.witness[id])}`);
    for (const b of BODY) console.log(`[rest15]   ${b.id} body ${b.man} ${b.action ?? ""} ${b.tell ?? ""} ${JSON.stringify(r.body[b.id])}`);
  }
  console.log(`[rest15] rows, lines or sounds carrying one of the 22 ids: ${heard.length}`);
  for (const h of heard.slice(0, 10)) console.log(`[rest15] FAILS: ${h}`);
  process.exit(heard.length ? 1 : 0);
};
main();
