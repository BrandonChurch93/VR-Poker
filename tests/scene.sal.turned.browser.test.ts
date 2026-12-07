// SAL'S HEAD TURNED TO HIS RIGHT AFTER THE LAUGH: BETWEEN HIS NECK AND HIS COAT THE EYE MEETS SHIRT, NOT A HOLE
// (the lead's B2461 (1) and (3), Dec 7, 2026: "with the head turned, the shirt's facing stands in the gap between
// the neck and the coat ... a turned head shows shirt there, never a hole and never skin." "A new row for the
// turned head (yaw 15 to 25 degrees to his right, the pose tick 124 holds on the scratch now): in the same box,
// px under lum 45 at most 80 on both tiers, and the cream there is the shirt's part by your part-colour pass.")
//
// What it reads: the page of tests/scene.sal.collar.browser.test.ts (512x384, night.later, seed 1987, row D2.10,
// the same eye, aim and field of view), stepped to the tick tests/scene.sal.moments.ts finds by his pose: after
// the laugh and before his rest, the tick on which his head stands furthest to his right; the row fails with
// words if that yaw is not 15 to 25 degrees. THE BOX is B1712 (6)'s box by his left jaw (the picture's right):
// x 0.60 to 0.68 of the width, y 0.25 to 0.44 of the height. In it, on each tier:
//  - px of the drawn picture under lum 45 (0.299 R + 0.587 G + 0.114 B): 80 at the most (the lead's bar);
//  - px of the drawn picture that read cream (B1712 (6)'s rule: R over 210, G over 195, B over 175) and are not
//    the shirt's: 0. Whose a px is, is read in Node (tests/scene.sal.seen.ts: a depth pass over his meshes posed
//    as the game poses him on that tick, from the same eye, each px keeping the part it meets first). A cream px
//    is the shirt's when the shirt is met first on it or on one of the 8 px round it (the page's picture is
//    drawn through a lens with samples, the pass is not: one px of an edge is given).
// B1712 (6)'s bar of 80 px on cream in this box is for the head at rest and is not read here (B2461 (2)).
//
// MEASURED Dec 7 (tick 116, the head's yaw -20.40 degrees), px under lum 45 in the box of 2,952 px:
//  - the scratch b8784816 (the bodies without the shirt's facing): rough 758, film 97: NOT MET, seen failing;
//    cream px 247 and 920, every one the shirt's on the px itself.
//  - with the shirt's facing (6afd06e1): in the message of the merge that brings the two together.
//
// Opens headless Chromium via openPage: listed in BROWSER_TESTS in vite.config.ts.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { openPage } from "../tools/lib/page.mjs";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { momentsOf, playSal, sayMoment, TURNED_YAW_DEG } from "./scene.sal.moments";
import { KIND, KIND_NAMES, seeSal, seenMeshes } from "./scene.sal.seen";

const ASK = { preset: "night.later", seed: 1987, line: "D2.10" } as const;
const W = 512;
const H = 384;
const EYE = [0, 1.25, 0.9] as const;
const AIM = [0.04, 1.01, -0.58] as const;
const FOV = 18;
/** The lead's bar (B2461 (3)): px under lum 45 in the box, on each tier. */
const DARK_MOST_PX = 80;
const DARK_LUM = 45;

