import { beforeAll, describe, expect, it } from "vitest";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";
import { captionSize } from "../src/ui/cards";
import { eyesView, rectOfBox, rectOfPlacement, stillInView, turn, viewRect, type Box, type Rect } from "../src/ui/placer";
import { captionRows, faceBox, menHandsAndFansBoxes, trialEPlayerObstacles } from "../src/ui/system";

const W = 1280;
const H = 720;

const toPxRect = (r: Rect, b: Rect) => ({
  x0: Math.round(((r.x0 - b.x0) / (b.x1 - b.x0)) * W),
  x1: Math.round(((r.x1 - b.x0) / (b.x1 - b.x0)) * W),
  y0: Math.round(((b.y1 - r.y1) / (b.y1 - b.y0)) * H),
  y1: Math.round(((b.y1 - r.y0) / (b.y1 - b.y0)) * H),
});

const sharedPx = (a: { x0: number; y0: number; x1: number; y1: number }, b: { x0: number; y0: number; x1: number; y1: number }) =>
  Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

const sumBoxesPx = (cp: { x0: number; y0: number; x1: number; y1: number }, boxes: Box[], view: ReturnType<typeof eyesView>, bounds: Rect): number => {
  let px = 0;
  for (const b of boxes) {
    const r = rectOfBox(view, b);
    if (r) px += sharedPx(cp, toPxRect(r, bounds));
  }
  return px;
};

const playerCardsBoxLocal = (world: ReturnType<typeof worldAt>): Box | null => {
  const cards = world.things.list.filter((t) => t.kind === "card" && t.owner === "You" && t.where === "hand");
  if (cards.length === 0) return null;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const c of cards) {
    const pad = 0.055;
    if (c.p[0] - pad < x0) x0 = c.p[0] - pad;
    if (c.p[1] - pad < y0) y0 = c.p[1] - pad;
    if (c.p[2] - pad < z0) z0 = c.p[2] - pad;
    if (c.p[0] + pad > x1) x1 = c.p[0] + pad;
    if (c.p[1] + pad > y1) y1 = c.p[1] + pad;
    if (c.p[2] + pad > z1) z1 = c.p[2] + pad;
  }
  return { min: [x0, y0, z0], max: [x1, y1, z1] };
};

/**
 * True if the segment from `eye` to point `pt` is occluded by the solid table/rail cylinder
 * (radius TABLE.radius + 0.015, top plane y = TABLE.feltY + TABLE.railRise + 0.015).
 */
const pointHiddenByTableOrRail = (eye: Vec3, pt: Vec3): boolean => {
  const topY = TABLE.feltY + TABLE.railRise + 0.015;
  const R = TABLE.radius + 0.015;
  const dx = pt[0] - eye[0];
  const dy = pt[1] - eye[1];
  const dz = pt[2] - eye[2];
  // 1. Intersection with top disc y = topY
  if (pt[1] < topY && Math.abs(dy) > 1e-6) {
    const t = (topY - eye[1]) / dy;
    if (t > 0 && t < 1) {
      const ix = eye[0] + t * dx;
      const iz = eye[2] + t * dz;
      if (ix * ix + iz * iz <= R * R) return true;
    }
  }
  // 2. Intersection with side cylinder x^2 + z^2 = R^2 below topY
  const a = dx * dx + dz * dz;
  if (a > 1e-9) {
    const b = 2 * (eye[0] * dx + eye[2] * dz);
    const c = eye[0] * eye[0] + eye[2] * eye[2] - R * R;
    const disc = b * b - 4 * a * c;
    if (disc >= 0) {
      const s = Math.sqrt(disc);
      for (const t of [(-b - s) / (2 * a), (-b + s) / (2 * a)]) {
        if (t > 0 && t < 1) {
          const iy = eye[1] + t * dy;
          if (iy <= topY) return true;
        }
      }
    }
  }
  // 3. Point itself inside the table/rail cylinder
  if (pt[1] <= topY && pt[0] * pt[0] + pt[2] * pt[2] <= R * R) return true;
  return false;
};

