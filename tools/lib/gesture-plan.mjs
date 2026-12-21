// A WorldTake stores public events, not the live reader's capabilities.
// Reconstruct eligible offers on the capture clock. A flat log cannot do
// this, nor can it authorize these recordings by spelling a private key.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { fromSrc } from "./src.mjs";
import { gesturePcm } from "./gesture-pcm.mjs";
import { RATE, lineSpanOf, voicesOf } from "./mixer.mjs";

const { allowedGestures } = await fromSrc("sound", "gesture-approval.ts");
const { liveGestures } = await fromSrc("sound", "wordless.ts");
const { recordedVetoes } = await fromSrc("sound", "wordless-reservation.ts");
const { gestureOwners, gesturesAt } = await fromSrc("faces", "gesture-cue.ts");
const { ALL_ACTS, actFileOf, giveActFile, forgetActFiles } = await fromSrc("faces", "acts.ts");
const { readPerformance } = await fromSrc("faces", "performance.ts");
const { finiteMouth } = await fromSrc("sound", "line-mouth.ts");
const { worldAt } = await fromSrc("capture", "worldtake.ts");

const reserved = name => typeof name === "string" &&
  gestureOwners.has(basename(name).replace(/\.(wav|ogg|mp3)$/, "").replace(/\.[a-f0-9]{64}$/, ""));
const keys = new Set([...gestureOwners.values()].map(man => "gesture:" + man));
export const publicSound = (row, list) => {
  if (keys.has(row.key) || reserved(row.id)) return false;
  const pieces = list?.items?.[row.id]?.pieces;
  const p = row.kind === "sound" && Array.isArray(pieces) ? pieces.find(p => p?.index === (row.take ?? 0)) : pieces?.[0];
  return !reserved(p?.file) && !reserved(p?.source);
};

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const json = path => JSON.parse(readFileSync(path, "utf8"));

// The approved digest is the WAV's, not the lossy encoder's. Even in
// --shipped mode require that reviewed source plus the shipping record.
// Never fall back to --sounds, an alternate take, or a bare id.
function verified(a, list, base, shipped, inputOf, limit) {
  const { id, man, cut } = a, alias = id + "." + cut;
  const p = list.items[id].pieces[0], fact = list.facts.get(id);
  const { pcmPath, soundSha } = gesturePcm(a, p, fact, base, limit);
  const dir = join(base, "public/faces");
  const index = json(join(dir, "index.json")).rows;
  if (index?.[id]?.man !== man || !index[id].silent || index[alias]?.man !== man ||
      index[alias].silent !== false || index[alias].seconds !== p.seconds) return;
  const act = readPerformance(json(join(dir, id + ".json")));
  const raw = json(join(dir, alias + ".json")), pulse = readPerformance(raw);
  if (!act?.silent || act.id !== id || act.man !== man || pulse?.id !== alias || pulse.man !== man ||
      pulse.silent || pulse.kind !== "sound" || pulse.timing.from !== "pulses" || pulse.words.length ||
      pulse.seconds !== p.seconds || raw.made?.sound !== soundSha.slice(0, 16)) return;
  let file = pcmPath;
  if (shipped) {
    const set = [list.sets.first, list.sets.second].find(s => s &&
      ((s.dir === "opus" && s.ext === "ogg") || (s.dir === "mp3" && s.ext === "mp3")) &&
      existsSync(join(base, "public/audio", s.dir, p.file + "." + s.ext)));
    if (!set) return;
    const record = fact.files?.[set.dir], path = "public/audio/" + set.dir + "/" + p.file + "." + set.ext;
    if (record?.file !== path || !/^(?:[0-9a-f]{16}|[0-9a-f]{64})$/.test(record.sha256)) return;
    file = resolve(base, path);
    const bytes = readFileSync(file);
    if (bytes.length !== record.bytes || !hash(bytes).startsWith(record.sha256)) return;
  }
  const input = inputOf({ id, kind: "line", take: 0, loop: false });
  if (input?.file !== file || input.road.road !== (shipped ? "shipped" : "a") ||
      input.samples.length !== Math.round(p.seconds * RATE) || !input.samples.every(Number.isFinite)) return;
  return { act, input, man, file: p.file };
}

