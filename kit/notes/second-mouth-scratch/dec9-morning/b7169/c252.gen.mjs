// MADE by c218gen.mjs from my test /tmp/l99/c213blay/laid.after/tests/world.donnie.mouthpage.test.ts; see c218gen.mjs for what it is.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { freePort } from "/tmp/wtJ/tools/lib/page.mjs";
const ROOT = path.resolve("/tmp/wtJ/tests", "..");
const require2 = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require2("playwright");
const W = 1600;
const H = 900;
const SEAT_EYE = [0, 1.25, 0.898];
const AIM = [0.827, 1.26, 0];
const FOV = 26.3;
const PART_NAMES = ["none of his head's draws", "hollow", "gums", "lower teeth", "tongue", "another draw of his head", "upper teeth", "skin"];
const partsSaid = (by) => by.map((n, i) => n ? `${PART_NAMES[i]} ${n}` : "").filter(Boolean).join(", ") || "none";
const LAUGH_HOLD = { jawOpen: 0.6, mouthSmileLeft: 0.75, mouthSmileRight: 0.75, cheekSquintLeft: 0.5, cheekSquintRight: 0.5, mouthLowerDownLeft: 0.4, mouthLowerDownRight: 0.4, mouthUpperUpLeft: 0.22, mouthUpperUpRight: 0.22, browOuterUpLeft: 0.34, browOuterUpRight: 0.38, browInnerUp: 0.36 };
const HOLD_DARK = 40;
const PIECE_INDEX = [1, 2, 3, 4, 6];
async function readHold(tier) {
  const port = await freePort();
  const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: ROOT, stdio: "ignore", detached: true });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid);
    } catch {
    }
  };
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    for (let i = 0; i < 60; i++) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 300));
      }
    }
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;"
        );
        return route.fulfill({ response: resp, body });
      });
      const trial = tier === "rough" ? process.env.DONNIE_MOUTHPAGE_ROUGH : process.env.DONNIE_MOUTHPAGE_FILM;
      if (trial) {
        const buf = fs.readFileSync(trial);
        await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }));
      }
      await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded", timeout: 12e4 });
      await page.waitForFunction(() => Boolean(window.vrPoker?.ready), { timeout: 24e4 });
      await page.evaluate(() => window.vrPoker.ready);
      const hold = await page.evaluate(async (a) => {
        const win = window;
        const api = win.vrPoker;
        const w = api.state();
        w.tick = 1260;
        w.talk.speaking.length = 0;
        const m = w.men.Donnie;
        m.lineId = m.lastLineId = null;
        m.lineSince = m.lineUntil = 0;
        m.action = "idle";
        m.actionSince = m.actionUntil = 0;
        m.temper = 0;
        m.tells = [];
        m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = a.eye;
        m.lookSince = 1080;
        api.setCamera(a.eye, a.aim, a.fov);
        api.still("eyes");
        const T = win.__THREE_REF, root = win.__WORLD_ROOT;
        if (!root || !T) throw new Error("the page gave no hook to its scene");
        const mount = root.getObjectByName("donnie_head_mount");
        if (!mount) throw new Error("no donnie_head_mount");
        const c243L = []; root.traverse((o) => { if (o.isLight && o.shadow) c243L.push(o); });
        const c243W = (o) => { const v = new T.Vector3(); o.getWorldPosition(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };
        const c243M = c243W(mount);
        const c243R = (o) => { const p = c243W(o); return Math.hypot(p[0] - c243M[0], p[1] - c243M[1], p[2] - c243M[2]); };
        const c243D = (o) => [o.type, o.name || "", o.parent ? (o.parent.name || o.parent.type) : "", o.castShadow, o.shadow.intensity, +o.intensity.toFixed(3), c243W(o)];
        const c243C = c243L.filter((q) => q.castShadow);
        const c243A = c243C.filter((q) => q.isSpotLight && c243W(q)[1] > c243M[1]);
        const c243P = c243L.find((q) => q.name === "world.light.man-top-donnie" && q.castShadow);
        if (!c243P) throw new Error("no light that casts");
        const c243B = c243L.map(c243D);
        const c243was = c243P.shadow.intensity;
        c243P.shadow.intensity = 0; const c252H = mount.getObjectByName("head"); if (!c252H || !c252H.isMesh) throw new Error("no draw named head"); const c252was = c252H.material; const c252one = Array.isArray(c252was) ? c252was[0] : c252was; const c252W = new T.MeshStandardMaterial({ color: 16777215, roughness: 1, metalness: 0, side: c252one.side }); c252H.material = c252W;
        const meshes = [];
        mount.traverse((o) => {
          if (o.isMesh && o.morphTargetDictionary) meshes.push(o);
        });
        const kept = meshes.map((o) => o.morphTargetInfluences.slice());
        let shapesSet = 0;
        for (const o of meshes) for (const [k, i] of Object.entries(o.morphTargetDictionary)) {
          if (k in a.shapes) {
            o.morphTargetInfluences[i] = a.shapes[k];
            shapesSet++;
          } else if (!k.startsWith("eye")) o.morphTargetInfluences[i] = 0;
        }
        const real = meshes.map((o) => o.morphTargetInfluences);
        meshes.forEach((o) => {
          o.morphTargetInfluences = new Proxy(o.morphTargetInfluences, { set: () => true });
        });
        const pixels = async (url) => {
          const img = new Image();
          await new Promise((res, rej) => {
            img.onload = () => res();
            img.onerror = () => rej(new Error("the still did not load"));
            img.src = url;
          });
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const g = c.getContext("2d");
          g.drawImage(img, 0, 0);
          if (img.width !== a.W || img.height !== a.H) throw new Error(`the still is ${img.width} x ${img.height}`);
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        let lit, parts;
        let corners = [];
        let loopPoints = 0;
        const swapped = [];
        try {
          lit = await pixels(api.still("eyes"));
          win.__c243 = { mount: c243M, pick: c243L.indexOf(c243P), above: c243A.length > 0, was: c243was, mat: [c252one.type, c252H.material === c252W, Array.isArray(c252H.material) ? "a list" : c252H.material.type, Array.isArray(c252was)], before: c243B, after: c243L.map((q) => [q.castShadow, q.shadow.intensity]) };
          const hd = mount.getObjectByName("head");
          if (!hd || !hd.geometry?.attributes?._part) throw new Error("no head draw with _PART under donnie_head_mount");
          hd.updateWorldMatrix(true, false);
          const pos = hd.geometry.attributes.position, prt = hd.geometry.attributes._part, mp = hd.geometry.morphAttributes?.position ?? [], rel = !!hd.geometry.morphTargetsRelative;
          const infl = real[meshes.indexOf(hd)] ?? [];
          const key = (i) => `${Math.round(pos.getX(i) * 1e5)},${Math.round(pos.getY(i) * 1e5)},${Math.round(pos.getZ(i) * 1e5)}`;
          const pieceAt = /* @__PURE__ */ new Set();
          for (let i = 0; i < pos.count; i++) if (Math.round(prt.getX(i)) > 0) pieceAt.add(key(i));
          let ia = -1, ib = -1;
          for (let i = 0; i < pos.count; i++) {
            if (Math.round(prt.getX(i)) !== 0 || !pieceAt.has(key(i))) continue;
            loopPoints++;
            if (ia < 0 || pos.getX(i) < pos.getX(ia)) ia = i;
            if (ib < 0 || pos.getX(i) > pos.getX(ib)) ib = i;
          }
          if (loopPoints < 8) throw new Error(`the loop where the lips' skin ends holds ${loopPoints} points`);
          const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
          const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
          const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
          const unit = (p) => {
            const l = Math.hypot(p[0], p[1], p[2]);
            return [p[0] / l, p[1] / l, p[2] / l];
          };
          const f = unit(sub(a.aim, a.eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), t = Math.tan(a.fov * Math.PI / 360);
          const put = (i) => {
            let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            for (let k = 0; k < mp.length; k++) {
              const wk = infl[k] ?? 0;
              if (!wk) continue;
              const q = mp[k];
              x += wk * (rel ? q.getX(i) : q.getX(i) - pos.getX(i));
              y += wk * (rel ? q.getY(i) : q.getY(i) - pos.getY(i));
              z += wk * (rel ? q.getZ(i) : q.getZ(i) - pos.getZ(i));
            }
            const v = new T.Vector3(x, y, z).applyMatrix4(hd.matrixWorld);
            const d = sub([v.x, v.y, v.z], a.eye), zz = dot(d, f);
            return { point: i, x: (dot(d, r) / zz / (t * a.W / a.H) + 1) / 2 * a.W, y: (1 - dot(d, u) / zz / t) / 2 * a.H };
          };
          corners = [put(ib), put(ia)];
          win.__c218loop = [];
          for (let i = 0; i < pos.count; i++) {
            if (Math.round(prt.getX(i)) !== 0 || !pieceAt.has(key(i))) continue;
            const p = put(i);
            win.__c218loop.push([i, +p.x.toFixed(2), +p.y.toFixed(2), +pos.getX(i).toFixed(5), +pos.getY(i).toFixed(5)]);
          }
          mount.traverse((o) => {
            if (o.isMesh && o.material) swapped.push([o, o.material]);
          });
          const dressed = [];
          for (const [o, was] of swapped) {
            const marks = o.name === "head" ? o.geometry.attributes._part : void 0;
            const up = o.name === "teeth_upper" || o.parent?.name === "teeth_upper", low = o.name === "teeth_lower" || o.parent?.name === "teeth_lower";
            if (marks) {
              const col = new Float32Array(marks.count * 3);
              for (let i = 0; i < marks.count; i++) {
                const q = Math.round(marks.getX(i));
                col.set(q === 0 ? [1, 1, 1] : q === 3 ? [1, 0, 0] : q === 4 ? [0, 1, 0] : q === 5 ? [0, 0, 1] : q === 1 ? [1, 1, 0] : [0, 1, 1], i * 3);
              }
              dressed.push([o, o.geometry.attributes.color]);
              o.geometry.setAttribute("color", new T.BufferAttribute(col, 3));
            }
            const flat = (mat) => new T.MeshBasicMaterial({ color: marks ? 16777215 : up ? 16776960 : low ? 65535 : 16711935, vertexColors: !!marks, side: mat.side, toneMapped: false });
            o.material = Array.isArray(was) ? was.map(flat) : flat(was);
          }
          try {
            parts = await pixels(api.still("eyes"));
          } finally {
            for (const [o, c] of dressed) {
              if (c) o.geometry.setAttribute("color", c);
              else o.geometry.deleteAttribute("color");
            }
          }
        } finally {
          for (const [o, mat] of swapped) o.material = mat;
          meshes.forEach((o, i) => {
            o.morphTargetInfluences = real[i];
            for (let k = 0; k < kept[i].length; k++) o.morphTargetInfluences[k] = kept[i][k];
          });
        }
        const lum = (x, y) => {
          const i = (y * a.W + x) * 4;
          return 0.2126 * lit[i] + 0.7152 * lit[i + 1] + 0.0722 * lit[i + 2];
        };
        const partAt = (x, y) => {
          const i = (y * a.W + x) * 4;
          return (parts[i] > 127 ? 4 : 0) + (parts[i + 1] > 127 ? 2 : 0) + (parts[i + 2] > 127 ? 1 : 0);
        };
        const piece = (k) => k === 1 || k === 2 || k === 3 || k === 4 || k === 6;
        const pits = corners.map((c, n) => {
          const cx = Math.round(c.x), cy = Math.round(c.y), x0 = cx + (n === 0 ? -6 : -3), x1 = cx + (n === 0 ? 3 : 6), y0 = cy - 1, y1 = cy + 4;
          const by = new Array(8).fill(0), darkBy = new Array(8).fill(0);
          let least = 255, sum = 0, darkPiece = 0;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const k = partAt(x, y), L = lum(x, y);
            by[k]++;
            least = Math.min(least, L);
            if (L < a.dark) {
              darkBy[k]++;
              if (piece(k)) {
                darkPiece++;
                sum += L;
              }
            }
          }
          return { side: n === 0 ? "the picture's right" : "the picture's left", point: c.point, at: [+c.x.toFixed(1), +c.y.toFixed(1)], box: [x0, y0, x1, y1], by, darkBy, darkPiece, leastLum: +least.toFixed(1), lumOfDarkPiece: darkPiece ? +(sum / darkPiece).toFixed(1) : 0 };
        });
        const bx0 = Math.round(Math.min(corners[0].x, corners[1].x)) - 20, bx1 = Math.round(Math.max(corners[0].x, corners[1].x)) + 20, by0 = Math.round(Math.min(corners[0].y, corners[1].y)) - 25, by1 = by0 + 100;
        const gr = (x, y) => {
          const i = (y * a.W + x) * 4;
          return lit[i + 1] / Math.max(lit[i], 1);
        };
        let columns = 0, withLine = 0, linePx = 0;
        const lineBy = new Array(8).fill(0);
        for (let x = bx0; x < bx1; x++) {
          let top = -1;
          for (let y = by0; y + 6 <= by1; y++) {
            let run = true;
            for (let q = 0; q < 6; q++) if (!(lum(x, y + q) >= 90 && gr(x, y + q) >= 0.7)) {
              run = false;
              break;
            }
            if (run) {
              top = y;
              break;
            }
          }
          if (top < 0 || top - by0 < 4) continue;
          let lip = false;
          for (let y = by0; y < top; y++) if (lum(x, y) >= 60 && gr(x, y) < 0.7) {
            lip = true;
            break;
          }
          if (!lip) continue;
          columns++;
          let here = 0;
          for (let y = top - 4; y < top; y++) if (lum(x, y) < a.dark) {
            here++;
            lineBy[partAt(x, y)]++;
          }
          if (here) {
            withLine++;
            linePx += here;
          }
        }
        return { c243: win.__c243, c218: { loop: win.__c218loop, patches: corners.map((c, n) => {
          const cx = Math.round(c.x), cy = Math.round(c.y), X0 = Math.max(0, cx - 45), X1 = Math.min(a.W - 1, cx + 45), Y0 = Math.max(0, cy - 30), Y1 = Math.min(a.H - 1, cy + 30);
          let k = "";
          const L = [];
          for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
            k += String(partAt(x, y));
            L.push(Math.round(lum(x, y) * 10));
          }
          return { n, cx, cy, at: [c.x, c.y], X0, X1, Y0, Y1, k, L };
        }) }, loopPoints, shapesSet, pits, line: { box: [bx0, by0, bx1, by1], columns, columnsWithALine: withLine, px: linePx, by: lineBy } };
      }, { eye: [...SEAT_EYE], aim: [...AIM], fov: FOV, shapes: LAUGH_HOLD, dark: HOLD_DARK, W, H });
      return { hold, head: trial ? `the trial head ${trial}` : "the tree's own head" };
    } finally {
      await ctx.close();
    }
  } finally {
    await browser.close();
    stopSrv();
  }
}


