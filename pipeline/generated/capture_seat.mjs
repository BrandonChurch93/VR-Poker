#!/usr/bin/env node
// Seat and side stills of Sal in the real game scene, film or rough tier, with a body file of our choice.
//
//   node pipeline/generated/capture_seat.mjs --site <tree of the site> --men <folder holding assets/men/*.glb> --out <folder>
//        [--shots rest,sip3,...] [--tier film] [--size 2720x1530] [--cast-as-file] [--lines]
//
// --cast-as-file: a mesh whose node in the file carries extras.castShadow = false (three.js: userData.castShadow) is
//   taken out of the lamp's shadow pass HERE, after the page has loaded it. The game's loader as it stands lets every
//   mesh cast (src/scenes/sal/built/load.ts, not this unit's file); this flag shows what one line there would give.
//   The names are in capture.json (castOffAsTheFileAsks). Without the flag nothing is touched.
// --lines: after each still, the draws of Sal's body alone, by the method of the joiner's
//   pipeline/look/bench/whole_game_join1/drawlines.mjs (agent/whole-game): every other shape's layers.mask = 0, one
//   still as it stands and one with castShadow off on the body's meshes; main pass = the second, shadow pass = the
//   first minus the second. One sample's count from vrPoker.stats().
//
// The page is the built site of <site> (its dist/), served with <men> in front of <site>/public, so the body and
// head files the page asks for (assets/men/sal-body.<tier>.glb, sal-head.<tier>.glb) are the ones in <men>. No line
// of the game is changed. Light, grade, camera (`room.v1`), take, Sal's look at the player's eye, the rest face and
// the stand-in card fan are those of pipeline/look/bench/call239_body/render_seat.mjs on agent/blender-sal (the
// flow of Sal's Pass 26 capture); attachStandinFanInPage below is copied from that file unchanged.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const flag = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const site = resolve(flag("site", "/tmp/wt-sal")); const men = resolve(flag("men")); const outDir = resolve(flag("out"));
const castAsFile = process.argv.includes("--cast-as-file"); const wantLines = process.argv.includes("--lines");
const tier = flag("tier", "film"); const [W, H] = flag("size", "2720x1530").split("x").map(Number);
const { pngOf, now, seconds } = await import(resolve(site, "tools/lib/page.mjs"));
const { openSite } = await import(resolve(site, "tools/lib/frozen.mjs"));
const cfg = (await import(resolve(site, "tools/lib/paths.mjs"))).config();
const CARD_SPEC = JSON.parse(readFileSync(resolve(site, "pipeline/blender/sal/body.json"), "utf8")).stills.cards;
const seed = Number(flag("seed", cfg.seed)); const preset = "hand.before-draw";
const EYE = [0, 1.2, 0.9];
const REST_FACE = { sal_cigarClench: 1.0, mouthFrownLeft: 0.4, mouthFrownRight: 0.4, mouthShrugLower: 0.6 };

// the stills: seat = the player's eye (`room.v1`); side = a camera 1.85 m to his left, 0.1 m over his chest joint, aimed 0.2 m in front of it, 44 degrees (2.3 m stands inside the wall: black picture, MEASURED)
const MOMENTS = {
  rest: { clip: null, cards: true },
  plate: { clip: null, hideSal: true }, // the same seat still with Sal switched off: the background plate the outline widths are measured against
  sip3: { clip: "sal.action.sip.3", action: "sip", variant: 2, step: 24 },
  ask2: { clip: "sal.action.ask-for-cards.2", action: "ask for cards", variant: 1, step: 10 },
  deal3: { clip: "sal.action.deal.3", action: "deal", variant: 2, step: 19 },
  push3: { clip: "sal.action.push-the-pot.3", action: "push the pot", variant: 2, step: 5 },
  push2: { clip: "sal.action.push-the-pot.2", action: "push the pot", variant: 1, step: 5 },
};
const want = flag("shots", "rest,sip3,ask2,deal3,push3,push2,side.rest,side.sip3,side.deal3,side.push3").split(",");

