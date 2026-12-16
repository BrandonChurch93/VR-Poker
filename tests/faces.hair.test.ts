// THE MEN'S HAIR AS THE SHOP LEFT IT (the lead's B8061, B8117, B8136, Dec 15, 2026). No camera: what stands on
// the six head files after `applyHair`, counted by points and by ticks.
// What these hold:
//   the table of the six flags (`hairOf`), and that a night no clippers or tonic touch writes nothing;
//   on each of the six heads: a flag lays its change on the draw it turns, lays it once, writes nothing after,
//   moves no point outside its own hair, hides no mesh, and goes back to the file's own points and colours;
//   on a real night, by the shop's own `useItem` and the engine's steps: `world.shop.hair` turns, the head shows
//   it, it stands for 3,600 ticks with no further write, the tonic takes it back, and the shop's new night too;
//   each man's own draw (his `drawAt`) lays it from the world it is given.
// What is NOT here: how it looks (a picture's row), and the clippers led by hand to a head (tests/shop.by-hands).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld, type ShopHair } from "../src/core/world";
import { HAIR, applyHair, hairOf, hairShown, shopHairOf } from "../src/faces/hair";
import regionsFile from "../src/faces/hair.regions.json";
import { headOf, type Head } from "../src/faces/head";
import type { ManName } from "../src/game/events";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { joinVince } from "../src/scenes/vince/built/man";

type Set = "film" | "rough";
const MEN: ManName[] = ["Sal", "Vince", "Donnie"];
const SETS: Set[] = ["film", "rough"];
const fileOf = (man: ManName, set: Set): string => `public/assets/men/${man.toLowerCase()}-head.${set}.glb`;
const REST: ShopHair = { salBald: true, salSidesCut: false, salNewHairCut: false, donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false };
const hair = (over: Partial<ShopHair>): ShopHair => ({ ...REST, ...over });

const heads = new Map<string, Head>();
const headAt = (man: ManName, set: Set): Head => heads.get(`${man}.${set}`)!;
beforeAll(async () => {
  for (const man of MEN) for (const set of SETS) heads.set(`${man}.${set}`, headOf(man, set, (await parseGlb(fileOf(man, set))).scene));
}, 120_000);

const meshesOf = (head: Head): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  head.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh); });
  return out;
};
const headMesh = (head: Head): THREE.Mesh => head.root.getObjectByName("head") as THREE.Mesh;
const numbersOf = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): Float32Array => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c);
  return out;
};
/** Every mesh of the head: its name, whether it is seen, its triangles, and a sha256 of its points and colours. */
const printOf = (head: Head): string =>
  meshesOf(head)
    .filter((m) => m.name !== HAIR.sal.grown.name || m.visible)
    .map((m) => {
      const g = m.geometry;
      const h = createHash("sha256");
      h.update(Buffer.from(numbersOf(g.getAttribute("position")).buffer));
      const colour = g.getAttribute("color");
      if (colour) h.update(Buffer.from(numbersOf(colour).buffer));
      return `${m.name}:${m.visible ? "seen" : "hidden"}:${g.getIndex()?.count ?? 0}:${h.digest("hex").slice(0, 16)}`;
    })
    .join(" ");
const versionOf = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): number => ("data" in a ? a.data.version : a.version);
const partOf = (head: Head): THREE.BufferAttribute => headMesh(head).geometry.getAttribute("_part") as THREE.BufferAttribute;
const bitsOf = (b64: string, points: number): Uint8Array => {
  const raw = Buffer.from(b64, "base64");
  const out = new Uint8Array(points);
  for (let i = 0; i < points; i++) out[i] = (raw[i >> 3]! >> (i & 7)) & 1;
  return out;
};
/** The points of a mesh that do not stand where `was` has them. */
const movedOf = (mesh: THREE.Mesh, was: Float32Array): number[] => {
  const now = numbersOf(mesh.geometry.getAttribute("position"));
  const out: number[] = [];
  for (let i = 0; i < now.length / 3; i++) if (now[i * 3] !== was[i * 3] || now[i * 3 + 1] !== was[i * 3 + 1] || now[i * 3 + 2] !== was[i * 3 + 2]) out.push(i);
  return out;
};
const REGIONS = (regionsFile as unknown as { men: Record<string, Record<string, Record<string, unknown>>> }).men;

