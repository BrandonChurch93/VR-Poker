// WHAT THE SHOP'S THINGS LEAVE ON A MAN IS DRAWN ON HIM (the lead's B8045, Dec 15, 2026: "actually play shop
// effects on characters where missing incl frost, wetness"). src/scenes/men/marks.ts.
//
// The shop says what is on each man (world.shop.marks[man]: the tick each lasts until); each built man lays it on
// his own materials on every draw. Read here: how much is on him by the tick (the shop's rule), that the marked
// man's materials change and the other two men's do not, that the three marks differ, and that at the `until`
// tick every material is back as it was, number for number. Ticks only.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { markPainter, markShares, marksPaint, MARK_LOOK } from "../src/scenes/men/marks";
import { MEN, seatThree } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;
type Row = { name: string; colour: number[]; glow: number[]; rough: number };
const matsOf = (root: THREE.Object3D): Row[] => {
  const seen = new Set<THREE.Material>();
  const out: Row[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const m = mat as THREE.MeshStandardMaterial;
      if (seen.has(m)) continue;
      seen.add(m);
      out.push({ name: m.name, colour: m.color ? m.color.toArray() : [], glow: m.emissive ? m.emissive.toArray() : [], rough: typeof m.roughness === "number" ? m.roughness : -1 });
    }
  });
  return out;
};
const NONE = { frostUntil: null, sootUntil: null, wetUntil: null };