function patchSalLookAtPlayer(takeText, m) {
  const o = JSON.parse(takeText); const tick0 = Number(o.startTick ?? 0);
  for (const entry of o.slices.men ?? []) {
    const s = entry[1]?.Sal; if (!s) continue;
    s.lookAt = "player"; s.lookPoint = [...EYE]; s.lookFromPoint = [...EYE]; s.lookFromEyes = [...EYE]; s.lookFromShoulders = [...EYE];
    if (m.action) { s.action = m.action; s.variant = m.variant; s.actionSince = tick0 - m.step * 4; s.actionUntil = tick0 + 10000; }
  }
  return JSON.stringify(o);
}

function attachStandinFanInPage(cardSpec) {
  let top = window.vrPokerWorld.bench.group;
  while (top.parent) top = top.parent;
  top.updateMatrixWorld(true);
  const sal = top.getObjectByName("sal.built");
  if (!sal) throw new Error("sal.built not found");

  const old = top.getObjectByName("call239_standin_cards");
  if (old && old.parent) old.parent.remove(old);

  const holdL = sal.getObjectByName("sal_hold_L");
  if (!holdL) throw new Error("sal_hold_L not found on sal.built");

  let sampleMesh = null;
  top.traverse((o) => {
    if (!sampleMesh && o.isMesh && !o.isSkinnedMesh && o.geometry && o.material && !Array.isArray(o.material)) {
      sampleMesh = o;
    }
  });
  const MeshCtor = sampleMesh.constructor;
  const GroupCtor = window.vrPokerWorld.bench.group.constructor;
  const GeoCtor = sampleMesh.geometry.constructor;
  const PosAttrCtor = sampleMesh.geometry.getAttribute("position").constructor;
  const Vec3Ctor = sampleMesh.position.constructor;

  function makeBoxGeo(sx, sy, sz) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const faces = [
      [[-hx,-hy, hz],[ hx,-hy, hz],[ hx, hy, hz],[-hx, hy, hz], [0,0,1]],
      [[ hx,-hy,-hz],[-hx,-hy,-hz],[-hx, hy,-hz],[ hx, hy,-hz], [0,0,-1]],
      [[ hx,-hy, hz],[ hx,-hy,-hz],[ hx, hy,-hz],[ hx, hy, hz], [1,0,0]],
      [[-hx,-hy,-hz],[-hx,-hy, hz],[-hx, hy, hz],[-hx, hy,-hz], [-1,0,0]],
      [[-hx, hy, hz],[ hx, hy, hz],[ hx, hy,-hz],[-hx, hy,-hz], [0,1,0]],
      [[-hx,-hy,-hz],[ hx,-hy,-hz],[ hx,-hy, hz],[-hx,-hy, hz], [0,-1,0]],
    ];
    const pos = [];
    const nrm = [];
    const idx = [];
    let vi = 0;
    for (const [p0, p1, p2, p3, n] of faces) {
      for (const p of [p0, p1, p2, p3]) {
        pos.push(p[0], p[1], p[2]);
        nrm.push(n[0], n[1], n[2]);
      }
      idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3);
      vi += 4;
    }
    const g = new GeoCtor();
    g.setAttribute("position", new PosAttrCtor(new Float32Array(pos), 3));
    g.setAttribute("normal", new PosAttrCtor(new Float32Array(nrm), 3));
    g.setIndex(idx);
    return g;
  }

  const cardMat = sampleMesh.material.clone();
  cardMat.name = "standin_card";
  cardMat.vertexColors = false;
  cardMat.map = null;
  cardMat.normalMap = null;
  cardMat.roughnessMap = null;
  cardMat.color.setRGB(cardSpec.colour[0], cardSpec.colour[1], cardSpec.colour[2]);
  cardMat.roughness = 0.78;
  cardMat.metalness = 0.0;
  cardMat.needsUpdate = true;

  const hWorld = new Vec3Ctor();
  holdL.getWorldPosition(hWorld);

  const fanGroup = new GroupCtor();
  fanGroup.name = "call239_standin_cards";
  top.add(fanGroup);

  const [wCard, hCard] = cardSpec.sizeM;
  const thick = 0.0014;
  for (let i = 0; i < cardSpec.fanDeg.length; i++) {
    const a = (cardSpec.fanDeg[i] * Math.PI) / 180;
    const pivX = hWorld.x + cardSpec.pivot[0];
    const pivY = hWorld.y + cardSpec.pivot[2];
    const pivZ = hWorld.z - cardSpec.pivot[1] + 0.0022 * i;
    const cx = pivX + Math.sin(a) * (hCard / 2);
    const cy = pivY + Math.cos(a) * (hCard / 2);
    const cz = pivZ;
    const card = new MeshCtor(makeBoxGeo(wCard, hCard, thick), cardMat);
    card.name = `standin_card_${i}`;
    card.position.set(cx, cy, cz);
    card.rotation.set(0, 0, -a);
    card.castShadow = true;
    card.receiveShadow = true;
    fanGroup.add(card);
  }
  top.updateMatrixWorld(true);
  return {
    holdLWorld: [
      Number(hWorld.x.toFixed(4)),
      Number(hWorld.y.toFixed(4)),
      Number(hWorld.z.toFixed(4)),
    ],
    cardsAdded: cardSpec.fanDeg.length,
  };
}

