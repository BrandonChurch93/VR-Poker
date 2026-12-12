// B7106 (1): THE COUNT OVER PLAYED NIGHTS AT DONNIE'S 11 ROWS (Donnie's head's second builder, Dec 12, 2026).
//
// What it runs (ONE start, no head file made, nothing drawn, no browser, no server):
//   cd <the join's tree>; node_modules/.bin/tsx <this file> <the join's tree> <report file> [seeds] [wall seconds]
// It plays whole nights the way the join's own tools do (src/capture/worldtake.ts, startNight: preset
// night.first, the made-up player, the list read by readTheList), one tick at a time, and at every tick at
// which the line Donnie's slice names is one of his 11 rows (item 231: the 9 rows with a laugh-sound record,
// and C4.05 and C6.04) it reads:
//   - the night's state the adds come from: his tells, his temper, his action, and his body's brow and puff
//     (faceBodyOf, as src/scenes/donnie/built/man.ts line 323 takes them);
//   - the join's own face at that tick (faceAt, handed what man.ts lines 326 to 342 hand it), and beside it
//     the same face with the adds taken off (no tells, temper 0, body brow 0 and puff 0): "the laugh's own".
// It writes nothing into the join's tree. It reads the join's files only.
// BOUND: the seeds given (default 1..10), each night at most 400,000 ticks, and a wall of seconds (default
// 240): at the wall it stops where it is and says which seeds were whole.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const tree = process.argv[2];
const reportFile = process.argv[3];
const seeds = (process.argv[4] ?? "1,2,3,4,5,6,7,8,9,10").split(",").map(Number);
const wallSeconds = Number(process.argv[5] ?? 240);
if (!tree || !reportFile) throw new Error("usage: tsx laugh_adds_over_nights.tool.ts <tree> <report> [seeds] [wall seconds]");