describe("the six flags, as a man's hair", () => {
  it("names nothing for the night's own hair, for no shop at all, and for a flag of another man", () => {
    for (const man of MEN) {
      expect(hairOf(man, REST)).toEqual([]);
      expect(hairOf(man, undefined)).toEqual([]);
      expect(hairOf(man, null)).toEqual([]);
    }
    expect(hairOf("Sal", hair({ vinceHairCut: true, donnieMulletCut: true, donnieMustacheWhole: false }))).toEqual([]);
    expect(hairOf("Vince", hair({ salBald: false, salSidesCut: true, donnieMulletCut: true }))).toEqual([]);
    expect(hairOf("Donnie", hair({ salBald: false, vinceHairCut: true }))).toEqual([]);
    expect(emptyWorld(config, 1).shop.hair, "the night's own hair in src/core/world.ts").toEqual(REST);
  });
  it("names each flag's change, and Sal's new hair in place of his sides once it has grown", () => {
    expect(hairOf("Vince", hair({ vinceHairCut: true }))).toEqual(["vince.strip"]);
    expect(hairOf("Donnie", hair({ donnieMulletCut: true }))).toEqual(["donnie.mullet"]);
    expect(hairOf("Donnie", hair({ donnieMustacheWhole: false }))).toEqual(["donnie.mustache"]);
    expect(hairOf("Donnie", hair({ donnieMulletCut: true, donnieMustacheWhole: false }))).toEqual(["donnie.mullet", "donnie.mustache"]);
    expect(hairOf("Sal", hair({ salSidesCut: true }))).toEqual(["sal.sides"]);
    expect(hairOf("Sal", hair({ salBald: false }))).toEqual(["sal.grown"]);
    expect(hairOf("Sal", hair({ salBald: false, salNewHairCut: true }))).toEqual(["sal.grown", "sal.grown.strip"]);
    expect(hairOf("Sal", hair({ salBald: false, salSidesCut: true }))).toEqual(["sal.grown"]);
  });
});

describe("the masks of hair that is paint alone (src/faces/hair.regions.json)", () => {
  it.each(["sal", "donnie"].flatMap((man) => SETS.map((set) => [man, set] as const)))("%s %s: made from the head file on the disk, one bit a point of its mesh, the counts it states", (man, set) => {
    const row = REGIONS[man]![set]!;
    expect(row.sha256, "the head file the masks were read from is the one on the disk").toBe(createHash("sha256").update(readFileSync(row.file as string)).digest("hex"));
    const head = headAt(man === "sal" ? "Sal" : "Donnie", set);
    const points = headMesh(head).geometry.getAttribute("position").count;
    expect(row.points).toBe(points);
    const part = partOf(head);
    for (const [mask, count] of man === "sal" ? ([["sides", "sidesPoints"], ["scalp", "scalpPoints"]] as const) : ([["mustache", "mustachePoints"], ["mustacheCut", "mustacheCutPoints"]] as const)) {
      const bits = bitsOf(row[mask] as string, points);
      let n = 0, notSkin = 0;
      for (let i = 0; i < points; i++) if (bits[i]) { n++; if (Math.round(part.getX(i)) !== 0) notSkin++; }
      expect(n, `${mask}: the bits set`).toBe(row[count]);
      expect(n).toBeGreaterThan(0);
      expect(notSkin, `${mask}: every masked point is skin by the file's own _PART`).toBe(0);
    }
  });
  it.each(MEN.flatMap((man) => SETS.map((set) => [man, set] as const)))("%s %s: the head's material draws the points' colours, so a tint is seen", (man, set) => {
    const mesh = headMesh(headAt(man, set));
    expect((mesh.material as THREE.Material).vertexColors).toBe(true);
    expect(mesh.geometry.getAttribute("color")).toBeDefined();
  });
});