describe("Sal's head turned to his right after the laugh: shirt between his neck and his coat, not a hole (B2461 (1), (3))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: in the box by his left jaw, px under lum ${DARK_LUM} are ${DARK_MOST_PX} at the most and every cream px is the shirt's`, async () => {
      const moments = await momentsOf(ASK);
      const turned = moments.turned;
      expect(turned, `after his laugh (ticks ${moments.laugh.from} to ${moments.laugh.to - 1}) and before his rest his head stands ${TURNED_YAW_DEG[0]} to ${TURNED_YAW_DEG[1]} degrees to his right on some tick`).not.toBeNull();
      const at = turned!;

      // The parts, in Node: his meshes posed as the game poses him on that tick, from the page's eye.
      const man = await playSal(ASK, tier, (n) => n < at.tick);
      wearWorld(man.root, tier);
      const cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 20);
      cam.position.set(EYE[0], EYE[1], EYE[2]);
      cam.lookAt(AIM[0], AIM[1], AIM[2]);
      const { seen } = seeSal(seenMeshes(man, tier), cam, W, H, false);
      man.dispose();

      const { page, close } = await openPage({ width: W, height: H, tier, seed: ASK.seed, query: { preset: ASK.preset, line: ASK.line, captions: "0" } });
      try {
        const got = await page.evaluate(
          async ([eye, aim, fov, ticks, darkLum]: [number[], number[], number, number, number]) => {
            const w = window as unknown as { vrPoker: { setCamera: (e: number[], a: number[], f: number) => void; step: (n: number) => void; still: (s: string) => string; state: () => { tick: number; men: { Sal: { action: string; actionSince: number } } } } };
            w.vrPoker.setCamera(eye, aim, fov);
            w.vrPoker.step(ticks);
            const url = w.vrPoker.still("eyes");
            const st = w.vrPoker.state();
            const im = await new Promise<HTMLImageElement>((ok, no) => {
              const i = new Image();
              i.onload = () => ok(i);
              i.onerror = no;
              i.src = url;
            });
            const c = document.createElement("canvas");
            c.width = im.width;
            c.height = im.height;
            const g = c.getContext("2d")!;
            g.drawImage(im, 0, 0);
            const width = im.width, height = im.height;
            const data = g.getImageData(0, 0, width, height).data;
            const x0 = Math.floor(width * 0.6), x1 = Math.floor(width * 0.68), y0 = Math.floor(height * 0.25), y1 = Math.floor(height * 0.44);
            let dark = 0;
            const cream: number[] = [];
            for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
              const i = (y * width + x) * 4;
              const r = data[i]!, gg = data[i + 1]!, b = data[i + 2]!;
              if (0.299 * r + 0.587 * gg + 0.114 * b < darkLum) dark++;
              if (r > 210 && gg > 195 && b > 175) cream.push(y * width + x);
            }
            return { width, height, box: [x0, y0, x1, y1], dark, cream, sal: { tick: st.tick, action: st.men.Sal.action, since: st.men.Sal.actionSince } };
          },
          [[...EYE], [...AIM], FOV, at.tick, DARK_LUM] as [number[], number[], number, number, number],
        );
        expect([got.width, got.height], "the picture's size").toEqual([W, H]);
        expect(got.sal, `${tier}: the page's night on that tick is the one read in Node`).toEqual({ tick: moments.start + at.tick, action: at.action, since: at.actionSince });

        const [x0, y0, x1, y1] = got.box as [number, number, number, number];
        const byKind = new Array<number>(KIND_NAMES.length).fill(0);
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) byKind[seen.kind[y * W + x]!]!++;
        let creamNotShirt = 0, creamOnShirt = 0;
        const others = new Array<number>(KIND_NAMES.length).fill(0);
        for (const p of got.cream) {
          const px = p % W, py = (p - px) / W;
          let shirt = false;
          for (let dy = -1; dy <= 1 && !shirt; dy++) for (let dx = -1; dx <= 1 && !shirt; dx++) {
            const qx = px + dx, qy = py + dy;
            if (qx >= 0 && qx < W && qy >= 0 && qy < H && seen.kind[qy * W + qx] === KIND.shirt) shirt = true;
          }
          if (seen.kind[p] === KIND.shirt) creamOnShirt++;
          if (!shirt) { creamNotShirt++; others[seen.kind[p]!]!++; }
        }
        console.log(
          `MEASURED B2461(3) ${tier} turned head, ${sayMoment(at)}: box x ${x0}..${x1 - 1} y ${y0}..${y1 - 1} of ${W}x${H} (${(x1 - x0) * (y1 - y0)} px); px under lum ${DARK_LUM}: ${got.dark} (bar ${DARK_MOST_PX}); cream px ${got.cream.length}, the shirt met first on the px itself ${creamOnShirt}, not the shirt's within 1 px ${creamNotShirt}${creamNotShirt ? ` (${KIND_NAMES.map((n, i) => (others[i] ? `${n} ${others[i]}` : "")).filter(Boolean).join(", ")})` : ""}; the parts met first in the box (Node): ${KIND_NAMES.map((n, i) => (byKind[i] ? `${n} ${byKind[i]}` : "")).filter(Boolean).join(", ")}`,
        );
        expect(got.dark, `${tier}: px under lum ${DARK_LUM} in the box by his left jaw, his head ${(-at.yawDeg).toFixed(1)} degrees to his right`).toBeLessThanOrEqual(DARK_MOST_PX);
        expect(creamNotShirt, `${tier}: cream px in the box that are not the shirt's`).toBe(0);
      } finally {
        await close();
      }
    }, 120_000);
  }
});
