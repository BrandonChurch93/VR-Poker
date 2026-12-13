import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage } from "./lib/page.mjs";

const OUT_DIR = resolve("pipeline/faces/b7376_stills");
mkdirSync(OUT_DIR, { recursive: true });

const W = 640;
const H = 480;
const FOV_DEG = 13.3;

const SETTINGS = [
  { id: "A", overrides: {} },
  {
    id: "B",
    overrides: {
      jawOpen: 0.32,
      mouthLowerDownLeft: 0.60,
      mouthLowerDownRight: 0.60,
      mouthUpperUpLeft: 0.28,
      mouthUpperUpRight: 0.28,
    },
  },
  {
    id: "C",
    overrides: {
      jawOpen: 0.32,
      mouthLowerDownLeft: 0.40,
      mouthLowerDownRight: 0.40,
      mouthUpperUpLeft: 0.28,
      mouthUpperUpRight: 0.28,
    },
  },
  {
    id: "D",
    overrides: {
      eyeSquintRight: 0.50,
    },
  },
];

for (const tier of ["film", "rough"]) {
  const { page, close } = await openPage({
    width: 64,
    height: 48,
    tier,
    seed: 1988,
    query: { preset: "night.first", line: "C6.21" },
  });
  try {
    const results = await page.evaluate(
      async ({ W, H, FOV_DEG, SETTINGS }) => {
        const api = window.vrPoker;
        await api.ready;
        api.setCaptions(false);
        const tk = await api.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
        await api.loadTake(tk.text);
        api.setFormat(64, 48);
        await api.frame(40);

        let root = window.vrPokerWorld.lights.group;
        while (root && root.parent) root = root.parent;
        root.updateMatrixWorld(true);

        const mount = root.getObjectByName("vince_head_mount");
        if (!mount) throw new Error("vince_head_mount not found");

        let headMesh = null;
        mount.traverse((o) => {
          if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) {
            headMesh = o;
          }
        });
        if (!headMesh) throw new Error("Vince head mesh with morph targets not found");

        const dict = headMesh.morphTargetDictionary;
        const idxToName = {};
        for (const [k, i] of Object.entries(dict)) idxToName[i] = k;

        let activeOverrides = {};
        const origInf = headMesh.morphTargetInfluences;

        const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
        const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
        const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
        const me = mount.matrixWorld.elements;
        const fwd = [me[8], me[9], me[10]];
        const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
        fwd[0] /= fl;
        fwd[1] /= fl;
        fwd[2] /= fl;

        const aimClose = [mid[0], mid[1] - 0.035, mid[2]];
        const placeClose = [
          aimClose[0] + fwd[0] * 0.90,
          aimClose[1] + fwd[1] * 0.90,
          aimClose[2] + fwd[2] * 0.90,
        ];
        const placeSeat = [0, 1.25, 0.898];
        const aimSeat = [mid[0], mid[1] - 0.035, mid[2]];

        const asUrl = (x) => (typeof x === "string" ? x : x.dataUrl);

        api.setFormat(W, H);
        // Draw setting A first with NO Proxy installed (B7381 (3)).
        const noProxyA = {};
        for (const [camera, place, aim] of [
          ["seat", placeSeat, aimSeat],
          ["close", placeClose, aimClose],
        ]) {
          api.setCamera(place, aim, FOV_DEG);
          await api.frame(40);
          noProxyA[camera] = asUrl(await api.png());
        }

        headMesh.morphTargetInfluences = new Proxy(origInf, {
          set(target, prop, value, receiver) {
            if (typeof prop === "string") {
              const idx = Number(prop);
              if (Number.isInteger(idx) && idxToName[idx] && Object.prototype.hasOwnProperty.call(activeOverrides, idxToName[idx])) {
                return Reflect.set(target, prop, activeOverrides[idxToName[idx]], receiver);
              }
            }
            return Reflect.set(target, prop, value, receiver);
          },
          get(target, prop, receiver) {
            if (typeof prop === "string") {
              const idx = Number(prop);
              if (Number.isInteger(idx) && idxToName[idx] && Object.prototype.hasOwnProperty.call(activeOverrides, idxToName[idx])) {
                return activeOverrides[idxToName[idx]];
              }
            }
            return Reflect.get(target, prop, receiver);
          },
        });

        const out = [];
        for (const s of SETTINGS) {
          activeOverrides = s.overrides;
          for (const [camera, place, aim] of [
            ["seat", placeSeat, aimSeat],
            ["close", placeClose, aimClose],
          ]) {
            api.setCamera(place, aim, FOV_DEG);
            await api.frame(40);
            const readback = {
              jawOpen: headMesh.morphTargetInfluences[dict.jawOpen],
              mouthLowerDownLeft: headMesh.morphTargetInfluences[dict.mouthLowerDownLeft],
              mouthUpperUpLeft: headMesh.morphTargetInfluences[dict.mouthUpperUpLeft],
              eyeSquintRight: headMesh.morphTargetInfluences[dict.eyeSquintRight],
            };
            const dataUrl = asUrl(await api.png());
            const proxySameAsNoProxy = s.id === "A" ? dataUrl === noProxyA[camera] : null;
            out.push({ id: s.id, camera, dataUrl, readback, proxySameAsNoProxy });
          }
        }
        return out;
      },
      { W, H, FOV_DEG, SETTINGS },
    );

    for (const item of results) {
      const b64 = item.dataUrl.replace(/^data:image\/png;base64,/, "");
      const file = resolve(OUT_DIR, `vince_laugh_${item.id}_${tier}_${item.camera}.png`);
      writeFileSync(file, Buffer.from(b64, "base64"));
      console.log(
        `STILL | ${item.id} ${tier} ${item.camera} | jawOpen=${item.readback.jawOpen?.toFixed(3)} mLD=${item.readback.mouthLowerDownLeft?.toFixed(3)} mUU=${item.readback.mouthUpperUpLeft?.toFixed(3)} eyeSqR=${item.readback.eyeSquintRight?.toFixed(3)} proxySame=${item.proxySameAsNoProxy} | ${file}`,
      );
    }
  } finally {
    await close();
  }
}