const CASES: { man: ManName; flags: Partial<ShopHair>; key: string; where: "part6" | "hair-mesh-or-part6" | "mustacheCut" | "sides" | "none" }[] = [
  { man: "Vince", flags: { vinceHairCut: true }, key: "vince.strip", where: "part6" },
  { man: "Donnie", flags: { donnieMulletCut: true }, key: "donnie.mullet", where: "hair-mesh-or-part6" },
  { man: "Donnie", flags: { donnieMustacheWhole: false }, key: "donnie.mustache", where: "mustacheCut" },
  { man: "Donnie", flags: { donnieMulletCut: true, donnieMustacheWhole: false }, key: "donnie.mullet+donnie.mustache", where: "none" },
  { man: "Sal", flags: { salSidesCut: true }, key: "sal.sides", where: "sides" },
  { man: "Sal", flags: { salBald: false }, key: "sal.grown", where: "none" },
  { man: "Sal", flags: { salBald: false, salNewHairCut: true }, key: "sal.grown+sal.grown.strip", where: "none" },
];

describe.each(SETS)("on the %s heads", (set) => {
  it("the night's own hair writes nothing and keeps nothing", () => {
    for (const man of MEN) {
      const head = headAt(man, set);
      const before = printOf(head);
      const attrs = meshesOf(head).map((m) => m.geometry.getAttribute("color"));
      expect(applyHair(head, REST)).toBe(false);
      expect(applyHair(head, undefined)).toBe(false);
      expect(hairShown(head)).toEqual({ key: "", unlaid: [], grown: null });
      expect(printOf(head)).toBe(before);
      expect(meshesOf(head).map((m) => m.geometry.getAttribute("color"))).toEqual(attrs);
    }
  });

  it.each(CASES)("$man, $key: laid on the draw the flag turns, once; nothing outside his own hair moves; no mesh hidden; the tonic gives back the file", ({ man, flags, key, where }) => {
    const head = headAt(man, set);
    const mesh = headMesh(head);
    const rest = printOf(head);
    const restMeshes = meshesOf(head).filter((m) => m.name !== HAIR.sal.grown.name).map((m) => ({ m, was: numbersOf(m.geometry.getAttribute("position")), seen: m.visible, colour: m.geometry.getAttribute("color") }));
    const restColour = numbersOf(mesh.geometry.getAttribute("color"));

    expect(applyHair(head, hair(flags)), "the draw the flag turned").toBe(true);
    expect(hairShown(head).key).toBe(key);
    expect(hairShown(head).unlaid, "nothing asked for that the head could not carry").toEqual([]);
    const laid = printOf(head);
    expect(laid, "the head is not as its file has it").not.toBe(rest);

    // Once: the next draws with the same flags write nothing.
    const versions = meshesOf(head).map((m) => versionOf(m.geometry.getAttribute("position")));
    for (let i = 0; i < 5; i++) expect(applyHair(head, hair(flags))).toBe(false);
    expect(meshesOf(head).map((m) => versionOf(m.geometry.getAttribute("position")))).toEqual(versions);
    expect(printOf(head)).toBe(laid);

    // No mesh of the file is hidden or loses a triangle, and only his hair's own points stand elsewhere.
    for (const { m, was, seen } of restMeshes) {
      expect(m.visible, `${m.name} is still seen`).toBe(seen);
      const moved = movedOf(m, was);
      const part = m === mesh ? partOf(head) : null;
      const row = REGIONS[man.toLowerCase()]?.[set];
      if (where === "part6") {
        if (m !== mesh) expect(moved, m.name).toEqual([]);
        else {
          expect(moved.length).toBeGreaterThan(0);
          expect(moved.filter((i) => Math.round(part!.getX(i)) !== HAIR.part.hair), "moved points that are not hair by _PART").toEqual([]);
          expect(moved.filter((i) => Math.abs(was[i * 3]!) > HAIR.vince.halfWidth), "moved points outside the strip").toEqual([]);
        }
      } else if (where === "hair-mesh-or-part6") {
        const hairMesh = head.root.getObjectByName("hair") as THREE.Mesh | undefined;
        const carrier = hairMesh?.isMesh ? hairMesh : mesh;
        if (m !== carrier) expect(moved, m.name).toEqual([]);
        else {
          expect(moved.length).toBeGreaterThan(0);
          if (carrier === mesh) expect(moved.filter((i) => Math.round(part!.getX(i)) !== HAIR.part.hair)).toEqual([]);
          expect(moved.filter((i) => was[i * 3 + 1]! >= HAIR.donnie.mulletUnderY), "moved points above the lobes").toEqual([]);
          // The mullet is gone: nothing of his hair hangs under the line by more than the band of his nape.
          const now = numbersOf(m.geometry.getAttribute("position"));
          let lowest = Infinity;
          for (const i of moved) lowest = Math.min(lowest, now[i * 3 + 1]!);
          expect(lowest).toBeGreaterThanOrEqual(HAIR.donnie.mulletUnderY - HAIR.donnie.napeBand - HAIR.donnie.napeOff);
        }
      } else if (where === "mustacheCut" || where === "sides") {
        if (m !== mesh) expect(moved, m.name).toEqual([]);
        else {
          const bits = bitsOf(row![where] as string, was.length / 3);
          expect(moved.length).toBe(row![`${where}Points`]);
          expect(moved.filter((i) => !bits[i])).toEqual([]);
          // Its paint is turned toward skin: every masked point's colour is brighter, no other point's is changed.
          const colour = numbersOf(mesh.geometry.getAttribute("color"));
          const size = mesh.geometry.getAttribute("color").itemSize;
          let brighter = 0, othersChanged = 0;
          for (let i = 0; i < was.length / 3; i++) {
            const same = colour[i * size] === restColour[i * size] && colour[i * size + 1] === restColour[i * size + 1] && colour[i * size + 2] === restColour[i * size + 2];
            if (bits[i]) { if (colour[i * size]! > restColour[i * size]!) brighter++; } else if (!same) othersChanged++;
          }
          expect(brighter).toBe(row![`${where}Points`]);
          expect(othersChanged).toBe(0);
          if (where === "mustacheCut") expect(moved.filter((i) => was[i * 3]! <= 0), "only his left half of the mustache").toEqual([]);
        }
      } else if (man === "Sal") {
        expect(moved, `${m.name}: Sal's new hair moves no point of his head`).toEqual([]);
      }
    }
    if (man === "Sal" && !flags.salBald && "salBald" in flags) {
      const grown = hairShown(head).grown!;
      expect(grown, "his new hair is a mesh that is seen").not.toBeNull();
      expect(grown.parent).toBe(mesh);
      expect(grown.material).toBe(mesh.material);
      expect(grown.geometry.getIndex()!.count).toBeGreaterThan(300);
      // Every point of it stands off his scalp, none further than the tallest the numbers allow, and it is tall on top.
      const g = HAIR.sal.grown;
      const most = g.side + g.top + g.quiff + g.comb + 1e-6;
      const p = numbersOf(grown.geometry.getAttribute("position"));
      const scalp = numbersOf(mesh.geometry.getAttribute("position"));
      const bits = bitsOf(REGIONS.sal![set]!.scalp as string, scalp.length / 3);
      const from = grown.userData.fromPoints as number[];
      expect(from.length).toBe(p.length / 3);
      expect(from.filter((i) => !bits[i]), "every point of the shell is raised from a point of the scalp's mask").toEqual([]);
      let tallest = 0, stripTallest = 0, stripPoints = 0, top = -Infinity, scalpTop = -Infinity;
      for (let i = 0; i < bits.length; i++) if (bits[i]) scalpTop = Math.max(scalpTop, scalp[i * 3 + 1]!);
      for (let j = 0; j < from.length; j++) {
        const i = from[j]!;
        const tall = Math.hypot(p[j * 3]! - scalp[i * 3]!, p[j * 3 + 1]! - scalp[i * 3 + 1]!, p[j * 3 + 2]! - scalp[i * 3 + 2]!);
        tallest = Math.max(tallest, tall);
        if (Math.abs(scalp[i * 3]!) <= HAIR.sal.strip.flatHalfWidth && scalp[i * 3 + 1]! > 0.06) { stripTallest = Math.max(stripTallest, tall); stripPoints++; }
        top = Math.max(top, p[j * 3 + 1]!);
      }
      expect(stripPoints, "points of the shell raised from the middle of the top of his head").toBeGreaterThan(3);
      expect(tallest).toBeLessThanOrEqual(most);
      expect(top - scalpTop, "metres his new hair stands over the top of his bare head").toBeGreaterThan(flags.salNewHairCut ? 0.005 : 0.02);
      if (flags.salNewHairCut) expect(stripTallest, "the strip is down to stubble").toBeLessThanOrEqual(HAIR.sal.strip.left + 1e-6);
      else expect(stripTallest, "uncut, the middle of his new hair is tall").toBeGreaterThan(0.02);
    }

    // The tonic, or a new night: the file's own points and colours, and the very attribute objects it had.
    expect(applyHair(head, REST)).toBe(true);
    expect(hairShown(head)).toEqual({ key: "", unlaid: [], grown: null });
    expect(printOf(head)).toBe(rest);
    for (const { m, colour } of restMeshes) expect(m.geometry.getAttribute("color")).toBe(colour);
    expect(applyHair(head, REST)).toBe(false);
  });

  it("Sal: his new hair cut and grown again is two different shells, and bald again shows none", () => {
    const head = headAt("Sal", set);
    applyHair(head, hair({ salBald: false }));
    const whole = printOf(head);
    expect(applyHair(head, hair({ salBald: false, salNewHairCut: true }))).toBe(true);
    const cut = printOf(head);
    expect(cut).not.toBe(whole);
    expect(applyHair(head, hair({ salBald: false }))).toBe(true);
    expect(printOf(head)).toBe(whole);
    expect(applyHair(head, REST)).toBe(true);
    expect(hairShown(head).grown).toBeNull();
  });
});

