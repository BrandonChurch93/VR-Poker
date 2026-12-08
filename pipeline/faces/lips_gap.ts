// B1981 (2): Lips'-gap measurement tool (no draw needed).
// For each row with a voice file, lays the row's face file (`public/faces/<row>.json`) onto that
// man's built head's own morph shapes (`public/assets/men/<man>-head.film.glb`) and measures the
// vertical gap in mm frame by frame between two named middle-column lip vertices:
//   - upper lip at the middle: lowest-y front skin vertex on the upper lip seam (|x| <= 3 mm)
//   - lower lip at the middle: highest-y front skin vertex on the lower lip seam (|x| <= 3 mm)
// Run directly: `npx tsx pipeline/faces/lips_gap.ts [--json <out.json>]`
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { readPerformance, valuesAt } from "../../src/faces/performance";
import { loadHeadPictureReader } from "../../tests/faces.sheet-reader";

const execFileAsync = promisify(execFile);

export type Speaker = "Sal" | "Vince" | "Donnie";

export interface LipPoint {
  vertex: number;
  restMm: [number, number, number];
}

export interface HeadLipModel {
  man: Speaker;
  glbPath: string;
  upper: LipPoint;
  lower: LipPoint;
  restGapMm: number;
  /** Per-shape delta-y (in meters) at [upper, lower]. */
  dyByShape: Map<string, [number, number]>;
  gapMmAt: (weights: Record<string, number>) => number;
}

const meanY = (b: Float32Array): number => {
  let s = 0;
  for (let i = 1; i < b.length; i += 3) s += b[i]!;
  return s / (b.length / 3);
};