// Private opt-in only. The shipping caller supplies none of these options.
// Missed draws are local state numbers, not sound stamps. They can only
// suppress an offer, never move public speech or extend an active voice.
export function gesturePlan({ take, cfg, events, list, base, shipped, inputOf, history, drawnHead,
  scope = "same", windows, missedDraws }) {
  if (!list || take.format !== "vr-poker-world-take") return [];
  if (scope !== "same" && scope !== "table") return [];
  if (missedDraws !== undefined && (scope !== "table" || !(missedDraws instanceof Set) ||
      [...missedDraws].some(t => !Number.isSafeInteger(t) || t < 1 || t > take.ticks))) return [];
  const allowed = allowedGestures(list);
  if (!allowed.length || !history(take, cfg)) return [];
  const ready = new Map();
  for (const a of allowed) {
    try {
      const asset = verified(a, list, base, shipped, inputOf, cfg.mix.truePeakMaxDb);
      if (asset) ready.set(a.id, asset);
    } catch { /* Missing or unreadable pair: silent for this whole take. */ }
  }
  if (!ready.size) return [];
  const reader = liveGestures(list, cfg, id => ready.has(id), undefined, windows, scope);
  if (!reader) return [];
  // The synchronous reader consults the game's act cache. Scope the
  // verified canonical files to this call; restore even on a bad slice.
  const saved = ALL_ACTS.map(a => actFileOf(a.id)).filter(Boolean);
  try {
    for (const { act } of ready.values()) giveActFile(act);
    return walk(take, cfg, events, list, ready, reader, drawnHead, scope, missedDraws);
  } catch {
    return []; // Incomplete snapshots cannot establish a grant.
  } finally {
    forgetActFiles();
    saved.forEach(giveActFile);
  }
}

function walk(take, cfg, events, list, ready, reader, drawnHead, scope, missedDraws) {
  const vetoes = recordedVetoes(take, cfg, scope);
  if (!vetoes) return [];
  const hz = take.clock.tickHz, per = RATE / hz;
  const spans = voicesOf(events, take.ticks).voices.filter(v => v.row.kind === "line")
    .map(v => lineSpanOf(v, list.items[v.row.id]?.pieces?.[0]?.seconds ?? 0, hz));
  const owners = new Set([...ready.values()].map(a => a.man));
  // worldAt normally copies the full log prefix for a random seek. This
  // walk is sequential, so advance one prefix and one speech cursor.
  const plan = [], log = [], w = {}, snapshots = { ...take, sound: [] };
  let active, count = 0, speech = 0;
  // One stable world and log per take, original prefix only. A take
  // starting mid-act has no observed onset. No live focus or wall time
  // is recorded: offline readiness means verified bytes, never a retry.
  for (let t = 0; t <= take.ticks; t++) {
    const state = worldAt(snapshots, t);
    if (take.soundCount[count + 1]?.[0] === t) count++;
    while (log.length < take.soundCount[count][1]) {
      const row = take.sound[log.length];
      // Initial beds already exist in state zero. Later rows first
      // appear in the state immediately after their stamped tick.
      if (!Number.isSafeInteger(row.tick) || row.tick < 0 ||
          (t ? row.tick !== state.tick - 1 : row.tick > state.tick)) return [];
      log.push(row);
    }
    state.sound.events = log;
    Object.assign(w, state, { mode: "live", men: { ...state.men } });
    const local = t - 1;
    if (active && (local - active.startTick) * per >= active.input.samples.length) {
      active.release();
      active = undefined;
    }
    // Sound steps after the men but before publication. Replay that edge,
    // including the raw-hit guard, without rewriting any recorded state.
    if (t) {
      w.tick--;
      reader.step(w);
      w.tick++;
    }
    for (const man of owners) {
      const needed = active?.man === man || gesturesAt(w, man, cfg).some(g =>
        ready.has(g.id) && g.since === w.tick - (g.id === "F1.42" ? 1 : 0));
      const headDrawn = needed ? drawnHead[man](state, state.tick, cfg) : undefined;
      w.men[man] = { ...state.men[man], headDrawn };
    }
    // Keep stepping through a long frame. Do not invent a draw inside
    // it or retry its attack on the next draw. An existing voice still
    // follows the capture's exact authored cuts and tracking samples.
    if (!active && missedDraws?.has(t)) continue;
    const offered = reader.read(w, true, vetoes.at(t));
    while (speech < spans.length && spans[speech].toSeconds <= local / hz) speech++;
    if (speech < spans.length && spans[speech].fromSeconds <= local / hz) {
      reader.stop(true);
      continue;
    }
    if (offered && !missedDraws?.has(t)) {
      const grant = reader.claim(w, offered), asset = ready.get(offered.id);
      if (!grant || grant.fixed || !asset || !reader.matchesFile(grant.row, asset.file)) return [];
      const row = { ...grant.row, tick: local }, points = [];
      const v = { row, startTick: local, endTick: null, fadeOutTicks: 0,
        changes: [{ tick: local, at: row.at, gain: row.gain }], input: asset.input, man: asset.man,
        track: { at: tick => points[Math.min(tick - local, points.length - 1)] ?? row.at } };
      const release = reader.attach(grant.row, fade => {
        v.endTick = w.tick - take.startTick - 1;
        v.releaseFrames = fade ? Math.round(.005 * RATE) : 0;
        active = undefined;
      });
      if (!release) return [];
      active = { startTick: local, input: asset.input, man: asset.man, points, release };
      plan.push(v);
    }
    if (active) {
      const p = w.men[active.man].headDrawn?.mouth;
      active.points.push(finiteMouth(p) ? p : active.points.at(-1));
    }
  }
  return plan;
}
