#!/usr/bin/env node
// Call 239 (M147) Sal body seat capture runner.
// Renders built Sal (head + body) in the real Three.js game scene (L3 men's light,
// ZERO light overrides) from the player's seat (`room.v1`), WITH Sal's stand-in card fan
// in his left hand (`body.json stills.cards`) for the rest shot, plus seat stills of
// `sal.action.sip.3` (worst step 9) and `sal.action.ask-for-cards.2` (worst step 10).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { args, formatOf, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { openSite } from "../../../../tools/lib/frozen.mjs";
import { config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tiers = a.flag("tiers", "film").split(",");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "0"));
const siteDir = resolve(a.flag("from", "/tmp/wt-site"));
const outDir = resolve(a.flag("out", "pipeline/look/bench/call239_body"));
const seatFmt = formatOf(a.flag("seat", "2720x1530"), cfg);
const withCards = a.flag("cards", "1") !== "0";
const doWorst = a.flag("worst", "1") !== "0";

const bodySpec = JSON.parse(readFileSync(resolve("pipeline/blender/sal/body.json"), "utf8"));
const CARD_SPEC = bodySpec.stills.cards;

const EYE = [0, 1.2, 0.9];
const REST_FACE = {
  sal_cigarClench: 1.0,
  mouthFrownLeft: 0.4,
  mouthFrownRight: 0.4,
  mouthShrugLower: 0.6,
};

function patchSalLookAtPlayer(takeText, forceAction = null, actionStep = 0, variant = 0) {
  const o = JSON.parse(takeText);
  const tick0 = Number(o.startTick ?? 0);
  for (const entry of o.slices.men ?? []) {
    const s = entry[1]?.Sal;
    if (!s) continue;
    s.lookAt = "player";
    s.lookPoint = [...EYE];
    s.lookFromPoint = [...EYE];
    s.lookFromEyes = [...EYE];
    s.lookFromShoulders = [...EYE];
    if (forceAction) {
      s.action = forceAction;
      s.variant = variant;
      s.actionSince = tick0 - actionStep * 4;
      s.actionUntil = tick0 + 10000;
    }
  }
  return JSON.stringify(o);
}

mkdirSync(outDir, { recursive: true });
const started = now();
const sha256File = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
let codeCommit = "unknown";
let codeClean = false;
try {
  codeCommit = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  codeClean = execSync("git status --porcelain", { encoding: "utf8" }).trim() === "";
} catch {}
let siteCommit = "unknown";
let siteClean = false;
try {
  siteCommit = execSync("git rev-parse HEAD", { cwd: siteDir, encoding: "utf8" }).trim();
  siteClean = execSync("git status --porcelain", { cwd: siteDir, encoding: "utf8" }).trim() === "";
} catch {}
let lookBlobSha = "unknown";
try {
  lookBlobSha = execSync("git hash-object config/look.json", { encoding: "utf8" }).trim();
} catch {}
const recordPath = resolve("out/work/sal/record.seated.film.json");
let buildRecord = null;
try {
  buildRecord = JSON.parse(readFileSync(recordPath, "utf8"));
} catch {}
const perfByName = new Map((buildRecord?.actions?.performances ?? []).map((p) => [p.name, p]));
const headPath = resolve(siteDir, "dist/assets/men/sal-head.film.glb");
const bodyPath = resolve(siteDir, "dist/assets/men/sal-body.film.glb");
const meta = {
  codeCommit,
  codeClean,
  siteDir,
  siteCommit,
  siteClean,
  headFile: { path: "assets/men/sal-head.film.glb", sha256: sha256File(headPath) },
  bodyFile: { path: "assets/men/sal-body.film.glb", sha256: sha256File(bodyPath) },
  table: {
    layoutSource: "src/scenes/table/layout.ts",
    tableDiameterM: cfg.seat.tableDiameterM,
    tableHeightM: cfg.seat.tableHeightM,
    railTopZ: 0.752,
    feltRadiusM: 0.517,
  },
  lightConfig: {
    file: "config/look.json",
    blobSha: lookBlobSha,
    grade: "G3",
    note: "main Join 37 config/look.json + G3 grade with no light overrides",
  },
  tiers: {},
  worstStills: {},
};

