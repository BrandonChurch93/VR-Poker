// THE LANDING WITNESS (the lead's B11068 and B11091, Dec 17, 2026): "each id, count, landing, no late or detached
// contact"; "Report timings for the actual action and each way rather than bless a new literal."
//
// Not a test: a reader the three landing nights share (table.autoplay-tick, table.shortcut-tick,
// table.noticed-push). It carries NO tick number of its own. Of each stack of a payment, by its id, it reads on
// every tick after a step what the table wrote on the stack itself:
//   - while it goes (data.path): its way's first tick and end (pathT0, pathT0 + pathFly + pathSlide) and, where a
//     man's hand takes it, the action it is written with and that action's tick (mvAction, mvSince; mvAlone: no
//     hand at it). The LAST way written is the stack's way: a way written anew replaces the one before.
//   - the first tick it goes no more: where it is then (where, data.spot, heldBy).
// A fault is one of: gone from the table's things on its way; never seen going (it lay with no way: detached);
// still going when the night ends; lying on another tick than its own way's end (late, or early); lying anywhere
// but on the table as the pot's; in a hand; a way that begins more than one step of the men's bodies before the
// action it is written with. That step is the table's own wait and no number of this file's: tickHz /
// puppetStepHz, what index.ts gives stampMen as `waitTicks` ("the stamp waits `waitTicks` for him to begin it").
// MEASURED on the lead's 1e9e6f0057: Vince's call after the notice, stack Vince.9, way from +1 of the game's tick,
// his "call" written on +4: within the step, and said in the rows, not a fault.
// The rows are for the log: every time is from the payment's own game tick, so two trees can be laid side by side.
//
// MEASURED Dec 17, 2026 by a probe with these same readings on 6cd0f3566 and on the lead's game: every stack
// that went a way on the three nights (112, 231 or 232, 151) stopped going on its own way's end, on the table.

import { config } from "../src/core/config";

interface Way { first: number; end: number; kind: string; action: string | null; since: number | null; alone: boolean }
interface Lain { tick: number; where: string; spot: string; held: boolean; way: Way | null }
interface Seen { id: string; where?: unknown; heldBy?: unknown; data: Record<string, unknown> }

export const landingWitness = (stepTicks: number = config.clock.tickHz / config.clock.puppetStepHz) => {
  const ways = new Map<string, Way>();
  const lain = new Map<string, Lain>();
  const gone = new Map<string, number>();
  const short = (id: string): string => id.replace("stack.", "");
  return {
    /** After a step. `tick` is the tick that was stepped (the world's tick less one); `ids` all that are watched. */
    see(list: readonly unknown[], ids: readonly string[], tick: number): void {
      for (const id of ids) {
        if (lain.has(id) || gone.has(id)) continue;
        const t = (list as readonly (Seen | null | undefined)[]).find((x) => !!x && x.id === id);
        if (!t) { gone.set(id, tick); continue; }
        const d = t.data;
        if (d.path === true) {
          ways.set(id, {
            first: Number(d.pathT0), end: Number(d.pathT0) + Number(d.pathFly) + Number(d.pathSlide), kind: typeof d.mvKind === "string" ? d.mvKind : "-",
            action: typeof d.mvAction === "string" ? d.mvAction : null, since: typeof d.mvSince === "number" ? d.mvSince : null, alone: d.mvAlone === true,
          });
        } else lain.set(id, { tick, where: String(t.where), spot: String(d.spot), held: t.heldBy !== null && t.heldBy !== undefined, way: ways.get(id) ?? null });
      }
    },
    /** What is wrong with these stacks; none when each went its own way to the pot and lay on that way's end. */
    faults(ids: readonly string[]): string[] {
      const out: string[] = [];
      for (const id of ids) {
        const g = gone.get(id), l = lain.get(id), w = ways.get(id);
        if (g !== undefined) { out.push(`${short(id)}: gone from the table's things on tick ${g}, ${w ? "on its way" : "never seen"}`); continue; }
        if (!l) { out.push(`${short(id)}: ${w ? `still going at the end, its way's end tick ${w.end}` : "never seen"}`); continue; }
        if (!l.way) { out.push(`${short(id)}: lies on tick ${l.tick} with no way seen (detached)`); continue; }
        if (l.tick !== l.way.end) out.push(`${short(id)}: goes no more on tick ${l.tick}, ${l.tick - l.way.end > 0 ? "+" : ""}${l.tick - l.way.end} of its own way's end ${l.way.end} (${l.tick > l.way.end ? "late" : "early"})`);
        if (l.where !== "table" || l.spot !== "pot") out.push(`${short(id)}: at its way's end it is "${l.where}" / "${l.spot}", not on the table as the pot's (detached)`);
        if (l.held) out.push(`${short(id)}: at its way's end it is in a hand`);
        if (l.way.since !== null && !l.way.alone && l.way.first < l.way.since - stepTicks) out.push(`${short(id)}: its way begins on tick ${l.way.first}, more than a step of ${stepTicks} before the action it is written with ("${l.way.action}", tick ${l.way.since})`);
      }
      return out;
    },
    /** Each stack's last-written way and the tick it went no more, as numbers (ticks of the night); null where not seen. */
    read(ids: readonly string[]): { id: string; kind: string; action: string | null; since: number | null; first: number; end: number; lies: number }[] {
      return ids.map((id) => {
        const l = lain.get(id), w = l?.way ?? ways.get(id);
        return { id, kind: w?.kind ?? "-", action: w?.action ?? null, since: w?.since ?? null, first: w?.first ?? NaN, end: w?.end ?? NaN, lies: l?.tick ?? NaN };
      });
    },
    /** For the log: each stack's action and way, every time from `from` (the payment's own game tick). */
    rows(ids: readonly string[], from: number): string[] {
      return ids.map((id) => {
        const l = lain.get(id), w = l?.way ?? ways.get(id);
        if (!w) return `${short(id)}: no way seen`;
        const by = w.since !== null ? `${w.kind} with "${w.action}" of +${w.since - from}${w.alone ? " (alone)" : ""}, the way ${w.first - w.since >= 0 ? "+" : ""}${w.first - w.since} of it` : `${w.kind === "-" ? "his own push" : w.kind}`;
        return `${short(id)}: ${by}; way +${w.first - from} to +${w.end - from} (${w.end - w.first} ticks); ${l ? `lies +${l.tick - from} ${l.where}/${l.spot}` : "not lying"}`;
      });
    },
  };
};
