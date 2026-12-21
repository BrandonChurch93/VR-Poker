import type { Thing, Vec3, World } from "../../core/world";
import type { RakeFrame } from "../../sound/rake-place";
import { hasHandSteps, stepsOnMove, drawnOnMove } from "./onmove";

// Check the whole list before projecting onto a single payout. Never keep a
// live Thing, its mutable stamp, or a reference to a giver's hold point.
export function rakePoses(world: Readonly<World>, first: number, winner: string,
    previous?: RakeFrame): (RakeFrame & { landed: boolean }) | undefined {
  const all = world.things.list;
  const group = all.filter(t => t.data.mvKind === "pot" && t.data.mvFirst === first);
  if (!group.length || (previous && previous.list.length !== group.length)) return;
  const ids = new Set(group.map(t => t.id));
  if (ids.size !== group.length || all.filter(t => ids.has(t.id)).length !== group.length) return;
  const list: Thing[] = [];
  const drawn = new Map<string, { p: Vec3; touch: number }>();
  let landed = true;
  for (const t of group) {
    const d = t.data;
    if (t.kind !== "stack" || t.owner !== winner || t.heldBy !== null ||
        (t.where !== "air" && t.where !== "table") || d.spot !== "pile" ||
        d.mvSeat !== "Sal" || d.mvCut !== null || d.mvAlone === true ||
        typeof d.mvKnown !== "number" || !hasHandSteps(all, t)) return;
    if (previous) {
      const was = previous.list.find(g => g.id === t.id)?.data;
      if (!was || Object.keys(was).some(k => k.startsWith("mv") && was[k] !== d[k]) ||
          Object.keys(d).some(k => k.startsWith("mv") && d[k] !== was[k])) return;
    }
    const on = stepsOnMove(all, t);
    if (!on || on.alone || world.tick < on.steps.touch ||
        (previous && previous.drawn.get(t.id)?.touch !== on.steps.touch)) return;
    const pose = drawnOnMove(world, t, world.tick);
    if (pose?.hidden) return;
    if (pose && pose.part !== "landed") landed = false;
    const p = pose?.p ?? t.p;
    if (!p.every(Number.isFinite)) return;
    drawn.set(t.id, { p: [...p], touch: on.steps.touch });
    list.push({ ...t, data: { ...d }, p: [...t.p], q: [...t.q], v: [...t.v], w: [...t.w] });
  }
  return { list, drawn, tick: world.tick, landed };
}