const plateHiddenByTableOrRail = (eye: Vec3, place: { p: Vec3; q: [number, number, number, number]; widthM: number; heightM: number }): boolean => {
  const right = turn([1, 0, 0], place.q);
  const up = turn([0, 1, 0], place.q);
  const hw = place.widthM / 2;
  const hh = place.heightM / 2;
  for (const sx of [-1, 0, 1]) {
    for (const sy of [-1, 0, 1]) {
      const pt: Vec3 = [
        place.p[0] + right[0] * sx * hw + up[0] * sy * hh,
        place.p[1] + right[1] * sx * hw + up[1] * sy * hh,
        place.p[2] + right[2] * sx * hw + up[2] * sy * hh,
      ];
      if (pointHiddenByTableOrRail(eye, pt)) return true;
    }
  }
  return false;
};

function scanSeed(seed: number) {
  const take = makeWorldTake({ preset: "hand.whole", seed });
  let capFrames = 0;
  let first3Hit = 0;
  let faceHit = 0;
  let cardsHit = 0;
  let reachHit = 0;
  let menHandsHit = 0;
  let restHit = 0;
  let hiddenFrames = 0;
  let firstHiddenFrame = -1;
  let minCornerDeg = Infinity;
  let maxLinesSeen = 0;
  let withinLineInViewMoves = 0;
  let withinLineOutOfViewMoves = 0;
  type CapPlace = NonNullable<ReturnType<typeof worldAt>["ui"]["captions"][number]["place"]>;
  const firstLinePlace = new Map<string, { place: CapPlace; moved: boolean; everOut: boolean }>();
  const lastPlaceBySpeaker = new Map<string, { place: CapPlace; lineKey: string }>();
  const sameSpeakerChecks = new Map<
    string,
    { prevPlace: CapPlace; curWidthM: number; curHeightM: number; movedDeg: number; prevFreeOverLine: boolean }
  >();
  let speakerChangeTotal = 0;
  let speakerChangeMoved = 0;
  const speakerChangeDegs: number[] = [];
  let sameSpeakerTotal = 0;
  let sameSpeakerMoved = 0;
  const sameSpeakerDegs: number[] = [];
  let lastLineSpeaker: string | null = null;
  let lastLineDir: { x: number; y: number } | null = null;
  const seenLines = new Set<string>();

  for (let f = 1; f <= 3420; f++) {
    const w = worldAt(take, f * 2);
    if (w.ui.captions.length === 0) continue;
    capFrames++;
    const view = eyesView(w.hands.head, config);
    const bounds = viewRect(view);
    const drawn = { ...w, tick: w.tick + 1 };
    const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(drawn, config);
    const cardsBox = playerCardsBoxLocal(drawn);
    const tier1Boxes = cardsBox ? [cardsBox, ...cardsHandObstacles] : cardsHandObstacles;
    const faceBoxes = (["Sal", "Vince", "Donnie"] as const).map((m) => faceBox(drawn, m, config));
    const menHandBoxes = menHandsAndFansBoxes(drawn, config);

    let fPx = 0, cPx = 0, rPx = 0, mPx = 0, restPx = 0;
    let hidden = false;
    for (const cap of w.ui.captions) {
      const rows = captionRows(cap);
      if (rows.length > maxLinesSeen) maxLinesSeen = rows.length;
      if (!cap.place) continue;
      const sz = captionSize(rows, config);
      const capM = cap.place.heightM / sz.heightCaps;
      const dist = Math.hypot(cap.place.p[0] - view.eye[0], cap.place.p[1] - view.eye[1], cap.place.p[2] - view.eye[2]);
      const cornerDist = Math.hypot(dist, cap.place.widthM / 2, cap.place.heightM / 2);
      const cornerDeg = (2 * Math.atan(capM / 2 / cornerDist) * 180) / Math.PI;
      if (cornerDeg < minCornerDeg) minCornerDeg = cornerDeg;
      if (plateHiddenByTableOrRail(view.eye, cap.place)) hidden = true;

      const cr = rectOfPlacement(view, cap.place);
      if (!cr) continue;
      const cx = (cr.x0 + cr.x1) / 2;
      const cy = (cr.y0 + cr.y1) / 2;
      const lineKey = `${cap.lineId}@${cap.fromTick}`;
      if (!seenLines.has(lineKey)) {
        seenLines.add(lineKey);
        if (lastLineDir && lastLineSpeaker !== null) {
          const ax = Math.atan(cx) - Math.atan(lastLineDir.x);
          const ay = Math.atan(cy) - Math.atan(lastLineDir.y);
          const deg = (Math.hypot(ax, ay) * 180) / Math.PI;
          if (lastLineSpeaker !== cap.speaker) {
            speakerChangeTotal++;
            speakerChangeDegs.push(deg);
            if (deg > 1.0) speakerChangeMoved++;
          } else {
            sameSpeakerTotal++;
            sameSpeakerDegs.push(deg);
            if (deg > 1.0) sameSpeakerMoved++;
          }
        }
        const prevSpk = lastPlaceBySpeaker.get(cap.speaker);
        if (prevSpk && prevSpk.lineKey !== lineKey) {
          const prevR = rectOfPlacement(view, prevSpk.place);
          let movedDeg = 0;
          if (prevR) {
            const pcx = (prevR.x0 + prevR.x1) / 2;
            const pcy = (prevR.y0 + prevR.y1) / 2;
            movedDeg = (Math.hypot(Math.atan(cx) - Math.atan(pcx), Math.atan(cy) - Math.atan(pcy)) * 180) / Math.PI;
          }
          const distCur = Math.hypot(cap.place.p[0] - view.eye[0], cap.place.p[1] - view.eye[1], cap.place.p[2] - view.eye[2]);
          const distPrev = Math.hypot(
            prevSpk.place.p[0] - view.eye[0],
            prevSpk.place.p[1] - view.eye[1],
            prevSpk.place.p[2] - view.eye[2],
          );
          const sizeScale = distCur > 1e-4 ? distPrev / distCur : 1;
          sameSpeakerChecks.set(lineKey, {
            prevPlace: prevSpk.place,
            curWidthM: cap.place.widthM * sizeScale,
            curHeightM: cap.place.heightM * sizeScale,
            movedDeg,
            prevFreeOverLine: prevR !== null,
          });
        }
        lastLineSpeaker = cap.speaker;
        lastLineDir = { x: cx, y: cy };
      }
      lastPlaceBySpeaker.set(cap.speaker, { place: cap.place, lineKey });
      const spkChk = sameSpeakerChecks.get(lineKey);
      if (spkChk && spkChk.prevFreeOverLine) {
        const testPlace: CapPlace = { ...spkChk.prevPlace, widthM: spkChk.curWidthM, heightM: spkChk.curHeightM };
        const pr = rectOfPlacement(view, testPlace);
        if (!pr || !stillInView(view, testPlace) || plateHiddenByTableOrRail(view.eye, testPlace)) {
          spkChk.prevFreeOverLine = false;
        } else {
          const pp = toPxRect(pr, bounds);
          const hit =
            sumBoxesPx(pp, faceBoxes, view, bounds) +
            sumBoxesPx(pp, tier1Boxes, view, bounds) +
            sumBoxesPx(pp, reachObstacles, view, bounds) +
            sumBoxesPx(pp, menHandBoxes, view, bounds) +
            sumBoxesPx(pp, restObstacles, view, bounds);
          if (hit > 0) spkChk.prevFreeOverLine = false;
        }
      }
      let rec = firstLinePlace.get(lineKey);
      if (!rec) {
        rec = { place: cap.place, moved: false, everOut: false };
        firstLinePlace.set(lineKey, rec);
      } else {
        if (!stillInView(view, rec.place)) rec.everOut = true;
        const dp = Math.hypot(cap.place.p[0] - rec.place.p[0], cap.place.p[1] - rec.place.p[1], cap.place.p[2] - rec.place.p[2]);
        if (dp > 0.002 && !rec.moved) {
          rec.moved = true;
          if (rec.everOut) withinLineOutOfViewMoves++;
          else withinLineInViewMoves++;
        }
      }
      const cp = toPxRect(cr, bounds);
      fPx += sumBoxesPx(cp, faceBoxes, view, bounds);
      cPx += sumBoxesPx(cp, tier1Boxes, view, bounds);
      rPx += sumBoxesPx(cp, reachObstacles, view, bounds);
      mPx += sumBoxesPx(cp, menHandBoxes, view, bounds);
      restPx += sumBoxesPx(cp, restObstacles, view, bounds);
    }
    if (fPx > 0) faceHit++;
    if (cPx > 0) cardsHit++;
    if (rPx > 0) reachHit++;
    if (fPx > 0 || cPx > 0 || rPx > 0) first3Hit++;
    if (mPx > 0) menHandsHit++;
    if (restPx > 0) restHit++;
    if (hidden) {
      hiddenFrames++;
      if (firstHiddenFrame < 0) firstHiddenFrame = f;
    }
  }
  let sameSpeakerMovedWhenFree = 0;
  for (const chk of sameSpeakerChecks.values()) {
    if (chk.prevFreeOverLine && chk.movedDeg > 1.0) sameSpeakerMovedWhenFree++;
  }
  const pctOf = (arr: number[], p: number) => {
    if (arr.length === 0) return 0;
    const s = [...arr].sort((a, b) => a - b);
    return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2);
  };
  return {
    seed,
    capFrames,
    first3Hit,
    faceHit,
    cardsHit,
    reachHit,
    menHandsHit,
    restHit,
    hiddenFrames,
    firstHiddenFrame,
    minCornerDeg,
    maxLinesSeen,
    linesTotal: seenLines.size,
    withinLineInViewMoves,
    withinLineOutOfViewMoves,
    speakerChangeTotal,
    speakerChangeMoved,
    speakerChangeP50Deg: pctOf(speakerChangeDegs, 0.5),
    speakerChangeMaxDeg: pctOf(speakerChangeDegs, 1.0),
    sameSpeakerTotal,
    sameSpeakerMoved,
    sameSpeakerMaxDeg: pctOf(sameSpeakerDegs, 1.0),
    sameSpeakerMovedWhenFree,
  };
}

