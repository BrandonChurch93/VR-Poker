// Physical effects only. No register, sound request, line, log write or
// mouth animation. The sound owner must verify content and listening
// approval before supplying a bank. Never infer approval from a file.
import type { ShowcaseConfig } from "../core/config";
import type { Thing, Vec3, World } from "../core/world";
import { carriedGlassOf } from "../scenes/table/glasshold";
import { kindOf } from "../scenes/table/kinds";
import { placeOf } from "../scenes/table/layout";
import { ownDrawnAt, SIPS, TELL_WORD } from "../scenes/vince/built/played";
import { vinceHeldStill } from "../scenes/vince/still";
import { ACT_SECONDS, actFileOf, firstRowSince, hitsKnown } from "./acts";
import { bodyActClock } from "./body-act";

const pick = "vince.toothpick_click", drink = "vince.sip_swallow";
type Id = typeof pick | typeof drink;
// Measured in game ticks from the first audible contact. The marks
// belong to ONE intact cut, not a playlist or additional triggers.
export interface VinceCut {
  readonly sha256: string;
  readonly marks: readonly number[];
  readonly ticks: number;
}
export type VinceBank = Partial<Record<Id, readonly VinceCut[]>>;
export type VinceCue =
  | { action: "start"; key: string; tick: number; id: Id; cut: VinceCut;
      source: "Vince.mouth"; at: Vec3; force: number }
  | { action: "drop"; key: string; tick: number };

function complete(bank: VinceBank, id: Id, k: number, length: number) {
  const cuts = bank[id];
  if (!cuts || cuts.length !== (id === pick ? 3 : 1)) return;
  const hashes = new Set<string>();
  for (const cut of cuts) {
    if (!cut || !/^[0-9a-f]{64}$/.test(cut.sha256) || hashes.has(cut.sha256) ||
        !Number.isSafeInteger(cut.ticks) || !Array.isArray(cut.marks)) return;
    hashes.add(cut.sha256);
    const m: number[] = Array.from(cut.marks);
    if (m[0] !== 0 || m.length < 2 || m.length > 3 ||
        m.some((t, i) => !Number.isSafeInteger(t) || t >= cut.ticks || i > 0 && t <= m[i - 1])) return;
    if (id === pick) {
      if (cut.ticks >= length) return;
    } else if (m.length !== 2 || !Object.values(SIPS).every(row =>
      m[1] === (row.lowers - row.top) * k && cut.ticks <= (row.back - row.top) * k)) return;
  }
  return cuts.map(cut => Object.freeze({ ...cut, marks: Object.freeze([...cut.marks]) }));
}

const place = (p?: Vec3): p is Vec3 =>
  !!p && p.length === 3 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);

// Same rest and fill test as the puppet's glassAtHand. A held, tipped
// or homing glass isn't evidence of an upward crossing at his lips.
function glass(w: Readonly<World>, k: number) {
  const g = w.things.list.find(t => t.id === "glass.Vince");
  if (!g || g.owner !== "Vince" || g.data.broken || g.data.tip || g.data.path ||
      typeof g.data.fill !== "number" || !Number.isFinite(g.data.fill) || g.data.fill <= 0 ||
      !carriedGlassOf(w, g, w.tick, k)) return;
  const [x, z] = placeOf(g.id).at;
  if (Math.hypot(g.p[0] - x, g.p[2] - z) < kindOf("glass").size[0] / 2 ||
      g.p[0] === g.data.glassRestX && g.p[2] === g.data.glassRestZ) return g;
}

