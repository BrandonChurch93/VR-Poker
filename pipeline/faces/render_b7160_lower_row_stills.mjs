import { writeFileSync } from "node:fs";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const SEAT_EYE = [0, 1.25, 0.898];
const W = 640;
const H = 480;

const captureTier = async (tier) => {
  const { page, close } = await openPage({
    width: W,
    height: H,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "F1.03" },
  });
  try {
    return await page.evaluate(
      async ({ seatEye, w, h }) => {
        const api = window.vrPoker;
        await api.ready;
        api.setCaptions(false);
        const tk = await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
        await api.loadTake(tk.text);
        api.setFormat(w, h);
        await api.frame(124);

        let root = window.vrPokerWorld.lights.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName("sal_head_mount");

        const mid = [0, 1.29, -0.9];
        if (mount && typeof mount.getWorldPosition === "function") {
          const p = mount.position;
          const wp = { x: 0, y: 0, z: 0 };
          if (mount.matrixWorld && mount.matrixWorld.elements) {
            const e = mount.matrixWorld.elements;
            wp.x = e[12];
            wp.y = e[13];
            wp.z = e[14];
            if (Math.abs(wp.y) > 0.5) {
              mid[0] = wp.x;
              mid[1] = wp.y;
              mid[2] = wp.z;
            }
          } else if (p) {
            mid[0] = p.x;
            mid[1] = p.y;
            mid[2] = p.z;
          }
        }

        let upperW = 0;
        let lowerW = 0;
        let jawOpen = 0;
        const lowerMeshes = [];
        mount.traverse((o) => {
          if (!o.isMesh || !o.morphTargetDictionary || !o.morphTargetInfluences) return;
          const u = o.morphTargetDictionary["sal_laughUpperLip"];
          if (u !== undefined) upperW = Math.max(upperW, o.morphTargetInfluences[u] ?? 0);
          const l = o.morphTargetDictionary["sal_laughLowerRow"];
          if (l !== undefined) {
            lowerW = Math.max(lowerW, o.morphTargetInfluences[l] ?? 0);
            lowerMeshes.push([o.morphTargetInfluences, l]);
          }
          const j = o.morphTargetDictionary["jawOpen"];
          if (j !== undefined) jawOpen = Math.max(jawOpen, o.morphTargetInfluences[j] ?? 0);
        });

        const shot = async (targetYOff, fov) => {
          api.setCamera(seatEye, [mid[0], mid[1] + targetYOff, mid[2]], fov);
          if (typeof api.render === "function") await api.render();
          else await api.frame(124);
          return await api.still();
        };

        // Trial shots (sal_laughLowerRow at 0.80 * sal_laughUpperLip)
        const trialSeat = await shot(-0.04, 50);
        const trialClose = await shot(-0.055, 13.3);

        // Base shots (sal_laughLowerRow = 0, exact 0743e0b4e state)
        const setLower = (val) => {
          for (const [inf, idx] of lowerMeshes) inf[idx] = val;
        };
        const shotBase = async (targetYOff, fov) => {
          api.setCamera(seatEye, [mid[0], mid[1] + targetYOff, mid[2]], fov);
          setLower(0);
          if (typeof api.render === "function") await api.render();
          else {
            const canvas = document.querySelector("canvas");
            // re-render current scene without overwriting morphs
            if (window.vrPokerWorld?.renderer && window.vrPokerWorld?.scene && window.vrPokerWorld?.camera) {
              window.vrPokerWorld.renderer.render(window.vrPokerWorld.scene, window.vrPokerWorld.camera);
            }
            if (canvas) return canvas.toDataURL("image/png");
          }
          return await api.still();
        };

        const baseSeat = await shotBase(-0.04, 50);
        const baseClose = await shotBase(-0.055, 13.3);

        return { upperW, lowerW, jawOpen, mid, trialSeat, trialClose, baseSeat, baseClose };
      },
      { seatEye: SEAT_EYE, w: W, h: H },
    );
  } finally {
    await close();
  }
};

const main = async () => {
  const t0 = Date.now();
  for (const tier of ["film", "rough"]) {
    const r = await captureTier(tier);
    writeFileSync(`/tmp/b7160_${tier}_base_seat.png`, pngOf(r.baseSeat));
    writeFileSync(`/tmp/b7160_${tier}_trial_seat.png`, pngOf(r.trialSeat));
    writeFileSync(`/tmp/b7160_${tier}_base_close.png`, pngOf(r.baseClose));
    writeFileSync(`/tmp/b7160_${tier}_trial_close.png`, pngOf(r.trialClose));
    console.log(
      `MEASURED B7160 ${tier} F1.03 f124: sal_laughUpperLip=${r.upperW.toFixed(4)} sal_laughLowerRow=${r.lowerW.toFixed(4)} jawOpen=${r.jawOpen.toFixed(4)} mid=${JSON.stringify(r.mid.map((n) => Number(n.toFixed(3))))}`,
    );
  }
  console.log(`ELAPSED_S=${((Date.now() - t0) / 1000).toFixed(2)}`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
