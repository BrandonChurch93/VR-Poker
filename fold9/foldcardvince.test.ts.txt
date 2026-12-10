// THE FOLD'S CARD AND VINCE'S FINGERS (the lead's B5847 (3), Dec 10, 2026): THE CARD'S BAR ON VINCE'S 23 FOLDS OF
// THREE NIGHTS, ONE ROW A NIGHT, NO SRC LINE UNDER IT. Its sister is tests/men.foldcardnear.test.ts (Donnie's three).
// What was found on the joined line with no fold's hand in it (a probe, before this row): on the four ticks from the
// first whole step after the stamp a card of Vince's own fold has finger vertices of his left hand inside its box on
// 5 of his 23 folds of the nights of seeds 3, 2 and 1987, and a card's face cuts triangles of that hand on 7 of them.
// The lead's word on it: the row is written with the card's bar and pushed red as it falls; it is carried NOT MET by
// name; the base is not changed before the lead's word.
// What is read, on the rough tier, the sound's list read first, the night `night.first` played by itself tick by
// tick with Vince drawn at every tick as the page draws him, on the 32 ticks from the first whole step after the
// stamp (T1 = (floor(stamp / 4) + 1) * 4) of each fold of his:
//   - the fingers: every vertex of his body whose heaviest bone is a finger bone of his LEFT hand, where it is drawn;
//   - the cards: each card of that fold where the table draws it (`drawnOnMove`, or its place in the world when it
//     is on no move), as its own box (63.5 by 0.3 by 89 mm);
//   - from the seat (the strip's camera: at 0, 1.2, 0.9 m, looking along 0, -0.1754, -0.9845, 70 degrees upright,
//     1920 by 1080): the px (centres) the card's box covers, and of them the px on which a triangle of his left hand
//     or of the rest of his body lies nearer the eye. A projection made here, not the page's own drawing.
// THE ROW'S BAR, the card's bar as the lead worded it for Donnie: 0 finger vertices inside a card's box at every
//   step, read on every one of the 32 ticks, for every card of the fold. The bar is not a number of mine.
// PRINTED, NOT BARRED: the least way from a finger vertex to a card's box, the vertices over or under a card's
//   outline and on which side they stand in the room, the triangles of his left hand a card's face cuts (the box is
//   0.3 mm thick, so a card can pass through a finger with no vertex inside it), and the px of the nearest card the
//   hand hides, each by whole step; and for the night the folds on which a card's face cuts the hand at all.
//   Nothing is tuned toward them (B843 (2)).
// The folds are named by their stamps as the nights stand on the day this is written; where a night's play moves,
// the row falls on its first line and says so.
// The time: each night is played to its last fold's 32nd tick. The cap below is each row's own.
import * as THREE from "three";
import { expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { registerReach } from "../src/scenes/men/reach";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const FOLDS: readonly { seed: number; stamps: readonly number[] }[] = [
  { seed: 3, stamps: [21379, 38087, 68014, 94211] },
  { seed: 2, stamps: [17913, 25816, 45734, 54323, 60113, 67985] },
  { seed: 1987, stamps: [7502, 10516, 32292, 42541, 49075, 55697, 69988, 79031, 96612, 106508, 110550, 116735, 121000] },
];
const TICKS = 32;
const PAGE = [1920, 1080] as const;
const FINGER = /^(thumb|index|middle|ring|little|pinky)_[0-9]_L$/;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

for (const FOLD of FOLDS) test(`Vince, the ${FOLD.stamps.length} folds of the night of seed ${FOLD.seed}: on the 32 ticks from each fold's first whole step no vertex of a finger of his left hand is inside the box of a card of that fold`, async () => {
  await readTheList();
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  const rv = reachVince(vince, config), rd = reachDonnie(donnie, config);
  if (!rv || !rd) throw new Error("a man's reach was not made");
  const off = [registerReach(rv), registerReach(rd)];
  const man = vince as unknown as { root: THREE.Object3D; drawAt(w: World, t: number): unknown };
  // His skinned meshes: each vertex is its heaviest bone's.
  type Skin = { s: THREE.SkinnedMesh; finger: (string | null)[]; hand: boolean[]; at: Float64Array };
  const skins: Skin[] = [];
  man.root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    const finger: (string | null)[] = [], hand: boolean[] = [];
    for (let i = 0; i < si.count; i++) {
      let b = 0;
      for (let c = 1; c < 4; c++) if (sw.getComponent(i, c) > sw.getComponent(i, b)) b = c;
      const name = s.skeleton.bones[si.getComponent(i, b)]!.name;
      const isFinger = FINGER.test(name);
      finger.push(isFinger ? name.split("_")[0]! : null);
      hand.push(isFinger || name === "hand_L");
    }
    skins.push({ s, finger, hand, at: new Float64Array(si.count * 3) });
  });
  const fingerCount = skins.reduce((n, k) => n + k.finger.filter(Boolean).length, 0);
  expect(fingerCount, "finger vertices of his left hand").toBeGreaterThan(100);
  const CARD = kindOf("card").size as readonly number[];
  const hx = CARD[0]! / 2, hy = CARD[1]! / 2, hz = CARD[2]! / 2;
  // The seat's camera.
  const eye = new THREE.Vector3(0, 1.2, 0.9);
  const cam = new THREE.PerspectiveCamera(70, PAGE[0] / PAGE[1], 0.05, 30);
  cam.position.copy(eye);
  cam.lookAt(new THREE.Vector3(0, -0.17539952554492513, -0.9844973369383055).add(eye));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(), l = new THREE.Vector3(), qi = new THREE.Quaternion(), q = new THREE.Quaternion(), up = new THREE.Vector3();
  const onPage = (x: number, y: number, z: number): [number, number, number] => {
    v.set(x, y, z).project(cam);
    return [((v.x + 1) / 2) * PAGE[0], ((1 - v.y) / 2) * PAGE[1], v.z];
  };
  type Buf = { x0: number; y0: number; w: number; h: number; z: Float64Array };
  const buf = (x0: number, y0: number, w: number, h: number): Buf => ({ x0, y0, w, h, z: new Float64Array(w * h).fill(Infinity) });
  // A triangle on the page into a buffer of depths, at the px centres, the nearest kept.
  const lay = (b: Buf, A: readonly number[], B: readonly number[], C: readonly number[]): void => {
    const xa = Math.max(b.x0, Math.floor(Math.min(A[0]!, B[0]!, C[0]!))), xb = Math.min(b.x0 + b.w - 1, Math.floor(Math.max(A[0]!, B[0]!, C[0]!)));
    const ya = Math.max(b.y0, Math.floor(Math.min(A[1]!, B[1]!, C[1]!))), yb = Math.min(b.y0 + b.h - 1, Math.floor(Math.max(A[1]!, B[1]!, C[1]!)));
    if (xa > xb || ya > yb) return;
    const area = (B[0]! - A[0]!) * (C[1]! - A[1]!) - (B[1]! - A[1]!) * (C[0]! - A[0]!);
    if (Math.abs(area) < 1e-12) return;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const px = x + 0.5, py = y + 0.5;
        const wa = ((B[0]! - px) * (C[1]! - py) - (B[1]! - py) * (C[0]! - px)) / area;
        const wb = ((C[0]! - px) * (A[1]! - py) - (C[1]! - py) * (A[0]! - px)) / area;
        const wc = 1 - wa - wb;
        if (wa < 0 || wb < 0 || wc < 0) continue;
        const z = wa * A[2]! + wb * B[2]! + wc * C[2]!;
        const k = (y - b.y0) * b.w + (x - b.x0);
        if (z < b.z[k]!) b.z[k] = z;
      }
    }
  };
  const BOX_TRIS = [[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]] as const;
  const mm = (x: number) => (x * 1000).toFixed(2);
  let insideAll = 0;
  const insideSaid: string[] = [];
  try {
    for (const { seed, stamps } of [FOLD]) {
      const cutSaid: string[] = [];
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const wins = stamps.map((stamp) => ({ stamp, t1: (Math.floor(stamp / 4) + 1) * 4, ticks: 0, act: "", rows: [] as { tick: number; least: number; leastCard: string; inside: number; above: number; below: number; cut: number; cards: Map<string, { px: number; hand: number; rest: number; least: number }> }[] }));
      const last = Math.max(...wins.map((w) => w.t1 + TICKS - 1));
      while (world.tick < last && !world.game.over) {
        night.engine.step(1);
        man.drawAt(world, world.tick);
        const T = world.tick;
        const win = wins.find((w) => T >= w.t1 && T < w.t1 + TICKS);
        if (!win) continue;
        const cards = (world.things.list as Thing[]).filter((t) => t && t.kind === "card" && t.data.mvKind === "fold" && t.data.mvSeat === "Vince" && Number(t.data.mvFirst) === win.stamp);
        if (T === win.t1) {
          const sl = (world.men as unknown as Record<string, { action: string; actionSince: number }>).Vince!;
          win.act = `${sl.action} since ${sl.actionSince}`;
        }
        if (cards.length === 0) continue;
        win.ticks++;
        man.root.updateMatrixWorld(true);
        for (const k of skins) {
          k.s.skeleton.update();
          for (let i = 0; i < k.finger.length; i++) {
            k.s.getVertexPosition(i, v).applyMatrix4(k.s.matrixWorld);
            k.at[i * 3] = v.x; k.at[i * 3 + 1] = v.y; k.at[i * 3 + 2] = v.z;
          }
        }
        const row = { tick: T, least: Infinity, leastCard: "", inside: 0, above: 0, below: 0, cut: 0, cards: new Map<string, { px: number; hand: number; rest: number; least: number }>() };
        for (const t of cards) {
          const d = drawnOnMove(world, t, T);
          const p = d ? d.p : t.p, q4 = d ? d.q : t.q;
          q.set(q4[0]!, q4[1]!, q4[2]!, q4[3]!);
          qi.copy(q).invert();
          up.set(0, 1, 0).applyQuaternion(q);
          let least = Infinity;
          for (const k of skins) {
            for (let i = 0; i < k.finger.length; i++) {
              if (!k.finger[i]) continue;
              l.set(k.at[i * 3]! - p[0]!, k.at[i * 3 + 1]! - p[1]!, k.at[i * 3 + 2]! - p[2]!).applyQuaternion(qi);
              const dx = Math.max(Math.abs(l.x) - hx, 0), dy = Math.max(Math.abs(l.y) - hy, 0), dz = Math.max(Math.abs(l.z) - hz, 0);
              const dist = Math.hypot(dx, dy, dz);
              if (dist < least) least = dist;
              if (dist === 0) row.inside++;
              // Over or under the card's outline: on which side of its middle plane, as the room's up reads it.
              if (dx === 0 && dz === 0) { if (l.y * up.y >= 0) row.above++; else row.below++; }
            }
          }
          if (least < row.least) { row.least = least; row.leastCard = t.id; }
          // The triangles of his left hand (wrist's and fingers' bones) that the card's face cuts: a side of the triangle
          // goes from one side of the card's middle plane to the other and crosses it inside the card's outline.
          for (const k of skins) {
            const ix = k.s.geometry.getIndex();
            const n = ix ? ix.count : k.finger.length;
            for (let e = 0; e < n; e += 3) {
              const tri = [ix ? ix.getX(e) : e, ix ? ix.getX(e + 1) : e + 1, ix ? ix.getX(e + 2) : e + 2];
              if (!k.hand[tri[0]!] || !k.hand[tri[1]!] || !k.hand[tri[2]!]) continue;
              const loc = tri.map((i) => l.set(k.at[i * 3]! - p[0]!, k.at[i * 3 + 1]! - p[1]!, k.at[i * 3 + 2]! - p[2]!).applyQuaternion(qi).toArray());
              let cuts = false;
              for (let s = 0; s < 3 && !cuts; s++) {
                const a = loc[s]!, b = loc[(s + 1) % 3]!;
                if (a[1]! * b[1]! >= 0) continue;
                const f = a[1]! / (a[1]! - b[1]!);
                if (Math.abs(a[0]! + f * (b[0]! - a[0]!)) <= hx && Math.abs(a[2]! + f * (b[2]! - a[2]!)) <= hz) cuts = true;
              }
              if (cuts) row.cut++;
            }
          }
          // From the seat: the card's box, then his triangles over its px.
          const corners: [number, number, number][] = [];
          for (let c = 0; c < 8; c++) {
            l.set(c & 1 ? hx : -hx, c & 2 ? hy : -hy, c & 4 ? hz : -hz).applyQuaternion(q);
            corners.push(onPage(l.x + p[0]!, l.y + p[1]!, l.z + p[2]!));
          }
          const x0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[0])))), x1 = Math.min(PAGE[0] - 1, Math.floor(Math.max(...corners.map((c) => c[0]))));
          const y0 = Math.max(0, Math.floor(Math.min(...corners.map((c) => c[1])))), y1 = Math.min(PAGE[1] - 1, Math.floor(Math.max(...corners.map((c) => c[1]))));
          const seen = { px: 0, hand: 0, rest: 0, least };
          if (x1 >= x0 && y1 >= y0) {
            const bc = buf(x0, y0, x1 - x0 + 1, y1 - y0 + 1), bh = buf(x0, y0, bc.w, bc.h), br = buf(x0, y0, bc.w, bc.h);
            for (const tri of BOX_TRIS) lay(bc, corners[tri[0]]!, corners[tri[1]]!, corners[tri[2]]!);
            for (const k of skins) {
              const ix = k.s.geometry.getIndex();
              const n = ix ? ix.count : k.finger.length;
              for (let e = 0; e < n; e += 3) {
                const a = ix ? ix.getX(e) : e, b = ix ? ix.getX(e + 1) : e + 1, c = ix ? ix.getX(e + 2) : e + 2;
                const A = onPage(k.at[a * 3]!, k.at[a * 3 + 1]!, k.at[a * 3 + 2]!), B = onPage(k.at[b * 3]!, k.at[b * 3 + 1]!, k.at[b * 3 + 2]!), C = onPage(k.at[c * 3]!, k.at[c * 3 + 1]!, k.at[c * 3 + 2]!);
                if (Math.max(A[0], B[0], C[0]) < x0 || Math.min(A[0], B[0], C[0]) > x1 + 1 || Math.max(A[1], B[1], C[1]) < y0 || Math.min(A[1], B[1], C[1]) > y1 + 1) continue;
                lay(k.hand[a] && k.hand[b] && k.hand[c] ? bh : br, A, B, C);
              }
            }
            for (let i = 0; i < bc.z.length; i++) {
              if (!Number.isFinite(bc.z[i]!)) continue;
              seen.px++;
              if (bh.z[i]! < bc.z[i]!) seen.hand++;
              else if (br.z[i]! < bc.z[i]!) seen.rest++;
            }
          }
          row.cards.set(t.id, seen);
        }
        win.rows.push(row);
        if (row.inside > 0) { insideAll += row.inside; insideSaid.push(`seed ${seed} stamp ${win.stamp} tick ${T}: ${row.inside}`); }
      }
      for (const w of wins) {
        expect(w.ticks, `seed ${seed}: the ticks of T1 ${w.t1} to ${w.t1 + TICKS - 1} on which cards of Vince's fold stamped ${w.stamp} are in the world (the night's play has moved if this falls)`).toBe(TICKS);
        const cutMost = Math.max(...w.rows.map((r) => r.cut));
        if (cutMost > 0) cutSaid.push(`${w.stamp} (${cutMost})`);
        // The card that comes nearest over the 32 ticks.
        const near = w.rows.reduce((a, r) => (r.least < a.least ? r : a));
        const said: string[] = [];
        for (let s = 0; s < TICKS / 4; s++) {
          const rs = w.rows.filter((r) => r.tick >= w.t1 + 4 * s && r.tick < w.t1 + 4 * s + 4);
          const least = rs.reduce((a, r) => (r.least < a.least ? r : a));
          const hid = rs.reduce((a, r) => ((r.cards.get(near.leastCard)?.hand ?? 0) > (a.cards.get(near.leastCard)?.hand ?? 0) ? r : a));
          const c = hid.cards.get(near.leastCard) ?? { px: 0, hand: 0, rest: 0, least: Infinity };
          const all = rs.reduce((a, r) => { const n = [...r.cards.values()].reduce((x, y) => x + y.hand, 0); return n > a.n ? { n, px: [...r.cards.values()].reduce((x, y) => x + y.px, 0) } : a; }, { n: -1, px: 0 });
          said.push(`  T1+${4 * s}: least ${mm(least.least)} mm (${least.leastCard}, tick ${least.tick}); inside ${rs.reduce((n, r) => n + r.inside, 0)}; over or under an outline, above in the room ${rs.reduce((n, r) => n + r.above, 0)}, below ${rs.reduce((n, r) => n + r.below, 0)}; triangles of his left hand a card's face cuts, the most on a tick ${Math.max(...rs.map((r) => r.cut))}; from the seat ${near.leastCard} at tick ${hid.tick}: ${c.px} px, the hand hides ${c.hand}, the rest of him ${c.rest}; all the fold's cards: ${all.px} px, the hand hides ${all.n}`);
        }
        console.log(`MEASURED rough, night.first seed ${seed}, Vince's fold stamped ${w.stamp} (T1 ${w.t1}, his action there ${w.act}), ${fingerCount} finger vertices, ${w.rows[0]!.cards.size} cards; the nearest card over the 32 ticks ${near.leastCard} (${mm(near.least)} mm at tick ${near.tick}); by whole step, the 4 ticks of each:\n${said.join("\n")}`);
      }
      console.log(`MEASURED rough, night.first seed ${seed}: of Vince's ${stamps.length} folds, the folds on which a card's face cuts a triangle of his left hand on a tick (the most on a tick): ${cutSaid.length}${cutSaid.length ? ": " + cutSaid.join(", ") : ""}`);
    }
  } finally {
    off.forEach((f) => f());
  }
  expect(insideAll, `finger vertices inside a card's box, summed over the ticks: ${insideSaid.join("; ")}`).toBe(0);
}, 600_000);
