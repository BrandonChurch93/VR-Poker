import type { ShowcaseConfig } from "../core/config";
import { gestureAliases } from "../sound/gesture-approval";
import { privateFaces, scheduledVoice } from "../sound/gesture-private";
import type { Manifest } from "../sound/manifest";
import type { World } from "../core/world";
import { actFileOf } from "./acts";
import { gesturesAtTick } from "./gesture-cue";
import { isMouthShape } from "./names";
import { valuesAt } from "./performance";
import { shownFrame } from "./step";
import type { Face, FaceWorld, Performance } from "./types";

const aliases = gestureAliases();
const verified = new WeakSet<Performance>();
export const rememberPulse = (file: Performance) => verified.add(file);
interface BoundList {
  list: Manifest;
  reserve: typeof import("../sound/wordless-reservation").speechReserved;
  siren: typeof import("../talk/system").sirenStartTick;
}
const pairs = new Map<string, { act: Performance; pulse: Performance } & BoundList>();
export const privatePairsReady = () => pairs.size === 2 &&
  privateFaces.every(a => pairs.get(a.id)?.act === actFileOf(a.id));

// Audio may follow an already installed visual pair, never the reverse.
// A fresh canonical file cannot inherit readiness from an earlier pack.
const ready = new Map<string, { act: Performance; seconds: number }>();
export function installGesturePairs(rows?: ReadonlyMap<string, Performance | null>, bound?: BoundList) {
  if (!rows) { pairs.clear(); return ready.clear(); }
  for (const { id, alias } of privateFaces) {
    if (!rows.has(id) && !rows.has(alias)) continue;
    const act = rows.get(id), pulse = rows.get(alias);
    if (bound && act?.silent && act.id === id && pulse?.id === alias && pulse.man === act.man && verified.has(pulse))
      pairs.set(id, { act, pulse, ...bound });
    else pairs.delete(id);
  }
  for (const [id, alias] of aliases) {
    if (!rows.has(id) && !rows.has(alias)) continue; // another man's bundle
    const act = rows.get(id), pulse = rows.get(alias);
    if (act?.silent && act.id === id && pulse?.id === alias && pulse.man === act.man &&
        !pulse.silent && pulse.timing.from === "pulses" && !pulse.words.length &&
        Number.isFinite(pulse.seconds) && pulse.seconds > 0) ready.set(id, { act, seconds: pulse.seconds });
    else ready.delete(id);
  }
}

export function gesturePairReady(id: string): boolean {
  return gestureSeconds(id) !== undefined;
}

export function gestureSeconds(id: string): number | undefined {
  const pair = ready.get(id);
  return pair && actFileOf(id) === pair.act ? pair.seconds : undefined;
}

// The visual onset is decided on its own draw. Never infer permission
// from a missing queue later in the act, or from a source starting.
const decisions = new WeakMap<FaceWorld, Map<string, { since: number; allow: boolean }>>();
function visualGate(world: Readonly<FaceWorld>, tick: number, id: string, since: number, c: ShowcaseConfig) {
  const pin = privateFaces.find(a => a.id === id);
  const w = world as World;
  if (!pin || w.tick !== tick || !w.sound?.events || !w.game?.started || w.game.over || w.game.view?.nightOver ||
      w.ui?.screen !== "seated" || !w.talk.coming || !w.talk.started) return;
  let seen = decisions.get(world);
  if (!seen) decisions.set(world, seen = new Map());
  const pair = pairs.get(id)!;
  let entry = seen.get(id);
  if (entry?.since !== since) {
    entry = { since, allow: tick === since && !scheduledVoice(w, pair.list, c.clock.tickHz) &&
      !pair.reserve(w, pair.pulse.man, c, [], pin.endFrame, "table") };
    seen.set(id, entry);
  }
  if (w.talk.started.length || w.talk.speaking.length || pair.siren(w) !== null ||
      w.game.happenings.some(e => e.kind === "player_left")) entry.allow = false;
  return entry.allow ? pin.alias : undefined;
}

/** Read only the cut's baked mouth curves on the original act clock.
 * The same draw works without a player, on a seek, or in a capture. */
export function gestureMouth(world: Readonly<FaceWorld>, tick: number, face: Face, c: ShowcaseConfig,
  lines?: { get(id: string): Performance | null }, stepped = true): Face {
  const candidate = privatePairsReady();
  if (!aliases.size && !candidate || !lines || face.layers.mouth !== "live") return face;
  const man = face.man, s = world.men[man];
  if (s.lineId || s.faceLineId) return face;
  // Use the same priority as the visible act; a neutral frame can still
  // have a clock. On repeated impacts the older act is reported first.
  const acts = gesturesAtTick(world, man, c, tick);
  const act = face.act ? acts.find(a => a.id === face.act!.id) : acts[0];
  if (!act) return face;
  const pair = candidate && pairs.get(act.id);
  const alias = pair ? visualGate(world, tick, act.id, act.since, c) : aliases.get(act.id);
  if (!alias) return face;
  const silent = lines.get(act.id), file = lines.get(alias);
  if (pair && (pair.act !== silent || pair.pulse !== file)) return face;
  if (!silent?.silent || silent.id !== act.id || silent.man !== man ||
      !file || file.id !== alias || file.man !== man || file.silent || file.kind !== "sound" ||
      file.timing.from !== "pulses" || file.words.length) return face;
  const elapsed = (tick - act.since) / c.clock.tickHz;
  if (!(elapsed >= 0 && elapsed < file.seconds)) return face;
  const frame = stepped ? shownFrame(file, 0, Math.floor(elapsed * c.faces.stepHz), c.faces.stepHz)
    : elapsed * file.hz;
  if (!Number.isFinite(frame)) return face;
  let shapes: Face["shapes"] | undefined;
  for (const [name, value] of Object.entries(valuesAt(file, frame))) {
    if (isMouthShape(name, man, c) && value > (face.shapes[name] ?? 0)) {
      shapes ??= { ...face.shapes };
      shapes[name] = value;
    }
  }
  return shapes ? { ...face, shapes } : face;
}