// One observer per live attachment. Supply completed ticks (not the
// pre-publication world.tick of a system step). clear includes transport,
// siren, visibility and mix exclusions; false cancels, never queues.
export function makeVinceMouth(c: ShowcaseConfig, approved: VinceBank = {},
  ready: (id: Id, sha256: string) => boolean = () => false) {
  const k = c.clock.tickHz / c.clock.puppetStepHz;
  const length = Math.round(ACT_SECONDS * c.clock.tickHz);
  const picks = complete(approved, pick, k, length), sip = complete(approved, drink, k, length)?.[0];
  if ((!picks && !sip) || picks?.some(cut => cut.sha256 === sip?.sha256)) return;
  let previous: Readonly<World> | undefined, log: World["sound"]["events"] | undefined;
  let last = -1, prior: { since: number; name: string; step: number; glass?: Thing } | undefined;
  let live: { key: string; id: Id; tick: number; cut: VinceCut } | undefined;
  const seen = new WeakMap<World["sound"]["events"], number>();

  return function read(w: Readonly<World>, clear: boolean): VinceCue | undefined {
    const t = w.tick, s = w.men.Vince, events = w.sound.events;
    const high = seen.get(events) ?? -1;
    const valid = Number.isSafeInteger(t) && t >= 0 && t >= high;
    const same = previous === w && log === events;
    const consecutive = valid && same && last + 1 === t && t > high;
    const duplicate = valid && same && t === last;
    const before = prior;
    const drop = (): VinceCue | undefined => {
      const old = live;
      live = undefined;
      prior = undefined;
      if (old) return { action: "drop", key: old.key, tick: t };
    };
    previous = w; log = events; last = t;
    if (valid) seen.set(events, t);
    if (!valid || !clear || w.mode !== "live" || w.ui.screen !== "seated" ||
        !w.game.started || w.game.over || w.game.view?.nightOver ||
        w.game.happenings.some(e => e.kind === "player_left") ||
        w.talk.speaking.length || w.talk.started.length ||
        s.lineId || s.faceLineId || s.gesture || s.counter || s.catchMotion ||
        vinceHeldStill(w, t, c.clock.tickHz) || hitsKnown(w, "Vince", t, length).length ||
        !Number.isSafeInteger(s.actionSince) || s.actionSince < 0 || s.actionSince > t ||
        (["Sal", "Vince", "Donnie"] as const).some(man => firstRowSince(w, man, t - 1, t) !== null)) return drop();
    if (live && !duplicate && !consecutive) return drop();
    if (live && t >= live.tick + live.cut.ticks) live = undefined;
    const since = s.actionSince;
    const idle = s.action === "idle";
    if (idle ? !picks || !actFileOf("F1.28") || !place(s.own?.toothpick) || s.replacingPick ||
        w.game.view?.seats.Vince.tellsShowing.includes(TELL_WORD) ||
        s.inbox.some(e => e.tellOn === TELL_WORD || e.tellOff === TELL_WORD) ||
        s.tells.includes(TELL_WORD) || s.tellSince[TELL_WORD] != null ||
        (s.tellUntil[TELL_WORD]?.until ?? -Infinity) >= since ||
        !Number.isSafeInteger(s.idlePick) || s.idlePick < 0
      : !sip || s.action !== "sip" || !actFileOf("F1.30") ||
        !Number.isSafeInteger(s.actionUntil) || t >= s.actionUntil) return drop();
    const d = ownDrawnAt(s, t, k);
    const g = idle ? undefined : glass(w, k);
    const row = SIPS[d.name];
    if (!idle && (!g || !row || d.as !== "PLAYS" || d.name !== "vince.action.sip." + (s.variant + 1))) return drop();
    const sameAct = before && before.since === since && before.name === d.name && before.glass === g;
    prior = { since, name: d.name, step: d.step, glass: g };
    if (!sameAct || !consecutive && !duplicate) {
      if (live) return drop();
      return;
    }
    const clock = bodyActClock(w, "Vince", t, c);
    const id = idle ? pick : drink;
    const cut = idle ? picks![s.idlePick % picks!.length]! : sip!;
    if (idle) {
      if (clock?.id !== "F1.28" || !live && clock.since !== t) {
        if (live) return drop();
        return;
      }
    } else {
      if (!live && (before.step !== row.top - 1 || d.step !== row.top)) return;
      const onset = live?.tick ?? t;
      if (d.step !== row.top + Math.floor((t - onset) / k) || onset + cut.ticks > s.actionUntil ||
          d.step >= row.lowers && (clock?.id !== "F1.30" || clock.since !== onset + cut.marks[1] ||
            clock.weight <= 0 || (clock.cut ?? Infinity) <= t)) return drop();
    }
    const mouth = s.headDrawn?.mouth;
    if (!place(mouth) || !ready(id, cut.sha256)) return drop();
    if (live) return live.id === id && live.cut === cut ? undefined : drop();
    if (duplicate) return;
    const key = id + ":" + since;
    live = { key, tick: t, id, cut };
    return { action: "start", key, tick: t, id, cut, source: "Vince.mouth", at: [...mouth], force: idle ? .4 : .5 };
  };
}
