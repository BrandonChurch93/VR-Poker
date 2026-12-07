// On rough no head and no eyeball of the three men is in the lamp's shadow pass, and Sal's cigar is (the lead's
// ruling B1067 (2), Dec 5, 2026). Reads the three rough head files as the game's loader does and runs the line
// the men's loaders run (`castShadow = userData.castShadow !== false`). No page; no film file is opened, but by the
// last three rows (B2317 (3)), which read the three film head files and write nothing.
// The same two lines are held in the drawn game by tests/table.far.browser.test.ts.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { isHeadOrEye, roughHeadCastsNone } from "../src/faces/headcast";

const MEN = ["sal", "vince", "donnie"] as const;
const file = (man: string): string => `public/assets/men/${man}-head.rough.glb`;
/** What the three loaders do to every mesh of a man once his head hangs on him. */
const asTheLoadersDo = (scene: THREE.Object3D): Map<string, boolean> => {
  const casts = new Map<string, boolean>();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = mesh.userData.castShadow !== false;
    casts.set(mesh.name, mesh.castShadow);
  });
  return casts;
};

describe("the rough heads and the lamp's shadow pass (B1067 (2))", () => {
  it("the names: the head and the eyeballs, and nothing a mouth holds", () => {
    for (const n of ["head", "eyeball_L", "eyeball_R", "eyeball_L_1", "eyeball_R_2"]) expect(isHeadOrEye(n), n).toBe(true);
    for (const n of ["cigar", "cigar_1", "toothpick", "mouth", "sal_body", "headband", "eyeball_L_lash"]) expect(isHeadOrEye(n), n).toBe(false);
  });

  for (const man of MEN) {
    it(`${man}: on rough no head and no eyeball casts; what else the file carries casts as it did`, async () => {
      const before = asTheLoadersDo((await parseGlb(file(man))).scene);
      const { scene } = await parseGlb(file(man));
      const marked = roughHeadCastsNone(scene, "rough", false);
      const after = asTheLoadersDo(scene);
      console.log(`MEASURED ${file(man)}: marked ${marked.join(", ")}; cast before ${[...before].filter(([, c]) => c).map(([n]) => n).join(", ") || "none"}; cast after ${[...after].filter(([, c]) => c).map(([n]) => n).join(", ") || "none"}`);
      expect(marked).toContain("head");
      expect(marked.filter((n) => n.startsWith("eyeball_L")).length).toBeGreaterThan(0);
      expect(marked.filter((n) => n.startsWith("eyeball_R")).length).toBeGreaterThan(0);
      for (const [name, casts] of after) {
        if (isHeadOrEye(name)) expect(casts, `${name} casts`).toBe(false);
        else expect(casts, `${name} casts as before`).toBe(before.get(name));
      }
      if (man === "sal") {
        const cigar = [...after].filter(([n]) => /^cigar/.test(n));
        expect(cigar.length).toBeGreaterThan(0);
        for (const [name, casts] of cigar) expect(casts, `${name} casts`).toBe(true);
      }
    });
  }

  // Film is not touched. Why: on film each man's own top light casts too (src/world/lights.ts) and the heads'
  // shadows are seen. MEASURED on the film tier of the join 62613079, hand.before-draw frame 33, room.v1,
  // 1280 by 720: with the heads out of the passes 53,922 pixels change (largest step 62 of 255).
  for (const man of MEN) {
    it(`${man}: on tier "film" the call changes no mark on any mesh of his head`, async () => {
      const marks = (scene: THREE.Object3D): string[] => {
        const out: string[] = [];
        scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.isMesh) out.push(`${mesh.name} castShadow=${String(mesh.castShadow)} userData.castShadow=${String(mesh.userData.castShadow)}`);
        });
        return out;
      };
      // The rough file stands in for the film file here (no film file is opened by this builder's tests): the
      // call reads the tier's word and the meshes' names, which are the same in both files.
      const { scene } = await parseGlb(file(man));
      const before = marks(scene);
      expect(before.length).toBeGreaterThan(2);
      expect(roughHeadCastsNone(scene, "film", false)).toEqual([]);
      expect(marks(scene)).toEqual(before);
    });
  }

  it("another tier, or the heads asked back in, changes nothing", async () => {
    for (const [tier, cast] of [["film", false], ["preview", false], ["rough", true]] as const) {
      const { scene } = await parseGlb(file("sal"));
      const before = asTheLoadersDo((await parseGlb(file("sal"))).scene);
      expect(roughHeadCastsNone(scene, tier, cast)).toEqual([]);
      expect([...asTheLoadersDo(scene)]).toEqual([...before]);
    }
  });

  // B2317 (3), Dec 7, 2026: on film a man's two eyeballs are meant to cast (the faces' owner's word to the lead).
  // MEASURED on the film tier of fa74ecc1, hand.whole frame 960 from the seat: Sal's and Donnie's two eyeballs are
  // drawn into their own top light's shadow map 16 times each in the still's 16 passes, Vince's not once. Not
  // culled, not layers, not hidden: `castShadow` is false on them, because the glTF MESHES named eyeball_L,
  // eyeball_R and toothpick of public/assets/men/vince-head.film.glb carry `extras: { castShadow: false }` (the
  // NODES of those names carry none), which three's loader copies into `userData`, and
  // src/scenes/vince/built/load.ts reads it. It is written by pipeline/heads/vince/export_head.py (the lines
  // `ob.data["castShadow"] = False`) on the lead's B460 (2) of Dec 4, 2026, "on both tiers", and held by a row of
  // tests/faces.head.vince.test.ts. So Vince's row here fails until the lead rules again and the file's owner
  // mends the film file; this file's writer mends neither.
  const filmFile = (man: string): string => `public/assets/men/${man}-head.film.glb`;
  for (const man of MEN) {
    it.skipIf(!existsSync(filmFile(man)))(`${man}: on film his head and his two eyeballs cast as the loaders read his file (B2317 (3))`, async () => {
      const casts = asTheLoadersDo((await parseGlb(filmFile(man))).scene);
      console.log(`MEASURED ${filmFile(man)}: cast ${[...casts].filter(([, c]) => c).map(([n]) => n).join(", ") || "none"}; cast none ${[...casts].filter(([, c]) => !c).map(([n]) => n).join(", ") || "none"}`);
      expect(casts.get("head"), "head casts on film").toBe(true);
      const eyes = [...casts].filter(([n]) => /^eyeball_[LR](_\d+)?$/.test(n));
      expect(eyes.filter(([n]) => n.startsWith("eyeball_L")).length).toBeGreaterThan(0);
      expect(eyes.filter(([n]) => n.startsWith("eyeball_R")).length).toBeGreaterThan(0);
      for (const [name, c] of eyes) expect(c, `${man}'s ${name} casts on film`).toBe(true);
    });
  }
});