describe("through a real night, by the shop's own useItem and the engine's steps", () => {
  it("the clippers turn world.shop.hair and the head shows it on that draw, keeps it for 3,600 ticks with no further write, and the tonic and the shop's new night take it back", () => {
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const world = engine.world;
    const shop = set.shop.engine();
    const vince = headAt("Vince", "rough"), donnie = headAt("Donnie", "rough"), sal = headAt("Sal", "rough");
    const draw = (): boolean[] => [applyHair(vince, shopHairOf(world)), applyHair(donnie, shopHairOf(world)), applyHair(sal, shopHairOf(world))];
    const keys = (): string[] => [hairShown(vince).key, hairShown(donnie).key, hairShown(sal).key];
    engine.step(600);
    expect(world.shop.hair).toEqual(REST);
    expect(draw()).toEqual([false, false, false]);

    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" });
    engine.step(1);
    expect(world.shop.hair).toEqual(hair({ vinceHairCut: true, donnieMustacheWhole: false, donnieMulletCut: true, salSidesCut: true }));
    expect(draw(), "the first draw after the cut").toEqual([true, true, true]);
    expect(keys()).toEqual(["vince.strip", "donnie.mullet+donnie.mustache", "sal.sides"]);

    // It stands: a minute of the night, drawn on every tick, and nothing is written again.
    let writes = 0;
    for (let i = 0; i < 3600; i++) {
      engine.step(1);
      for (const wrote of draw()) if (wrote) writes++;
    }
    expect(writes).toBe(0);
    expect(keys()).toEqual(["vince.strip", "donnie.mullet+donnie.mustache", "sal.sides"]);

    // The tonic: Vince's and Donnie's hair as their files have it; on Sal his new hair.
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Vince" });
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" });
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    engine.step(1);
    expect(world.shop.hair).toEqual(hair({ salBald: false }));
    expect(draw()).toEqual([true, true, true]);
    expect(keys()).toEqual(["", "", "sal.grown"]);
    expect(hairShown(sal).grown).not.toBeNull();

    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" });
    engine.step(1);
    expect(draw()).toEqual([false, false, true]);
    expect(keys()[2]).toBe("sal.grown+sal.grown.strip");

    // The shop's own new night (src/shop/system.ts calls it when the game's night turns): bald again.
    shop.onNewNight();
    engine.step(1);
    expect(world.shop.hair).toEqual(REST);
    expect(draw()).toEqual([false, false, true]);
    expect(keys()).toEqual(["", "", ""]);
    expect(hairShown(sal).grown).toBeNull();
  }, 240_000);
});