const openBuiltPage = (opts) =>
  openSite(resolve(siteDir, "dist"), { ...opts, beside: [resolve(siteDir, "public")] });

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

for (const tier of tiers) {
  console.log(`\n=== TIER: ${tier} ===`);
  const { page, close, consoleLines } = await openBuiltPage({
    width: seatFmt.width,
    height: seatFmt.height,
    tier,
    seed,
    from: siteDir,
    query: { preset, bench: "men", lamp: "1", sal: "built" },
  });
  try {
    const baseText = await page.evaluate(
      async ({ preset, seed }) => (await window.vrPoker.makeTake({ preset, seed })).text,
      { preset, seed },
    );
    await page.evaluate((text) => window.vrPoker.loadTake(text), patchSalLookAtPlayer(baseText));
    await page.evaluate((f) => window.vrPoker.still("room.v1", f), frame);

    const info = await page.evaluate((weights) => {
      let top = window.vrPokerWorld.bench.group;
      while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);
      const sal = top.getObjectByName("sal.built");
      if (!sal) throw new Error("sal.built not found in scene");

      let headMesh = null;
      let headTris = 0;
      let bodyTris = 0;
      const isUnderHeadMount = (obj) => {
        let cur = obj;
        while (cur && cur !== sal) {
          if (cur.name === "sal_head_mount") return true;
          cur = cur.parent;
        }
        return false;
      };
      sal.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry;
        const tris = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
        if (o.morphTargetDictionary && o.morphTargetInfluences) {
          headMesh = o;
          headTris += tris;
        } else if (isUnderHeadMount(o)) {
          headTris += tris;
        } else {
          bodyTris += tris;
        }
      });
      if (headMesh) {
        const before = headMesh.onBeforeRender;
        headMesh.onBeforeRender = function (...given) {
          const dict = headMesh.morphTargetDictionary;
          const inf = headMesh.morphTargetInfluences;
          if (dict && inf) {
            inf.fill(0);
            for (const [k, v] of Object.entries(weights)) {
              if (k in dict) inf[dict[k]] = v;
            }
          }
          return before ? before.apply(this, given) : undefined;
        };
      }
      const holdL = sal.getObjectByName("sal_hold_L");
      const holdR = sal.getObjectByName("sal_hold_R");
      const vL = holdL ? holdL.getWorldPosition(sal.position.clone()).toArray().map((x) => Number(x.toFixed(4))) : null;
      const vR = holdR ? holdR.getWorldPosition(sal.position.clone()).toArray().map((x) => Number(x.toFixed(4))) : null;
      return { headTris, bodyTris, holdLWorld: vL, holdRWorld: vR };
    }, REST_FACE);

    let cardInfo = null;
    if (withCards) {
      cardInfo = await page.evaluate(attachStandinFanInPage, CARD_SPEC);
    }

    const t0 = now();
    const { dataUrl, stats } = await page.evaluate(async (f) => {
      window.vrPoker.setCamera(null);
      const dataUrl = await window.vrPoker.still("room.v1", f);
      return { dataUrl, stats: window.vrPoker.stats() };
    }, frame);
    const file = resolve(outDir, `v1_rest.${tier}.png`);
    writeFileSync(file, pngOf(dataUrl));
    meta.tiers[tier] = {
      file: `v1_rest.${tier}.png`,
      draws: stats.perSample.calls,
      sceneInfo: info,
      standinCards: cardInfo,
    };
    console.log(
      `  v1_rest.${tier}.png: headTris=${info.headTris}, bodyTris=${info.bodyTris}, holdL=${JSON.stringify(info.holdLWorld)}, holdR=${JSON.stringify(info.holdRWorld)}, cards=${cardInfo ? cardInfo.cardsAdded : 0} (${seconds(t0).toFixed(1)}s)`,
    );

    if (doWorst && tier === "film") {
      // M162 pt 8(a)-(b): read exact worst steps dynamically from record.seated.film.json
      const sip3Rec = perfByName.get("sal.action.sip.3");
      const ask2Rec = perfByName.get("sal.action.ask-for-cards.2");
      const deal3Rec = perfByName.get("sal.action.deal.3");
      const push3Rec = perfByName.get("sal.action.push-the-pot.3");
      const push2Rec = perfByName.get("sal.action.push-the-pot.2");
      const sip3Step = sip3Rec?.upperSleeveDeepestStep ?? 24;
      const ask2Step = ask2Rec?.upperSleeveDeepestStep ?? 10;
      const deal3LR = deal3Rec?.touch?.["hand L in hand R"];
      const deal3RL = deal3Rec?.touch?.["hand R in hand L"];
      const deal3Step =
        (deal3RL && (!deal3LR || deal3RL[0] >= deal3LR[0]) ? deal3RL[3] : deal3LR?.[3]) ??
        deal3Rec?.upperSleeveDeepestStep ??
        19;
      const push3Step = push3Rec?.upperSleeveDeepestStep ?? 5;
      const push2Step = push2Rec?.upperSleeveDeepestStep ?? 5;
      const worstSpecs = [
        {
          key: "sip3_worst",
          action: "sip",
          variant: 2,
          step: sip3Step,
          clip: "sal.action.sip.3",
          label: `sal.action.sip.3 step ${sip3Step} (upperSleeveDeepestStep)`,
          cards: false,
        },
        {
          key: "ask2_worst",
          action: "ask for cards",
          variant: 1,
          step: ask2Step,
          clip: "sal.action.ask-for-cards.2",
          label: `sal.action.ask-for-cards.2 step ${ask2Step} (upperSleeveDeepestStep)`,
          cards: false,
        },
        {
          key: "deal3_worst",
          action: "deal",
          variant: 2,
          step: deal3Step,
          clip: "sal.action.deal.3",
          label: `sal.action.deal.3 step ${deal3Step} (hand-in-hand worst step)`,
          cards: false,
        },
        {
          key: "push3_worst",
          action: "push the pot",
          variant: 2,
          step: push3Step,
          clip: "sal.action.push-the-pot.3",
          label: `sal.action.push-the-pot.3 step ${push3Step} (worst step)`,
          cards: false,
        },
        {
          key: "push2_worst",
          action: "push the pot",
          variant: 1,
          step: push2Step,
          clip: "sal.action.push-the-pot.2",
          label: `sal.action.push-the-pot.2 step ${push2Step} (worst step)`,
          cards: false,
        },
      ];
      for (const act of worstSpecs) {
        await page.evaluate(() => {
          let top = window.vrPokerWorld.bench.group;
          while (top.parent) top = top.parent;
          const old = top.getObjectByName("call239_standin_cards");
          if (old && old.parent) old.parent.remove(old);
        });
        await page.evaluate(
          (text) => window.vrPoker.loadTake(text),
          patchSalLookAtPlayer(baseText, act.action, act.step, act.variant),
        );
        const tAct = now();
        await page.evaluate(() => window.vrPoker.still("room.v1", 0));
        if (act.cards) {
          await page.evaluate(attachStandinFanInPage, CARD_SPEC);
        }
        const actDataUrl = await page.evaluate(async () => {
          window.vrPoker.setCamera(null);
          return await window.vrPoker.still("room.v1", 0);
        });
        const actFile = resolve(outDir, `${act.key}.film.png`);
        writeFileSync(actFile, pngOf(actDataUrl));
        meta.worstStills[act.key] = {
          clip: act.clip,
          action: act.action,
          variant: act.variant,
          step: act.step,
          label: act.label,
          file: `${act.key}.film.png`,
        };
        console.log(`  ${act.key}.film.png (${act.label}, ${seconds(tAct).toFixed(1)}s)`);
      }
    }

    for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-4)) {
      console.log("  page " + l);
    }
  } finally {
    await close();
  }
}

meta.totalSeconds = Number(seconds(started).toFixed(1));
writeFileSync(resolve(outDir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
console.log(`\nDone in ${meta.totalSeconds}s -> ${outDir}`);