const ROWS = ["B6.r01", "C10.r01", "D1.r02", "F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "F1.45", "C4.05", "C6.04"];
const SHAPES = ["cheekSquintLeft", "cheekSquintRight", "mouthPressLeft", "mouthPressRight", "browInnerUp", "mouthFrownLeft", "mouthFrownRight", "browDownLeft", "browDownRight"];
const FIVE: Record<string, string[]> = {
  cheekSquint: ["cheekSquintLeft", "cheekSquintRight"],
  mouthPress: ["mouthPressLeft", "mouthPressRight"],
  browInnerUp: ["browInnerUp"],
  mouthFrown: ["mouthFrownLeft", "mouthFrownRight"],
  browDown: ["browDownLeft", "browDownRight"],
};
const EPS = 0.005;

const main = async (): Promise<void> => {
  const t0 = Date.now();
  const src = (p: string) => join(tree, "src", p);
  const { startNight } = await import(src("capture/worldtake.ts"));
  const { readTheList } = await import(src("sound/testing/listread.ts"));
  const { config } = await import(src("core/config.ts"));
  const { faceAt } = await import(src("faces/face.ts"));
  const { readPerformance } = await import(src("faces/performance.ts"));
  const { readLaughSound, isBreathSidecar, BREATH_EXHALE_ROW_IDS } = await import(src("faces/laugh-sound.ts"));
  const { faceBodyOf, plainSeatedHead, frameOf } = await import(src("scenes/sal/puppet/pose.ts"));
  const { DONNIE } = await import(src("scenes/donnie/character.ts"));

  // His performances, as src/faces/store.ts lines 243 to 292 read them (the first set, opus), from disk.
  const index = JSON.parse(readFileSync(join(tree, "public/faces/index.json"), "utf8"));
  const manifest = JSON.parse(readFileSync(join(tree, "public/audio/manifest.json"), "utf8"));
  const setDir = manifest.sets.first.dir as string;
  const lines = new Map<string, any>();
  let withSound = 0;
  const quiet = (): void => {};
  for (const id of Object.keys(index.rows)) {
    if (index.rows[id].man !== "Donnie") continue;
    const f = join(tree, "public/faces", `${id}.json`);
    if (!existsSync(f)) continue;
    const perf = readPerformance(JSON.parse(readFileSync(f, "utf8")), quiet);
    if (!perf) continue;
    if (perf.words.length === 0 || id.startsWith("F1.") || id.includes(".r") || id === "C6.21") {
      const file = manifest.items[id]?.pieces?.[0]?.file;
      const side = file ? join(tree, "public/audio", setDir, `${file}.json`) : null;
      if (side && existsSync(side)) {
        const raw = JSON.parse(readFileSync(side, "utf8"));
        if (!BREATH_EXHALE_ROW_IDS.has(id) && !isBreathSidecar(raw)) {
          const ls = readLaughSound(raw);
          if (ls) {
            perf.sound = ls;
            withSound++;
          }
        }
      }
    }
    lines.set(id, perf);
  }
  const rowsWithSound = ROWS.filter((id) => !!lines.get(id)?.sound);
  const wordless = (id: string | null) => (id ? (manifest.items[id]?.timing?.wordlessStart ?? null) : null);

  const read = await readTheList();
  const seat = { eyes: plainSeatedHead("Donnie", config), forward: frameOf("Donnie", config).f, up: [0, 1, 0] };

  type Occ = { seed: number; row: string; since: number; ticks: number; underAdd: number; grin: number; quiet: number; temper: number; brow: number; puff: number; laughAction: number; actions: Record<string, number> };
  const occs: Occ[] = [];
  const most: Record<string, { withAdds: number; laughsOwn: number; seed: number; tick: number; row: string } | null> = {};
  const mostOver: Record<string, { over: number; withAdds: number; laughsOwn: number; seed: number; tick: number; row: string; tells: string[]; temper: number; action: string; brow: number; puff: number } | null> = {};
  for (const k of Object.keys(FIVE)) {
    most[k] = null;
    mostOver[k] = null;
  }
  let worst: any = null;
  let faceErrors = 0;
  let firstFaceError = "";
  const nights: Array<{ seed: number; ticks: number; over: boolean; whole: boolean; donnieRows: number; donnieTellTicks: number; donnieTemperTicks: number; donnieLaughStarts: number }> = [];
  let stoppedAtWall = false;

  for (const seed of seeds) {
    if ((Date.now() - t0) / 1000 > wallSeconds) {
      stoppedAtWall = true;
      break;
    }
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    let cur: Occ | null = null;
    let donnieRows = 0;
    let tellTicks = 0;
    let temperTicks = 0;
    let laughStarts = 0;
    let lastLaughSince = -1;
    let ticks = 0;
    let whole = true;
    for (let i = 0; i < 400000 && !world.game.over; i++) {
      if (i % 2000 === 0 && (Date.now() - t0) / 1000 > wallSeconds) {
        stoppedAtWall = true;
        whole = false;
        break;
      }
      night.engine.step(1);
      ticks++;
      const s = world.men.Donnie;
      if (!s) continue;
      if ((s.tells ?? []).length > 0) tellTicks++;
      if ((s.temper ?? 0) > 0) temperTicks++;
      if (s.action === "laugh" && s.actionSince !== lastLaughSince) {
        lastLaughSince = s.actionSince;
        laughStarts++;
      }
      const id = s.lineId as string | null;
      if (!id || !ROWS.includes(id)) {
        cur = null;
        continue;
      }
      if (!cur || cur.row !== id || cur.since !== s.lineSince) {
        cur = { seed, row: id, since: s.lineSince, ticks: 0, underAdd: 0, grin: 0, quiet: 0, temper: 0, brow: 0, puff: 0, laughAction: 0, actions: {} };
        occs.push(cur);
        donnieRows++;
      }
      const tick = world.tick;
      const told = faceBodyOf(s, tick, world.seed, DONNIE, config, true);
      const tells: string[] = s.tells ?? [];
      const temper: number = s.temper ?? 0;
      const state = tells.length > 0 || temper > 0 || told.brow !== 0 || told.puff !== 0;
      cur.ticks++;
      if (state) cur.underAdd++;
      if (tells.includes("donnie_grins")) cur.grin++;
      if (tells.includes("donnie_goes_quiet")) cur.quiet++;
      if (temper > 0) cur.temper++;
      if (told.brow !== 0) cur.brow++;
      if (told.puff !== 0) cur.puff++;
      if (s.action === "laugh") cur.laughAction++;
      cur.actions[s.action] = (cur.actions[s.action] ?? 0) + 1;
      try {
        const laugh = s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined;
        const input = (w: any, body: any) => ({
          man: "Donnie",
          world: w,
          tick,
          config,
          performance: lines.get(w.men.Donnie.lineId) ?? null,
          lastPerformance: lines.get(w.men.Donnie.lastLineId) ?? null,
          seat,
          body,
          stepped: true,
          wordlessStart: wordless(id) ?? undefined,
        });
        const withAdds = faceAt(input(world, { puff: told.puff, smile: told.smile, brow: told.brow, laugh })).shapes;
        const bare = { ...world, men: { ...world.men, Donnie: { ...s, tells: [], temper: 0 } } };
        const own = faceAt(input(bare, { puff: 0, smile: told.smile, brow: 0, laugh })).shapes;
        let sumOver = 0;
        for (const k of Object.keys(FIVE)) {
          let a = 0;
          let o = 0;
          for (const n of FIVE[k]!) {
            const va = withAdds[n] ?? 0;
            const vo = own[n] ?? 0;
            if (va - vo > a - o || (va - vo === a - o && va > a)) {
              a = va;
              o = vo;
            }
          }
          let top = 0;
          let topOwn = 0;
          for (const n of FIVE[k]!) {
            if ((withAdds[n] ?? 0) > top) {
              top = withAdds[n] ?? 0;
              topOwn = own[n] ?? 0;
            }
          }
          const m = most[k];
          if (!m || top > m.withAdds) most[k] = { withAdds: top, laughsOwn: topOwn, seed, tick, row: id };
          const over = a - o;
          if (over > EPS) sumOver += over;
          const mo = mostOver[k];
          if (over > EPS && (!mo || over > mo.over)) mostOver[k] = { over, withAdds: a, laughsOwn: o, seed, tick, row: id, tells: [...tells], temper, action: s.action, brow: told.brow, puff: told.puff };
        }
        if (sumOver > EPS && (!worst || sumOver > worst.sumOver)) {
          const shapes: Record<string, { withAdds: number; laughsOwn: number }> = {};
          for (const n of [...SHAPES, "jawOpen", "mouthSmileLeft", "mouthSmileRight", "browOuterUpLeft", "browOuterUpRight"]) shapes[n] = { withAdds: withAdds[n] ?? 0, laughsOwn: own[n] ?? 0 };
          worst = { sumOver, seed, tick, row: id, lineSince: s.lineSince, tells: [...tells], temper, action: s.action, actionSince: s.actionSince, brow: told.brow, puff: told.puff, shapes };
        }
      } catch (e) {
        faceErrors++;
        if (!firstFaceError) firstFaceError = e instanceof Error ? `${e.message}` : String(e);
      }
    }
    nights.push({ seed, ticks, over: !!world.game.over, whole, donnieRows, donnieTellTicks: tellTicks, donnieTemperTicks: temperTicks, donnieLaughStarts: laughStarts });
    if (!whole) break;
  }

  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  const byRow: Record<string, any> = {};
  for (const id of ROWS) {
    const mine = occs.filter((o) => o.row === id);
    const actions: Record<string, number> = {};
    for (const o of mine) for (const a of Object.keys(o.actions)) actions[a] = (actions[a] ?? 0) + o.actions[a]!;
    byRow[id] = {
      said: mine.length,
      ticks: mine.reduce((n, o) => n + o.ticks, 0),
      saidUnderAnAdd: mine.filter((o) => o.underAdd > 0).length,
      ticksUnderAnAdd: mine.reduce((n, o) => n + o.underAdd, 0),
      saidWithGrin: mine.filter((o) => o.grin > 0).length,
      saidGoneQuiet: mine.filter((o) => o.quiet > 0).length,
      saidWithTemper: mine.filter((o) => o.temper > 0).length,
      saidWithBodyBrow: mine.filter((o) => o.brow > 0).length,
      saidWithBodyPuff: mine.filter((o) => o.puff > 0).length,
      saidInLaughAction: mine.filter((o) => o.laughAction > 0).length,
      actions,
    };
  }
  const round = (o: any): any => (o === null ? null : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" && !Number.isInteger(v) ? r3(v) : v])));
  const report = {
    what: "B7106 (1): the count over played nights at Donnie's 11 rows. No head file made, nothing drawn.",
    tree,
    preset: "night.first, autoplay, mode capture",
    lines: read.said ?? String(read.timed ?? ""),
    seedsAsked: seeds,
    wallSeconds,
    stoppedAtWall,
    seconds: r3((Date.now() - t0) / 1000),
    donniePerformancesRead: lines.size,
    donniePerformancesWithSound: withSound,
    rowsOfThe11WithSound: rowsWithSound,
    nights,
    rowsSaid: ROWS.filter((id) => byRow[id].said > 0).length,
    rowsUnderAnAdd: ROWS.filter((id) => byRow[id].saidUnderAnAdd > 0).length,
    occurrences: occs.length,
    occurrencesUnderAnAdd: occs.filter((o) => o.underAdd > 0).length,
    byRow,
    largestWithAdds: Object.fromEntries(Object.entries(most).map(([k, v]) => [k, round(v)])),
    largestOverTheLaughsOwn: Object.fromEntries(Object.entries(mostOver).map(([k, v]) => [k, round(v)])),
    worstCase: worst ? { ...worst, sumOver: r3(worst.sumOver), shapes: Object.fromEntries(Object.entries(worst.shapes).map(([k, v]: [string, any]) => [k, { withAdds: r3(v.withAdds), laughsOwn: r3(v.laughsOwn) }])) } : null,
    faceErrors,
    firstFaceError,
  };
  writeFileSync(reportFile, JSON.stringify(report, null, 1) + "\n");
  console.log(JSON.stringify({ seconds: report.seconds, stoppedAtWall, nights: nights.length, rowsSaid: report.rowsSaid, rowsUnderAnAdd: report.rowsUnderAnAdd, occurrences: report.occurrences, occurrencesUnderAnAdd: report.occurrencesUnderAnAdd, faceErrors, firstFaceError }));
};

main().then(
  () => process.exit(0),
  (e) => {
    console.error("STOPPED:", e instanceof Error ? e.stack : String(e));
    process.exit(2);
  },
);
