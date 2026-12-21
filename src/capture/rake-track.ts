import type { SoundEvent, Vec3 } from "../core/world";
import { hasGiver } from "../scenes/table/handsteps";
import { rakePoses } from "../scenes/table/rake-poses";
import { payoutStep } from "../sound/rake-follow";
import { soundingSpanOf } from "../sound/book";
import { sha256Hex } from "./take";
import { worldAt, worldTakeText, type WorldTake } from "./worldtake";

type RecordedPlay = {
  index: number; first: number; ids: string[];
  // Absolute audio ticks (not display ticks). Hold the last value across gaps.
  keys: [number, Vec3][];
};
export interface RakeCompanion {
  version: 1;
  rig: string;
  takeSha256: string;
  plays: RecordedPlay[];
}
type Track = { set: (row: SoundEvent) => void; at: (tick: number, end?: number | null) => Vec3 };
type Factory = (local: SoundEvent) => Track | null;
const digest = (value: string) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

/** Opt in at production, not in the mixer. The caller owns the registered
 * scene and supplies its asset/configuration digest. Produce the take and
 * sample it in the SAME turn, before the scene can be switched or disposed.
 * Never guess a giver for a take loaded later in a different process. */
export async function captureWithRakes(make: () => WorldTake, rig: string) {
  const ready = digest(rig) && hasGiver("Sal");
  const take = make();
  if (!ready || !hasGiver("Sal")) return { take, companion: null };
  const plays: RecordedPlay[] = [];
  const hz = take.clock.tickHz;
  // A hand.pot preset starts immediately AFTER the announcement (state
  // zero). Its first event is absent from disturbances by construction.
  const starts = new Set([0, ...take.disturbances.filter(d => d.what === "pot_pushed").map(d => d.tick)]);
  let through = -1;
  for (const first of starts) {
    if (first <= through) continue;
    let cursor: ReturnType<typeof payoutStep>;
    let start = first ? worldAt(take, first - 1).sound.events.length : take.soundCount[0][1];
    let play: RecordedPlay | undefined;
    for (let t = first; t <= take.ticks; t++) {
      const w = worldAt(take, t);
      through = t;
      cursor = payoutStep(cursor, w, start, hz, rakePoses);
      if (!cursor) break;
      start = w.sound.events.length;
      const p = cursor.play;
      if (p?.at) {
        if (!play || play.index !== p.index) {
          play = { index: p.index, first: p.first, ids: [...p.ids], keys: [] };
          plays.push(play);
        }
        const prior: Vec3 | undefined = play.keys.at(-1)?.[1];
        if (!prior || prior.some((v, i) => v !== p.at![i])) play.keys.push([w.tick - 1, [...p.at]]);
      }
      if (!cursor.payout) break; // landed or invalidated: never reacquire
    }
  }
  const companion: RakeCompanion | null = plays.length
    ? { version: 1, rig, takeSha256: await sha256Hex(worldTakeText(take)), plays } : null;
  return { take, companion };
}

/** Detached transport. Validate against the original absolute log, never
 * the index in a filtered/retimed mixer view. Build once per mix; at() is
 * pure even across reverse seeks. Null lets the ordinary renderer decide. */
export async function rakeTracksFor(take: WorldTake, data: RakeCompanion | null, rig: string): Promise<Factory> {
  const none = () => null;
  if (!data || data.version !== 1 || !digest(rig) || data.rig !== rig ||
      !Array.isArray(data.plays) || !data.plays.length || !digest(data.takeSha256) ||
      take.format !== "vr-poker-world-take" || take.version !== 1 ||
      await sha256Hex(worldTakeText(take)) !== data.takeSha256) return none;
  const byTick = new Map<number, { original: SoundEvent; keys: RecordedPlay["keys"] }>();
  for (const play of data.plays) {
    if (!play || !Number.isSafeInteger(play.index) || !Number.isSafeInteger(play.first) ||
        !Array.isArray(play.ids) || !play.ids.length || new Set(play.ids).size !== play.ids.length ||
        !Array.isArray(play.keys) || !play.keys.length) return none;
    const original = take.sound[play.index];
    if (!original || original.id !== "money.rake" || !original.at || original.source !== "table" ||
        original.action !== "play" || original.kind !== "sound" || original.loop || original.key !== null ||
        original.rate !== 1 || original.offsetTicks !== 0 || byTick.has(original.tick) ||
        take.sound.some((r, i) => i !== play.index && r.id === original.id && r.tick === original.tick)) return none;
    const span = soundingSpanOf(original.id, original.take);
    const first = play.first - take.startTick, cue = original.tick - take.startTick;
    if (!span || first < 0 || first > cue || cue >= take.ticks) return none;
    const pushes = worldAt(take, first).game.happenings.filter(e => e.kind === "pot_pushed");
    if (pushes.length !== 1 || pushes[0].tick !== play.first - 1 || pushes[0].to.length !== 1) return none;
    const seen = worldAt(take, cue + 1);
    if (seen.sound.events[play.index] !== original || worldAt(take, cue).sound.events[play.index]) return none;
    const cohort = seen.things.list.filter(t => t.data.mvKind === "pot" && t.data.mvFirst === play.first);
    if (cohort.length !== play.ids.length || cohort.some((t, i) =>
      t.id !== play.ids[i] || t.owner !== pushes[0].to[0] || t.heldBy !== null || t.data.mvCut !== null)) return none;
    const keys: RecordedPlay["keys"] = [];
    let last = original.tick - 1;
    for (const key of play.keys) {
      if (!Array.isArray(key) || key.length !== 2) return none;
      const [tick, p] = key;
      if (!Number.isSafeInteger(tick) || tick <= last || tick >= take.startTick + take.ticks ||
          tick >= original.tick + Math.ceil(span.seconds * take.clock.tickHz) ||
          !Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) return none;
      keys.push([tick - take.startTick, [p[0], p[1], p[2]]]);
      last = tick;
    }
    byTick.set(original.tick, { original, keys });
  }
  return row => {
    if (row.id !== "money.rake" || !row.at) return null;
    const match = byTick.get(row.tick + take.startTick);
    if (!match) return null;
    const { original, keys } = match;
    if (row.source !== original.source || row.take !== original.take || row.action !== original.action ||
        row.key !== original.key || row.kind !== original.kind || row.offsetTicks !== original.offsetTicks ||
        row.loop !== original.loop || row.rate !== original.rate || row.gain !== original.gain ||
        row.at.length !== 3 || row.at.some((v, i) => v !== original.at![i])) return null;
    const fixed: Vec3 = [...row.at];
    return { set() {}, at(tick) {
      let lo = 0, hi = keys.length;
      while (lo < hi) {
        const i = (lo + hi) >>> 1;
        if (keys[i][0] <= tick) lo = i + 1;
        else hi = i;
      }
      return lo ? [...keys[lo - 1][1]] : [...fixed];
    } };
  };
}