const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
mkdirSync(outDir, { recursive: true });
const started = now();
const git = (dir, a) => execSync(`git -C ${JSON.stringify(dir)} ${a}`, { encoding: "utf8" }).trim();
const here = dirname(fileURLToPath(import.meta.url));
const meta = { code: { commit: git(here, "rev-parse HEAD"), uncommittedChanges: git(here, "status --short") || "none" }, siteTree: { commit: git(site, "rev-parse HEAD"), changedTrackedFiles: git(site, "status --short --untracked-files=no") || "none" },
  site, men, tier, castAsFile, size: [W, H], seed, preset, eye: EYE, restFace: REST_FACE,
  files: Object.fromEntries(["body", "head"].map((k) => [k, { path: `assets/men/sal-${k}.${tier}.glb`, sha256: sha(resolve(men, `assets/men/sal-${k}.${tier}.glb`)) }])), stills: {} };
const { page, close, consoleLines } = await openSite(resolve(site, "dist"), { width: W, height: H, tier, seed, from: site, query: { preset, bench: "men", lamp: "1", sal: "built" }, beside: [men, resolve(site, "public")] });
try {
  const baseText = await page.evaluate(async ({ preset, seed }) => (await window.vrPoker.makeTake({ preset, seed })).text, { preset, seed });
  let hooked = false;
  for (const key of want) {
    const side = key.startsWith("side."); const m = MOMENTS[side ? key.slice(5) : key]; const t0 = now();
    await page.evaluate(() => { let top = window.vrPokerWorld.bench.group; while (top.parent) top = top.parent; const old = top.getObjectByName("call239_standin_cards"); if (old && old.parent) old.parent.remove(old); });
    await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText, m));
    await page.evaluate(() => window.vrPoker.still("room.v1", 0));
    const info = await page.evaluate(({ weights, hooked, castAsFile }) => {
      let top = window.vrPokerWorld.bench.group; while (top.parent) top = top.parent; top.updateMatrixWorld(true);
      const sal = top.getObjectByName("sal.built"); if (!sal) throw new Error("sal.built not found in scene");
      let headMesh = null, headTris = 0, bodyTris = 0; const meshes = {}; const castOff = []; const askedOff = [];
      sal.traverse((o) => {
        if (!o.isMesh) return;
        if (o.userData && o.userData.castShadow === false) { askedOff.push(o.name); if (castAsFile) { o.castShadow = false; castOff.push(o.name); } } const g = o.geometry; const tris = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
        if (o.morphTargetDictionary && o.morphTargetInfluences) { headMesh = o; headTris += tris; } else {
          // which images the page bound to this mesh (not what the file names: what the page's own material holds when the still is drawn)
          const mt = o.material || {}; const bound = {};
          for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"]) {
            const t = mt[k]; bound[k] = t ? { name: t.name || null, px: t.image ? [t.image.width ?? null, t.image.height ?? null] : null, colorSpace: t.colorSpace ?? null, flipY: t.flipY, uvSet: t.channel ?? 0 } : null;
          }
          bodyTris += tris; meshes[o.name] = { tris, material: mt.name, materialType: mt.type ?? null, bound, roughness: mt.roughness ?? null, metalness: mt.metalness ?? null, color: mt.color ? "#" + mt.color.getHexString() : null,
            normalScale: mt.normalScale ? mt.normalScale.toArray() : null, aoMapIntensity: mt.aoMapIntensity ?? null, envMapIntensity: mt.envMapIntensity ?? null, side: mt.side ?? null, castShadow: o.castShadow, receiveShadow: o.receiveShadow, visible: o.visible };
        }
      });
      if (headMesh && !hooked) {
        const before = headMesh.onBeforeRender;
        headMesh.onBeforeRender = function (...given) {
          const dict = headMesh.morphTargetDictionary, inf = headMesh.morphTargetInfluences;
          if (dict && inf) { inf.fill(0); for (const [k, v] of Object.entries(weights)) if (k in dict) inf[dict[k]] = v; }
          return before ? before.apply(this, given) : undefined;
        };
      }
      const P = (n) => { const o = sal.getObjectByName(n); return o ? o.getWorldPosition(sal.position.clone()).toArray().map((x) => Number(x.toFixed(4))) : null; };
      return { headTris, bodyTris, meshes, fileAsksNoShadowOf: askedOff, castOffAsTheFileAsks: castOff, holdLWorld: P("sal_hold_L"), holdRWorld: P("sal_hold_R"), chestWorld: P("chest"), headMountWorld: P("sal_head_mount"), salWorld: sal.getWorldPosition(sal.position.clone()).toArray() };
    }, { weights: REST_FACE, hooked, castAsFile });
    hooked = true;
    if (m.cards) await page.evaluate(attachStandinFanInPage, CARD_SPEC);
    const c = info.chestWorld; const cam = side ? { place: [c[0] + 1.85, c[1] + 0.1, c[2] + 0.2], aim: [c[0], c[1] + 0.1, c[2] + 0.2], fov: 44 } : null;
    const { dataUrl, stats, hidden } = await page.evaluate(async ({ cam, hideSal }) => {
      // side stills only: the stand-in man on Sal's left and the guide lines, which stand between the side camera and Sal,
      // are switched off for this one still and on again after it; the names are recorded. Room, table and light stay.
      let top = window.vrPokerWorld.bench.group; while (top.parent) top = top.parent; top.updateMatrixWorld(true);
      const sal = top.getObjectByName("sal.built"); const off = [];
      if (cam) top.traverse((o) => {
        if (!o.isMesh || !o.visible || !o.geometry) return; let a = o; while (a) { if (a === sal) return; a = a.parent; }
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const p = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
        let b = o; while (b && !b.name) b = b.parent; const n = b ? b.name : "";
        if (/^(donnie|vince|player)\b|reach line/i.test(n) && p.x > cam.aim[0] + 0.4 && p.x < cam.place[0] + 0.3 && Math.abs(p.z - cam.aim[2]) < 1.1) { o.visible = false; off.push(o); }
      });
      window.vrPoker.setCamera(cam ? cam.place : null, cam ? cam.aim : undefined, cam ? cam.fov : undefined);
      if (hideSal) sal.visible = false;
      const dataUrl = await window.vrPoker.still("room.v1", 0); const stats = window.vrPoker.stats(); sal.visible = true;
      const nameOf = (o) => { let a = o; while (a && !a.name) a = a.parent; return a ? a.name : "(no name)"; };
      const hidden = {}; for (const o of off) { o.visible = true; const n = nameOf(o); hidden[n] = (hidden[n] ?? 0) + 1; }
      return { dataUrl, stats, hidden };
    }, { cam, hideSal: !!m.hideSal });
    const file = `${key}.${tier}.png`; writeFileSync(resolve(outDir, file), pngOf(dataUrl));
    const bodyLine = !wantLines ? null : await page.evaluate(async () => {
      let top = window.vrPokerWorld.bench.group; while (top.parent) top = top.parent;
      const sal = top.getObjectByName("sal.built"); const all = []; const mine = [];
      top.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) all.push(o); });
      sal.traverse((o) => { if (o.isSkinnedMesh && !(o.morphTargetDictionary && o.morphTargetInfluences)) mine.push(o); });
      const masks = all.map((o) => o.layers.mask); const casts = mine.map((o) => o.castShadow);
      const count = async () => { await window.vrPoker.still("room.v1", 0); const st = window.vrPoker.stats().perSample; return { draws: Math.round(st.calls), triangles: Math.round(st.triangles) }; };
      const whole = await count();
      all.forEach((o) => { if (!mine.includes(o)) o.layers.mask = 0; });
      const alone = await count();
      mine.forEach((o) => { o.castShadow = false; });
      const noShadow = await count();
      mine.forEach((o, i) => { o.castShadow = casts[i]; }); all.forEach((o, i) => { o.layers.mask = masks[i]; });
      await window.vrPoker.still("room.v1", 0);
      const tris = (o) => (o.geometry.index ? o.geometry.index.count : o.geometry.getAttribute("position").count) / 3;
      return { method: "as drawlines.mjs on agent/whole-game: the body's skinned meshes drawn alone by layers (every other shape's mask 0), once as they stand and once with castShadow off; one sample",
        meshes: mine.map((o, i) => ({ name: o.name, triangles: tris(o), castsShadow: casts[i] })), wholeFrame: whole,
        draws: alone.draws, inMainPass: noShadow.draws, inShadowPass: alone.draws - noShadow.draws, trianglesDrawnAlone: alone.triangles, trianglesInMainPass: noShadow.triangles, trianglesInItsMeshes: mine.reduce((n, o) => n + tris(o), 0) };
    });
    meta.stills[key] = { file, clip: m.clip, action: m.action ?? null, variant: m.variant ?? null, step: m.step ?? null, camera: cam ?? "room.v1 (the player's eye)", draws: stats.perSample.calls, triangles: stats.perSample.triangles ?? null, stats: stats.perSample, sceneInfo: info, bodyLine, hiddenForThisStill: hidden, seconds: Number(seconds(t0).toFixed(1)) };
    if (bodyLine) console.log(`  body alone: ${bodyLine.draws} draws = ${bodyLine.inMainPass} in the main pass + ${bodyLine.inShadowPass} in the lamp's shadow pass; ${bodyLine.trianglesInItsMeshes} triangles in ${bodyLine.meshes.length} meshes${info.castOffAsTheFileAsks.length ? `; castShadow switched off here as the file asks on: ${info.castOffAsTheFileAsks.join(", ")}` : info.fileAsksNoShadowOf.length ? `; the file asks no shadow of ${info.fileAsksNoShadowOf.join(", ")}, not applied` : ""}`);
    console.log(`  ${file}: body ${info.bodyTris} tris, head ${info.headTris} tris, draws ${stats.perSample.calls} (${seconds(t0).toFixed(1)}s)`);
  }
  meta.pageErrors = consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-6);
  for (const l of meta.pageErrors) console.log("  page " + l);
} finally { await close(); }
meta.totalSeconds = Number(seconds(started).toFixed(1));
writeFileSync(resolve(outDir, "capture.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`Done in ${meta.totalSeconds}s -> ${outDir}`);
