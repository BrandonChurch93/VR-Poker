// THE READER OF K8'S NEW ROW (the lead's B5542 (3), B5635 (3), B5667, Dec 9, 2026). Not a test file: it is
// read by tests/table.keysrow.test.ts on the tree under test, and by the tool that wrote the line's reads
// (tests/table.keysrow.line.seed<N>.json.gz, made on the line 0f22bc1a with this same file).
// It plays one whole night of night.first, the made-up player, the world alone, and gives back what the row's
// halves are read from. A thing's ROW is what the words' own tool (zz_worldlog) wrote: where, holder, owner,
// spot, pile, place in mm to 3 places, turn to 4 places, on a way or not.
import { createHash, type Hash } from "node:crypto";
import type { Thing } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { footprintOf } from "../src/scenes/table/landing";
import { dollarsWorth, isMoney, moneyOf } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";

/** One card's state from a tick on: the tick, the card's number, 0 its row changed on this tick / 1 only the
 *  money under its middle did / 2 as it stood on the tick keys_staked was shown; then the first 10 hex of the
 *  sha256 of its row, of its place seen from above with its turn, and of the money under its middle. */
export type CardEvent = [tick: number, card: number, kind: 0 | 1 | 2, row: string, flat: string, under: string];
export type NightRead = {
  seed: number;
  ticks: number;
  over: boolean;
  happenings: number;
  happeningsSha: string;
  /** The tick keys_staked was shown; -1 if never. */
  staked: number;
  /** Before `staked`: the sha256 (16 hex) of every changed row, in order, of each 1,000 ticks. */
  before: string[];
  /** From `staked` on: by thing, the sha256 (16 hex) of its changed rows with their ticks. */
  things: Record<string, string>;
  /** Each hand's end: the seats' dollars on the table and the game's own. */
  ends: string[];
  /** Seats, over all hands' ends, whose dollars on the table are not the game's own. */
  notOwn: number;
  cards: CardEvent[];
};

