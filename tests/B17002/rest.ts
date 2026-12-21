import type { ManState } from "../../src/core/world";
import { ridesRest, underRide } from "../../src/scenes/sal/puppet/rides";

export type Start = { action: string; variant: number; since: number };
export const startOf = ({ action, variant, since }: Start): Start => ({ action, variant, since });
const identity = (s: ManState) => JSON.stringify([s.action, s.variant, s.actionSince]);
const asBefore = (s: Start) => JSON.stringify([s.action, s.variant, s.since]);
const history = (s: ManState) => JSON.stringify([s.before, s.befores, s.beforesLong]);

// Independent of the long list itself. A short list may reach further back than
// 43 steps (Vince and Donnie); the long list must include all of it.
function project(s: ManState, prior: Start[], span: number): Start[] {
  if (!s.before) return [];
  const wanted: Start[] = [];
  for (const b of [startOf(s.before), ...prior]) {
    wanted.push(b);
    if (wanted.length >= s.befores.length && s.actionSince - b.since >= span) break;
  }
  return wanted;
}

// The visible action can ride an idle which had already begun, or begin its
// tail just as the hidden idle starts. Store the rule's projection (never the
// observed long list) for both. Store observed bytes separately so a rewind
// cannot silently change even a line, start span or short-list field.
type Saved = { id: string; bytes: string; expected: Start[] };
export class RestHistory {
  private visible?: Saved;
  private rest?: Saved;
  private since = -Infinity;
  restored = 0;
  resumedFromRest = 0;
  constructor(private readonly span: number) {}

  read(s: ManState, tick: number): Start[] | null {
    const id = identity(s);
    const old = this.visible;
    const priorRest = this.rest;
    const changed = old?.id !== id;
    const saving = ridesRest(s);
    const under = saving ? underRide(s) : null;
    if (under) {
      const uid = identity(under);
      if (uid !== priorRest?.id) {
        const known = uid === old?.id ? old : undefined;
        const expected = known?.expected ?? project(under, old?.expected ?? [], this.span);
        this.rest = { id: uid, bytes: known?.bytes ?? history(under), expected };
      }
    } else this.rest = undefined;
    if (!changed) return null;

    let expected: Start[];
    if (priorRest && id === priorRest.id) {
      if (history(s) !== priorRest.bytes) throw Error(tick + ": altered history on restoring " + id);
      this.restored++;
      expected = priorRest.expected;
    } else {
      if (s.actionSince < this.since) throw Error(tick + ": unexpected rewind to " + id);
      const fromRest = priorRest && s.before && asBefore(s.before) === priorRest.id;
      if (fromRest) this.resumedFromRest++;
      expected = project(s, fromRest && priorRest ? priorRest.expected : old?.expected ?? [], this.span);
    }
    this.visible = { id, bytes: history(s), expected };
    this.since = s.actionSince;
    return expected;
  }
}