// ---- c229's own end (B7068 (3)), made from c224.end.mjs by c229.end.sed: the hold's read on the FILM tier ONCE, as readHold makes it, on the second copy alone, handed to the page by readHold's own route (DONNIE_MOUTHPAGE_FILM names the file where it is kept). Nothing is laid in the tree. The answer is kept to one file. No row, no bar.
if (process.env.C229_DRY === "1") { console.log("[c229] dry: the tool loaded; readHold is a " + typeof readHold + "; no vite, no browser, no page"); process.exit(0); }
{
  const o = process.env.C229_OUT;
  const list = [["second", process.env.C229_FILE]];
  if (!o || list.some((e) => !e[1] || !fs.existsSync(e[1]))) { console.log("[c229] no C229_OUT, or a file named is not there"); process.exit(3); }
  delete process.env.DONNIE_MOUTHPAGE_ROUGH;
  let failed = 0;
  for (const [name, file] of list) {
    const t0 = Date.now();
    try {
      process.env.DONNIE_MOUTHPAGE_FILM = file;
      const r = await readHold("film");
      fs.writeFileSync(o + "." + name + ".json", JSON.stringify({ tier: "film", name, file, head: r.head, ms: Date.now() - t0, hold: r.hold }));
      console.log("[c229] " + name + ", film tier, " + r.head + ": read in " + (Date.now() - t0) + " ms; loop points " + r.hold.loopPoints + "; shapes set " + r.hold.shapesSet + "; " + r.hold.pits.map((p) => p.side + ": point " + p.point + " at px " + p.at.join(", ") + ", box x " + p.box[0] + " to " + p.box[2] + ", y " + p.box[1] + " to " + p.box[3] + "; " + partsSaid(p.by) + "; dark px of the mouth's piece " + p.darkPiece).join(" | "));
    } catch (e) { failed++; console.log("[c229] " + name + ": FAILED after " + (Date.now() - t0) + " ms: " + String((e && e.stack) || e).slice(0, 800)); }
  }
  process.exit(failed ? 1 : 0);
}