describe("B1677 (3) & B1710 Trial E caption bars on hand.whole seeds 1987 and 2", () => {
  let s1987: ReturnType<typeof scanSeed>;
  let s2: ReturnType<typeof scanSeed>;

  beforeAll(async () => {
    await readTheList();
    s1987 = scanSeed(1987);
    s2 = scanSeed(2);
  }, 60000);

  it("first three hit kinds together < 100 frames on both seeds (0 face hits)", () => {
    console.log("MEASURED Trial E s1987:", s1987);
    console.log("MEASURED Trial E s2:", s2);
    expect(s1987.faceHit).toBe(0);
    expect(s2.faceHit).toBe(0);
    expect(s1987.first3Hit).toBeLessThan(100);
    expect(s2.first3Hit).toBeLessThan(100);
  });

  it("capitals stand >= 1.0 degree at the seat across every caption frame on both seeds", () => {
    expect(s1987.minCornerDeg).toBeGreaterThanOrEqual(1.0);
    expect(s2.minCornerDeg).toBeGreaterThanOrEqual(1.0);
  });

  it("0 frames with any px of the plate hidden by the table or the rail on both seeds", () => {
    expect(s1987.hiddenFrames).toBe(0);
    expect(s2.hiddenFrames).toBe(0);
  });

  it("two lines at most in every caption plate on both seeds", () => {
    expect(s1987.maxLinesSeen).toBeLessThanOrEqual(2);
    expect(s2.maxLinesSeen).toBeLessThanOrEqual(2);
  });

  it("B1697 (2) / B1710 (4): within one line the plate does not move while in view on both seeds", () => {
    expect(s1987.withinLineInViewMoves).toBe(0);
    expect(s2.withinLineInViewMoves).toBe(0);
  });

  it("B1710 (3): same speaker keeps his last place when it stays free over the new line on both seeds", () => {
    expect(s1987.sameSpeakerMovedWhenFree).toBe(0);
    expect(s2.sameSpeakerMovedWhenFree).toBe(0);
  });
});