const SEAT_NAMES = ["You", "Sal", "Vince", "Donnie"] as const;
const BLOCK = 1000;
const d = (s: string, n: number) => createHash("sha256").update(s).digest("hex").slice(0, n);
const inside = (poly: readonly (readonly [number, number])[], x: number, z: number): boolean => {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
const rowOf = (t: Thing) =>
  `${t.where} ${String(t.heldBy)} ${String(t.owner)} ${String(t.data?.spot)} ${String(t.data?.pile)} p ${(t.p[0] * 1000).toFixed(3)} ${(t.p[1] * 1000).toFixed(3)} ${(t.p[2] * 1000).toFixed(3)} q ${t.q.map((v) => v.toFixed(4)).join(" ")} way ${String(t.data?.path === true)}`;
const flatOf = (t: Thing) => `${(t.p[0] * 1000).toFixed(3)} ${(t.p[2] * 1000).toFixed(3)} q ${t.q.map((v) => v.toFixed(4)).join(" ")}`;

type Seen = { n: Float64Array; where: unknown; heldBy: unknown; owner: unknown; spot: unknown; pile: unknown; path: boolean; row: string };

export const readNight = async (seed: number): Promise<NightRead> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const things = world.things;
  const hap = createHash("sha256");
  const seen = new Map<string, Seen>();
  const each = new Map<string, Hash>();
  const before: string[] = [];
  let block: Hash | null = null;
  const ends: string[] = [];
  const cards: CardEvent[] = [];
  const under = new Map<string, string>();
  let happenings = 0, staked = -1, notOwn = 0;
  type Piece = { id: string; x: number; z: number; r: number; top: number; poly: readonly (readonly [number, number])[] };
  /** The pieces of money on the table, each with its own outline, kept as they move. */
  const pieces = new Map<string, Piece>();
  const keepPiece = (t: Thing) => {
    if (t.where !== "table") { pieces.delete(t.id); return; }
    const poly = footprintOf(t);
    let r = 0;
    for (const c of poly) r = Math.max(r, Math.hypot(c[0] - t.p[0], c[1] - t.p[2]));
    pieces.set(t.id, { id: t.id, x: t.p[0], z: t.p[2], r, top: t.p[1] + halfOf(t), poly });
  };
  /** The money under the middle of each card of `ask`, seen from above: the pieces on the table whose own outline holds it, with their tops. */
  const underOf = (ask: readonly Thing[]): string[] =>
    ask.map((c) => {
      let found: string[] | null = null;
      for (const m of pieces.values()) {
        if (Math.abs(m.x - c.p[0]) > m.r || Math.abs(m.z - c.p[2]) > m.r) continue;
        if (inside(m.poly, c.p[0], c.p[2])) (found ??= []).push(`${m.id} top ${(m.top * 1000).toFixed(2)}`);
      }
      return found ? found.sort().join("; ") : "";
    });
  const underSha = new Map<string, string>();
  const dUnder = (u: string) => { let v = underSha.get(u); if (v === undefined) { v = d(u, 10); underSha.set(u, v); } return v; };
  const seenAt: (Seen | undefined)[] = [];
  const idAt: string[] = [];
  for (let i = 0; i < 400_000 && !world.game.over; i++) {
    night.engine.step(1);
    const tick = world.tick;
    const list = things.list as Thing[];
    let stakedNow = false;
    for (const h of world.game.happenings as { kind: string; hand?: number; dollarsAfter?: Record<string, number> }[]) {
      hap.update(JSON.stringify(h));
      hap.update("\n");
      happenings++;
      if (h.kind === "keys_staked" && staked < 0) { staked = tick; stakedNow = true; }
      if (h.kind === "hand_ended") {
        ends.push(`hand ${h.hand}: ` + SEAT_NAMES.map((s) => {
          const dollars = moneyOf(things, s).reduce((sum, t) => sum + dollarsWorth(t), 0);
          if (dollars !== h.dollarsAfter?.[s]) notOwn++;
          return `${s} ${dollars} (the game's ${h.dollarsAfter?.[s]})`;
        }).join("; "));
      }
    }
    const after = staked >= 0;
    if (!after && (tick - 1) % BLOCK === 0) {
      if (block) before.push(block.digest("hex").slice(0, 16));
      block = createHash("sha256");
    }
    if (stakedNow && block) { before.push(block.digest("hex").slice(0, 16)); block = null; }
    let moneyMoved = false;
    const changed: Thing[] = [];
    for (let k = 0; k < list.length; k++) {
      const t = list[k];
      if (!t) continue;
      let s = idAt[k] === t.id ? seenAt[k] : seen.get(t.id);
      const path = t.data?.path === true;
      if (s && s.n[0] === t.p[0] && s.n[1] === t.p[1] && s.n[2] === t.p[2] && s.n[3] === t.q[0] && s.n[4] === t.q[1] && s.n[5] === t.q[2] && s.n[6] === t.q[3] && s.where === t.where && s.heldBy === t.heldBy && s.owner === t.owner && s.spot === t.data?.spot && s.pile === t.data?.pile && s.path === path) continue;
      if (!s) { s = { n: new Float64Array(7), where: null, heldBy: null, owner: null, spot: null, pile: null, path: false, row: "" }; seen.set(t.id, s); }
      seenAt[k] = s; idAt[k] = t.id;
      s.n[0] = t.p[0]; s.n[1] = t.p[1]; s.n[2] = t.p[2]; s.n[3] = t.q[0]; s.n[4] = t.q[1]; s.n[5] = t.q[2]; s.n[6] = t.q[3];
      s.where = t.where; s.heldBy = t.heldBy; s.owner = t.owner; s.spot = t.data?.spot; s.pile = t.data?.pile; s.path = path;
      if (isMoney(t)) { moneyMoved = true; keepPiece(t); }
      const row = rowOf(t);
      if (row === s.row) continue;
      s.row = row;
      if (!after) { block!.update(`${tick} ${t.id} ${row}\n`); continue; }
      let e = each.get(t.id);
      if (!e) { e = createHash("sha256"); each.set(t.id, e); }
      e.update(`${tick} ${row}\n`);
      if (t.kind === "card") changed.push(t);
    }
    if (!after) continue;
    if (stakedNow || moneyMoved) {
      const all = list.filter((t) => t && t.kind === "card");
      const now = underOf(all);
      all.forEach((c, k) => {
        const rowChanged = changed.includes(c);
        if (!stakedNow && !rowChanged && under.get(c.id) === now[k]) return;
        under.set(c.id, now[k]!);
        cards.push([tick, Number(c.id.split(".")[1]), rowChanged ? 0 : stakedNow ? 2 : 1, d(seen.get(c.id)!.row, 10), d(flatOf(c), 10), dUnder(now[k]!)]);
      });
    } else if (changed.length > 0) {
      const now = underOf(changed);
      changed.forEach((c, k) => {
        under.set(c.id, now[k]!);
        cards.push([tick, Number(c.id.split(".")[1]), 0, d(seen.get(c.id)!.row, 10), d(flatOf(c), 10), dUnder(now[k]!)]);
      });
    }
  }
  if (block) before.push(block.digest("hex").slice(0, 16));
  const thingShas: Record<string, string> = {};
  for (const id of [...seen.keys()].sort()) thingShas[id] = (each.get(id) ?? createHash("sha256")).digest("hex").slice(0, 16);
  return { seed, ticks: world.tick, over: world.game.over, happenings, happeningsSha: hap.digest("hex"), staked, before, things: thingShas, ends, notOwn, cards };
};