describe("the shop's marks on the men", () => {
  it("how much is on him: 1 on the tick it is done, falling evenly to 0 at the tick it lasts until, by the shop's seconds", () => {
    const spans = { frostUntil: config.shop.frostThawSeconds, sootUntil: config.shop.sootFadeSeconds, wetUntil: config.shop.dryOffSeconds } as const;
    const key = { frostUntil: "frost", sootUntil: "soot", wetUntil: "wet" } as const;
    for (const [field, seconds] of Object.entries(spans) as [keyof typeof spans, number][]) {
      const ticks = seconds * hz, done = 1000;
      const world = { shop: { marks: { Sal: { ...NONE }, Vince: { ...NONE, [field]: done + ticks }, Donnie: { ...NONE } } } };
      expect(markShares(world, "Vince", done, config)[key[field]]).toBe(1);
      expect(markShares(world, "Vince", done + ticks / 2, config)[key[field]]).toBeCloseTo(0.5, 12);
      expect(markShares(world, "Vince", done + ticks - 1, config)[key[field]]).toBeCloseTo(1 / ticks, 12);
      expect(markShares(world, "Vince", done + ticks, config)[key[field]]).toBe(0);
      expect(markShares(world, "Vince", done + ticks + 500, config)[key[field]]).toBe(0);
      // Each tick less than the tick before, all the way.
      let last = 2;
      for (let t = done; t <= done + ticks; t += 1) {
        const now = markShares(world, "Vince", t, config)[key[field]];
        expect(now).toBeLessThan(last);
        last = now;
      }
      // Only that mark, only that man.
      const others = markShares(world, "Vince", done, config);
      for (const other of ["frost", "soot", "wet"] as const) if (other !== key[field]) expect(others[other]).toBe(0);
      expect(markShares(world, "Sal", done, config)).toEqual({ frost: 0, soot: 0, wet: 0 });
    }
    // A world with no shop slice (a take's still) has nothing on anybody.
    expect(markShares({}, "Sal", 5, config)).toEqual({ frost: 0, soot: 0, wet: 0 });
  });

  it("leaves his eyes, his teeth, metal, glass and what he holds alone", () => {
    for (const name of ["donnie_clay_eye", "donnie_clay_teeth", "donnie_clay_mouth", "donnie_metal_chain", "donnie.prop.whiskey_glass", "donnie.prop.cards", "vince.prop.toothpick", "sal_cigar_ember"]) expect(marksPaint(name), name).toBe(false);
    for (const name of ["sal_cloth_pinstripe", "sal_clay_skin", "vince_leather_jacket", "vince_painted", "donnie_cloth_satin_cream", "donnie_painted", "donnie_clay_face", "donnie_clay_hair", "clay_head"]) expect(marksPaint(name), name).toBe(true);
  });

  it("the built men of the rough tier: a mark on one man changes his materials on that draw and nobody else's, the three marks differ, and at its end he is as he was, number for number", async () => {
    await readTheList();
    const seated = await seatThree("rough", false);
    try {
      const night = startNight({ preset: "night.first", seed: 1987, mode: "capture", autoplay: false, script: [] } as never);
      const world = night.engine.world as World;
      night.engine.step(40);
      const T = world.tick;
      const draw = (tick: number): Record<string, Row[]> => {
        const out: Record<string, Row[]> = {};
        for (const m of MEN) {
          seated.men[m].drawAt({ ...world, tick } as World, tick);
          out[m] = matsOf(seated.men[m].root);
        }
        return out;
      };
      const set = (man: (typeof MEN)[number] | null, field?: keyof typeof NONE, until?: number): void => {
        for (const m of MEN) world.shop.marks[m] = { ...NONE };
        if (man && field) world.shop.marks[man] = { ...NONE, [field]: until! };
      };
      set(null);
      const base = draw(T);
      const measured: string[] = [];
      for (const man of MEN) {
        const looks: Record<string, Row[]> = {};
        for (const [field, seconds] of [["frostUntil", config.shop.frostThawSeconds], ["sootUntil", config.shop.sootFadeSeconds], ["wetUntil", config.shop.dryOffSeconds]] as const) {
          const ticks = seconds * hz;
          set(man, field, T + ticks);
          const full = draw(T);
          // The other two men: every material as before.
          for (const other of MEN) if (other !== man) expect(full[other], `${field} on ${man}: ${other}`).toEqual(base[other]);
          const changed = full[man]!.filter((row, i) => JSON.stringify(row) !== JSON.stringify(base[man]![i]));
          expect(changed.length, `${field} on ${man}`).toBeGreaterThanOrEqual(2);
          // What is left alone is left alone; what he wears and his skin are among the changed.
          for (const row of changed) expect(marksPaint(row.name), row.name).toBe(true);
          for (let i = 0; i < full[man]!.length; i += 1) if (!marksPaint(full[man]![i]!.name)) expect(full[man]![i]).toEqual(base[man]![i]);
          for (let i = 0; i < full[man]!.length; i += 1) {
            const b = base[man]![i]!, f = full[man]![i]!;
            if (JSON.stringify(b) === JSON.stringify(f)) continue;
            if (field === "frostUntil") {
              for (let c = 0; c < 3; c += 1) expect(f.glow[c]! - b.glow[c]!).toBeCloseTo(MARK_LOOK.frostGlow[c]!, 6);
              expect(f.colour).toEqual(b.colour);
              expect(f.rough).toBe(MARK_LOOK.frostRoughness);
            } else {
              const dark = field === "sootUntil" ? MARK_LOOK.sootColour : MARK_LOOK.wetColour;
              for (let c = 0; c < 3; c += 1) expect(f.colour[c]!).toBeCloseTo(b.colour[c]! * dark, 6);
              expect(f.glow).toEqual(b.glow);
              if (field === "wetUntil") expect(f.rough).toBeCloseTo(b.rough * MARK_LOOK.wetRoughness, 6);
              else expect(f.rough).toBe(b.rough);
            }
          }
          looks[field] = full[man]!;
          // Half way: between the two. One tick before the end: still on him. At the end: as he was.
          const half = draw(T + ticks / 2)[man]!;
          expect(half).not.toEqual(full[man]);
          expect(half).not.toEqual(base[man]);
          expect(draw(T + ticks - 1)[man]).not.toEqual(base[man]);
          const after = draw(T + ticks);
          for (const m of MEN) expect(after[m], `${field} on ${man}, at its end: ${m}`).toEqual(base[m]);
          measured.push(`${man} ${field.replace("Until", "")} ${changed.length} of ${full[man]!.length}`);
        }
        expect(looks.frostUntil).not.toEqual(looks.sootUntil);
        expect(looks.sootUntil).not.toEqual(looks.wetUntil);
        expect(looks.frostUntil).not.toEqual(looks.wetUntil);
      }
      // The marks move nothing: the pose a man is drawn in is the same with a mark and without.
      const places = (): number[] => {
        const out: number[] = [];
        for (const m of MEN) seated.men[m].root.traverse((o) => { if ((o as THREE.Bone).isBone) out.push(...o.quaternion.toArray(), ...o.position.toArray()); });
        return out;
      };
      set(null);
      draw(T);
      const bare = places();
      for (const m of MEN) world.shop.marks[m] = { frostUntil: T + 100, sootUntil: T + 100, wetUntil: T + 100 };
      draw(T);
      expect(places()).toEqual(bare);
      set(null);
      console.log(`MEASURED (rough tier, materials changed of the man's materials): ${measured.join("; ")}`);
    } finally {
      seated.leave();
    }
  }, 120_000);

  it("a painter with nothing on the man reads nothing and writes nothing", () => {
    const root = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: 0x336699, roughness: 0.4 });
    m.name = "cloth";
    root.add(new THREE.Mesh(new THREE.BufferGeometry(), m));
    const p = markPainter(root, "Sal");
    expect(p.paint({ shop: { marks: { Sal: { ...NONE } } } }, 10, config)).toEqual({ frost: 0, soot: 0, wet: 0 });
    expect(p.names()).toEqual([]);
    p.paint({ shop: { marks: { Sal: { ...NONE, sootUntil: 10 + config.shop.sootFadeSeconds * hz } } } }, 10, config);
    expect(p.names()).toEqual(["cloth"]);
    expect(m.color.r).toBeCloseTo(new THREE.Color(0x336699).r * MARK_LOOK.sootColour, 9);
    p.paint({ shop: { marks: { Sal: { ...NONE } } } }, 11, config);
    expect(m.color.getHex()).toBe(0x336699);
    expect(m.roughness).toBe(0.4);
  });
});