export function loadHeadLipModel(man: Speaker, tier: "film" | "rough" = "film"): HeadLipModel {
  const glbPath = resolve(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
  const rd = loadHeadPictureReader(glbPath);
  return buildHeadLipModel(man, glbPath, rd);
}

export function buildHeadLipModel(
  man: Speaker,
  glbPath: string,
  rd: ReturnType<typeof loadHeadPictureReader>,
): HeadLipModel {
  const head = rd.head;
  const ecy = (meanY(rd.eyeL.base) + meanY(rd.eyeR.base)) / 2;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const z = head.base[i + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  // B3234 (2): ground upper and lower lip sets on the rest mesh's own topology (not jawOpen),
  // so an upper-lip trial that moves downward in jawOpen is never sorted into the lower lip set.
  // In the front middle strip (|x| < 12 mm, narrow enough that mouth corners do not bridge the slit),
  // weld coincident UV-seam vertices (0.05 mm) and BFS from the upper border (philtrum/nose) and
  // lower border (chin): upper-lip and lower-lip vertices form two disjoint connected components.
  const nV = head.base.length / 3;
  const inStrip = new Uint8Array(nV);
  let stripMinY = Infinity;
  let stripMaxY = -Infinity;
  for (let v = 0; v < nV; v++) {
    const rx = head.base[v * 3]!;
    const ry = head.base[v * 3 + 1]!;
    const rz = head.base[v * 3 + 2]!;
    if (head.part && head.part[v] !== 0) continue;
    // Stay on the front outer lip skin (rz > zMid + 0.08), in front of any inner mouth bag that
    // connects upper and lower lips at the back of the cavity (e.g. Donnie's heads-branch 38f35269).
    if (Math.abs(rx) < 0.012 && ry < ecy - 0.03 && ry > ecy - 0.175 && rz > zMid + 0.08) {
      inStrip[v] = 1;
      if (ry < stripMinY) stripMinY = ry;
      if (ry > stripMaxY) stripMaxY = ry;
    }
  }
  const keyToRep = new Map<string, number>();
  const repOf = new Int32Array(nV);
  for (let v = 0; v < nV; v++) {
    if (!inStrip[v]) {
      repOf[v] = v;
      continue;
    }
    const k = `${Math.round(head.base[v * 3]! * 20000)},${Math.round(head.base[v * 3 + 1]! * 20000)},${Math.round(head.base[v * 3 + 2]! * 20000)}`;
    let r = keyToRep.get(k);
    if (r === undefined) {
      r = v;
      keyToRep.set(k, r);
    }
    repOf[v] = r;
  }
  const adj = new Map<number, number[]>();
  const addEdge = (u: number, w: number) => {
    const ru = repOf[u]!;
    const rw = repOf[w]!;
    if (ru === rw) return;
    let au = adj.get(ru);
    if (!au) {
      au = [];
      adj.set(ru, au);
    }
    au.push(rw);
    let aw = adj.get(rw);
    if (!aw) {
      aw = [];
      adj.set(rw, aw);
    }
    aw.push(ru);
  };
  for (let t = 0; t < head.indices.length; t += 3) {
    const a = head.indices[t]!;
    const b = head.indices[t + 1]!;
    const c = head.indices[t + 2]!;
    if (inStrip[a] && inStrip[b]) addEdge(a, b);
    if (inStrip[b] && inStrip[c]) addEdge(b, c);
    if (inStrip[c] && inStrip[a]) addEdge(c, a);
  }
  const bfs = (seeds: number[]): Uint8Array => {
    const vis = new Uint8Array(nV);
    const q: number[] = [];
    for (const s of seeds) {
      const rs = repOf[s]!;
      if (!vis[rs]) {
        vis[rs] = 1;
        q.push(rs);
      }
    }
    for (let h = 0; h < q.length; h++) {
      const nbs = adj.get(q[h]!);
      if (!nbs) continue;
      for (const nb of nbs) {
        if (!vis[nb]) {
          vis[nb] = 1;
          q.push(nb);
        }
      }
    }
    return vis;
  };
  const topSeeds: number[] = [];
  const botSeeds: number[] = [];
  for (let v = 0; v < nV; v++) {
    if (!inStrip[v]) continue;
    const ry = head.base[v * 3 + 1]!;
    if (ry > stripMaxY - 0.015) topSeeds.push(v);
    if (ry < stripMinY + 0.015) botSeeds.push(v);
  }
  const visTop = bfs(topSeeds);
  const visBot = bfs(botSeeds);
  const upSkin: number[] = [];
  const loSkin: number[] = [];
  for (let v = 0; v < nV; v++) {
    const i = v * 3;
    const rx = head.base[i]!;
    const ry = head.base[i + 1]!;
    const rz = head.base[i + 2]!;
    if (Math.abs(rx) >= 0.008 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    if (head.part && head.part[v] !== 0) continue;
    const rv = repOf[v]!;
    if (visTop[rv] && !visBot[rv]) upSkin.push(i);
    else if (visBot[rv] && !visTop[rv]) loSkin.push(i);
  }
  const uSeam = upSkin.filter((i) => head.base[i + 1]! < ecy - 0.06);
  let lMaxZ = -Infinity;
  for (const i of loSkin) if (head.base[i + 2]! > lMaxZ) lMaxZ = head.base[i + 2]!;
  const lFront = loSkin.filter((i) => head.base[i + 2]! > lMaxZ - 0.006);
  const lRestY = Math.max(...lFront.map((i) => head.base[i + 1]!));
  const uFront = uSeam.filter((i) => head.base[i + 2]! > lMaxZ - 0.006 && head.base[i + 1]! >= lRestY - 0.002);

  const uMid = uFront.filter((i) => Math.abs(head.base[i]!) <= 0.003);
  const lMid = lFront.filter((i) => Math.abs(head.base[i]!) <= 0.003);
  const uOff = (uMid.length > 0 ? uMid : uFront).sort(
    (a, b) => head.base[a + 1]! - head.base[b + 1]! || Math.abs(head.base[a]!) - Math.abs(head.base[b]!),
  )[0]!;
  const lOff = (lMid.length > 0 ? lMid : lFront).sort(
    (a, b) => head.base[b + 1]! - head.base[a + 1]! || Math.abs(head.base[a]!) - Math.abs(head.base[b]!),
  )[0]!;

  const uBaseY = head.base[uOff + 1]!;
  const lBaseY = head.base[lOff + 1]!;
  const dyByShape = new Map<string, [number, number]>();
  for (const [name, target] of head.targets.entries()) {
    const du = target[uOff + 1]!;
    const dl = target[lOff + 1]!;
    if (du !== 0 || dl !== 0) dyByShape.set(name, [du, dl]);
  }

  const gapMmAt = (weights: Record<string, number>): number => {
    let uy = uBaseY;
    let ly = lBaseY;
    for (const [k, w] of Object.entries(weights)) {
      if (!w) continue;
      const d = dyByShape.get(k);
      if (d) {
        uy += w * d[0];
        ly += w * d[1];
      }
    }
    return Math.max(0, (uy - ly) * 1000);
  };

  return {
    man,
    glbPath,
    upper: {
      vertex: uOff / 3,
      restMm: [head.base[uOff]! * 1000, uBaseY * 1000, head.base[uOff + 2]! * 1000],
    },
    lower: {
      vertex: lOff / 3,
      restMm: [head.base[lOff]! * 1000, lBaseY * 1000, head.base[lOff + 2]! * 1000],
    },
    restGapMm: Math.max(0, (uBaseY - lBaseY) * 1000),
    dyByShape,
    gapMmAt,
  };
}

export function pearson(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 2) return 0;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i]!;
    mb += b[i]!;
  }
  ma /= n;
  mb /= n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const xa = a[i]! - ma;
    const xb = b[i]! - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  const den = Math.sqrt(da * db);
  return den > 0 ? num / den : 0;
}