describe("each man's own draw lays it", () => {
  const cut = hair({ vinceHairCut: true, donnieMulletCut: true, donnieMustacheWhole: false, salSidesCut: true });
  const worldWith = (h: ShopHair) => {
    const w = emptyWorld(config, 1987);
    w.tick = 600;
    w.shop.hair = h;
    return w;
  };
  it("names the call in the three draws' source, after the face is put on", () => {
    for (const file of ["src/scenes/sal/built/man.ts", "src/scenes/vince/built/man.ts", "src/scenes/donnie/built/man.ts"]) {
      const text = readFileSync(file, "utf8");
      expect(text.split("applyHair(head, shopHairOf(world));").length - 1, file).toBe(1);
      expect(text.indexOf("applyHair(head, shopHairOf(world));"), file).toBeGreaterThan(text.indexOf("applyFace(head, face);"));
    }
  });
  it("Donnie's drawAt: the cut world shows the cut, the night's own world shows the file", async () => {
    const [body, headFile] = await Promise.all([parseGlb("public/assets/men/donnie-body.rough.glb"), parseGlb(fileOf("Donnie", "rough"))]);
    const head = headOf("Donnie", "rough", headFile.scene);
    const m = joinDonnie({ config, body: body.scene, animations: body.animations, head });
    seatDonnie(m, config);
    m.drawAt(worldWith(REST), 600);
    expect(hairShown(head).key).toBe("");
    m.drawAt(worldWith(cut), 600);
    expect(hairShown(head).key).toBe("donnie.mullet+donnie.mustache");
    m.drawAt(worldWith(REST), 600);
    expect(hairShown(head).key).toBe("");
  }, 120_000);
  it("Vince's drawAt: the cut world shows the strip, the night's own world shows the file", async () => {
    const [body, headFile] = await Promise.all([parseGlb("public/assets/men/vince-body.rough.glb"), parseGlb(fileOf("Vince", "rough"))]);
    const head = headOf("Vince", "rough", headFile.scene);
    const m = joinVince({ config, body: body.scene, animations: body.animations, head, tier: "rough" } as never);
    m.drawAt(worldWith(cut), 600);
    expect(hairShown(head).key).toBe("vince.strip");
    m.drawAt(worldWith(REST), 600);
    expect(hairShown(head).key).toBe("");
  }, 120_000);
  it("Sal's drawAt: the cut world shows his sides cut, the tonic's world his new hair, the night's own world the file", async () => {
    const m = await joinSalFromDisk("rough");
    m.drawAt(worldWith(cut), 600);
    expect(hairShown(m.head).key).toBe("sal.sides");
    m.drawAt(worldWith(hair({ salBald: false })), 600);
    expect(hairShown(m.head).key).toBe("sal.grown");
    m.drawAt(worldWith(REST), 600);
    expect(hairShown(m.head).key).toBe("");
  }, 120_000);
});