export type RowRead = {
  one: { met: boolean; text: string };
  two: { met: boolean; text: string };
  three: { met: boolean; text: string; other: string[] };
  four: { met: boolean; text: string };
  /** Card-ticks on which a card's row differs; of those, with the money under its middle the same on both trees. */
  fiveA: { cardTicks: number; sameMoney: number; cards: number; text: string };
  /** Runs of such ticks; runs that do not begin over money that differs; card-ticks with the place seen from above or the turn not the same. */
  fiveB: { runs: number; badRuns: number; moved: number; text: string; notes: string[] };
};

/** K8's new row, the line's read against the tree's own. */
export const compare = (line: NightRead, tree: NightRead): RowRead => {
  const sameHap = line.happenings === tree.happenings && line.happeningsSha === tree.happeningsSha && line.ticks === tree.ticks;
  const one = { met: sameHap, text: `happenings line ${line.happenings}, sha256 ${line.happeningsSha.slice(0, 16)}; tree ${tree.happenings}, sha256 ${tree.happeningsSha.slice(0, 16)}; ticks ${line.ticks} and ${tree.ticks}` };
  let firstBlock = -1;
  for (let i = 0; i < Math.max(line.before.length, tree.before.length); i++) if (line.before[i] !== tree.before[i]) { firstBlock = i; break; }
  const two = { met: line.staked === tree.staked && line.staked >= 0 && firstBlock < 0, text: `keys_staked shown line ${line.staked}, tree ${tree.staked}; ${line.before.length} and ${tree.before.length} thousands of ticks before it read; the first thousand in which a row differs: ${firstBlock < 0 ? "none" : `ticks ${firstBlock * BLOCK + 1} to ${(firstBlock + 1) * BLOCK}`}` };
  const ids = [...new Set([...Object.keys(line.things), ...Object.keys(tree.things)])].sort();
  const differ = ids.filter((id) => line.things[id] !== tree.things[id]);
  const kinds = new Map<string, number>();
  for (const id of differ) kinds.set(id.split(".")[0]!, (kinds.get(id.split(".")[0]!) ?? 0) + 1);
  const other = differ.filter((id) => !["keys", "stack", "roll", "card"].includes(id.split(".")[0]!));
  const three = { met: other.length === 0, other, text: `things ${ids.length}; things whose rows differ from keys_staked on ${differ.length}: ${[...kinds.entries()].map(([k, n]) => `${k} ${n}`).join(", ") || "none"}; of another kind than keys, money and cards: ${other.length}${other.length ? ` (${other.slice(0, 8).join(", ")})` : ""}` };
  const sameEnds = line.ends.length === tree.ends.length && line.ends.every((e, i) => e === tree.ends[i]);
  const four = { met: sameEnds && line.notOwn === 0 && tree.notOwn === 0, text: `hands ended line ${line.ends.length}, tree ${tree.ends.length}; the seats' dollars at the ends ${sameEnds ? "the same" : "NOT the same"} on both; seats whose dollars on the table are not the game's own: line ${line.notOwn}, tree ${tree.notOwn}` };
  const by = (r: NightRead) => {
    const m = new Map<number, CardEvent[]>();
    for (const e of r.cards) m.set(e[1], [...(m.get(e[1]) ?? []), e]);
    return m;
  };
  const L = by(line), T = by(tree);
  let cardTicks = 0, sameMoney = 0, runs = 0, badRuns = 0, moved = 0, cardsThat = 0;
  const notes: string[] = [];
  for (const card of [...new Set([...L.keys(), ...T.keys()])].sort((a, b) => a - b)) {
    const a = L.get(card) ?? [], b = T.get(card) ?? [];
    const ticks = [...new Set([...a, ...b].filter((e) => e[2] === 0).map((e) => e[0]))].sort((x, y) => x - y);
    let ia = -1, ib = -1, last = -2, any = false;
    for (const t of ticks) {
      while (ia + 1 < a.length && a[ia + 1]![0] <= t) ia++;
      while (ib + 1 < b.length && b[ib + 1]![0] <= t) ib++;
      const x = a[ia], y = b[ib];
      if (x && y && x[3] === y[3]) continue;
      any = true;
      cardTicks++;
      const moneyDiffers = !x || !y || x[5] !== y[5];
      if (!moneyDiffers) sameMoney++;
      if (!x || !y || x[4] !== y[4]) moved++;
      if (t !== last + 1) {
        runs++;
        if (!moneyDiffers) { badRuns++; notes.push(`card.${card} from tick ${t}`); }
      }
      last = t;
    }
    if (any) cardsThat++;
  }
  return {
    one, two, three, four,
    fiveA: { cardTicks, sameMoney, cards: cardsThat, text: `cards whose rows differ ${cardsThat}; card-ticks that differ ${cardTicks}; of those with the money under the card's middle the same on both trees ${sameMoney}` },
    fiveB: { runs, badRuns, moved, notes, text: `runs of such ticks ${runs}; runs that do not begin over money that differs ${badRuns}${badRuns ? ` (${notes.slice(0, 6).join("; ")})` : ""}; card-ticks with the place seen from above or the turn not the same ${moved}` },
  };
};