export async function decodeRmsPerFrame(oggPath: string, frames: number, fps: number): Promise<number[]> {
  const { stdout } = await execFileAsync(
    "ffmpeg",
    ["-v", "error", "-i", oggPath, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
    { encoding: "buffer", maxBuffer: 16 * 1024 * 1024 },
  );
  const samples = new Int16Array(stdout.buffer, stdout.byteOffset, stdout.byteLength / 2);
  const out: number[] = [];
  for (let f = 0; f < frames; f++) {
    const s0 = Math.floor((f / fps) * 16000);
    const s1 = Math.min(samples.length, Math.floor(((f + 1) / fps) * 16000));
    if (s1 <= s0) {
      out.push(0);
      continue;
    }
    let sum = 0;
    for (let i = s0; i < s1; i++) {
      const v = samples[i]!;
      sum += v * v;
    }
    out.push(Math.sqrt(sum / (s1 - s0)) / 32768);
  }
  return out;
}

export interface RowGapResult {
  id: string;
  speaker: Speaker;
  fps: number;
  frames: number;
  hasWords: boolean;
  soundLead: string;
  spokenStartFrame: number;
  spokenEndFrame: number;
  corrSpoken: number;
  corrWhole: number;
  maxGapMm: number;
  maxRms: number;
  spokenMaxGapMm: number;
  spokenMaxRms: number;
  leadMaxGapMm: number | null;
  leadMaxRms: number | null;
  gapsMm: number[];
  rms: number[];
}

interface VoiceMeta {
  sound?: { start?: number; end?: number };
  wordTimes?: Array<{ w: string; start: number; end: number }>;
}

export async function measureRowLipsGap(
  id: string,
  speaker: Speaker,
  soundLead: string,
  model: HeadLipModel,
): Promise<RowGapResult> {
  const perfRaw = JSON.parse(readFileSync(resolve(`public/faces/${id}.json`), "utf8"));
  const perf = readPerformance(perfRaw, () => {});
  if (!perf) throw new Error(`missing or invalid face performance: ${id}`);
  const oggPath = resolve(`public/audio/opus/voice/${id}.ogg`);
  const metaPath = resolve(`public/audio/opus/voice/${id}.json`);
  const meta: VoiceMeta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : {};

  const gapsMm: number[] = new Array(perf.frames);
  for (let f = 0; f < perf.frames; f++) {
    gapsMm[f] = model.gapMmAt(valuesAt(perf, f));
  }
  const rms = await decodeRmsPerFrame(oggPath, perf.frames, perf.hz);

  const words = meta.wordTimes ?? [];
  const hasWords = words.length > 0;
  let spokenStartFrame = 0;
  let spokenEndFrame = perf.frames - 1;
  if (hasWords) {
    spokenStartFrame = Math.max(0, Math.floor(words[0]!.start * perf.hz));
    spokenEndFrame = Math.min(perf.frames - 1, Math.ceil(words[words.length - 1]!.end * perf.hz));
  } else if (meta.sound && typeof meta.sound.start === "number" && typeof meta.sound.end === "number") {
    spokenStartFrame = Math.max(0, Math.floor(meta.sound.start * perf.hz));
    spokenEndFrame = Math.min(perf.frames - 1, Math.ceil(meta.sound.end * perf.hz));
  }

  const spGaps = gapsMm.slice(spokenStartFrame, spokenEndFrame + 1);
  const spRms = rms.slice(spokenStartFrame, spokenEndFrame + 1);
  const corrSpoken = pearson(spGaps, spRms);
  const corrWhole = pearson(gapsMm, rms);

  const maxGapMm = Math.max(...gapsMm);
  const maxRms = Math.max(...rms);
  const spokenMaxGapMm = spGaps.length > 0 ? Math.max(...spGaps) : 0;
  const spokenMaxRms = spRms.length > 0 ? Math.max(...spRms) : 0;

  let leadMaxGapMm: number | null = null;
  let leadMaxRms: number | null = null;
  if (soundLead) {
    const leadEnd = hasWords ? Math.max(1, spokenStartFrame) : perf.frames;
    const lg = gapsMm.slice(0, leadEnd);
    const lr = rms.slice(0, leadEnd);
    leadMaxGapMm = lg.length > 0 ? Math.max(...lg) : 0;
    leadMaxRms = lr.length > 0 ? Math.max(...lr) : 0;
  }

  return {
    id,
    speaker,
    fps: perf.hz,
    frames: perf.frames,
    hasWords,
    soundLead,
    spokenStartFrame,
    spokenEndFrame,
    corrSpoken,
    corrWhole,
    maxGapMm,
    maxRms,
    spokenMaxGapMm,
    spokenMaxRms,
    leadMaxGapMm,
    leadMaxRms,
    gapsMm,
    rms,
  };
}

const median = (xs: number[]): number => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

async function runCli(): Promise<void> {
  const outIdx = process.argv.indexOf("--json");
  const outPath = outIdx >= 0 ? process.argv[outIdx + 1] : undefined;

  const lines = JSON.parse(readFileSync(resolve("script/lines.json"), "utf8")) as Array<{
    id: string;
    speaker: Speaker;
    sound_lead?: string;
  }>;

  const models: Record<Speaker, HeadLipModel> = {
    Sal: loadHeadLipModel("Sal", "film"),
    Vince: loadHeadLipModel("Vince", "film"),
    Donnie: loadHeadLipModel("Donnie", "film"),
  };

  console.log("=== Named lip points (middle column, film heads) ===");
  for (const man of ["Sal", "Vince", "Donnie"] as Speaker[]) {
    const m = models[man];
    console.log(
      `${man} (${m.glbPath.split("/").slice(-1)[0]}): upper=v${m.upper.vertex} (${m.upper.restMm.map((v) => v.toFixed(2)).join(", ")} mm), lower=v${m.lower.vertex} (${m.lower.restMm.map((v) => v.toFixed(2)).join(", ")} mm), restGap=${m.restGapMm.toFixed(2)} mm`,
    );
  }

  const rows = lines.filter((r) => existsSync(resolve(`public/audio/opus/voice/${r.id}.ogg`)));
  const results: RowGapResult[] = new Array(rows.length);
  const CONCURRENCY = 8;
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < rows.length) {
        const idx = next++;
        const r = rows[idx]!;
        results[idx] = await measureRowLipsGap(r.id, r.speaker, r.sound_lead ?? "", models[r.speaker]);
      }
    }),
  );

  console.log(`\n=== Lips' gap vs loudness over spoken span (${results.length} rows) ===`);
  for (const man of ["Sal", "Vince", "Donnie"] as Speaker[]) {
    const mine = results.filter((r) => r.speaker === man);
    const corrs = mine.map((r) => r.corrSpoken);
    const minRow = mine.reduce((best, r) => (r.corrSpoken < best.corrSpoken ? r : best), mine[0]!);
    const med = median(corrs);
    const under = mine.filter((r) => r.corrSpoken < 0.3).sort((a, b) => a.corrSpoken - b.corrSpoken);
    console.log(
      `${man} (${mine.length} rows): least=${minRow.corrSpoken.toFixed(3)} (${minRow.id}), median=${med.toFixed(3)}, under 0.30: ${under.length}`,
    );
    if (under.length > 0) {
      console.log(
        "  under 0.30: " +
          under.map((r) => `${r.id}=${r.corrSpoken.toFixed(3)}${r.hasWords ? "" : "[wordless]"}${r.soundLead ? `[lead:${r.soundLead}]` : ""}`).join(", "),
      );
    }
  }

  console.log("\n=== Rows with a sound_lead (lead max gap & RMS vs spoken max gap & RMS) ===");
  for (const man of ["Sal", "Vince", "Donnie"] as Speaker[]) {
    const leads = results.filter((r) => r.speaker === man && r.soundLead);
    console.log(`--- ${man} (${leads.length} lead rows) ---`);
    for (const r of leads) {
      const rmsRatio = r.spokenMaxRms > 0 ? (r.leadMaxRms ?? 0) / r.spokenMaxRms : 0;
      const gapRatio = r.spokenMaxGapMm > 0 ? (r.leadMaxGapMm ?? 0) / r.spokenMaxGapMm : 0;
      const flag = rmsRatio < 0.5 && (r.leadMaxGapMm ?? 0) > r.spokenMaxGapMm ? " <-- LEAD>SPOKEN AT <50% RMS" : "";
      console.log(
        `  ${r.id.padEnd(7)} lead=${JSON.stringify(r.soundLead).padEnd(22)} | leadGap=${(r.leadMaxGapMm ?? 0).toFixed(2).padStart(5)}mm leadRms=${(r.leadMaxRms ?? 0).toFixed(3)} | spokenGap=${r.spokenMaxGapMm.toFixed(2).padStart(5)}mm spokenRms=${r.spokenMaxRms.toFixed(3)} | rmsR=${rmsRatio.toFixed(2)} gapR=${gapRatio.toFixed(2)} corrSp=${r.corrSpoken.toFixed(3)}${flag}`,
      );
    }
  }

  if (outPath) {
    const slim = results.map(({ gapsMm: _g, rms: _r, ...rest }) => rest);
    writeFileSync(outPath, JSON.stringify({ models: Object.fromEntries(Object.entries(models).map(([k, m]) => [k, { glbPath: m.glbPath, upper: m.upper, lower: m.lower, restGapMm: m.restGapMm }])), rows: slim }, null, 2));
  }
}

if (process.argv[1] && process.argv[1].endsWith("lips_gap.ts")) {
  runCli().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
