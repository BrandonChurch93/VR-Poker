import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config, clockNumbers } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import { joinDonnie, seatDonnie, STANDIN_HEAD_NODE } from "../src/scenes/donnie/built/man";
import { TABLE_RAIL_TOP_Y } from "../src/scenes/donnie/built/props";

const REPO = path.resolve(__dirname, "..");
const clock = clockNumbers(config);
const TICKS_PER_STEP = Math.round(clock.tickHz / clock.puppetStepHz);

const ensureNodeGltfImageShim = (): void => {
  const g = globalThis as Record<string, unknown>;
  if (!g.self) g.self = globalThis;
  if (!g.createImageBitmap) {
    g.createImageBitmap = async () => ({ width: 4, height: 4, close() {} });
  }
};

const loadBodyGlb = async (tier: "film" | "rough") => {
  ensureNodeGltfImageShim();
  const glbPath = path.join(REPO, "public/assets/men", `donnie-body.${tier}.glb`);
  const buf = fs.readFileSync(glbPath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const loader = new GLTFLoader();
  return new Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }>((resolve, reject) => {
    loader.parse(ab, "", (gltf) => resolve({ scene: gltf.scene, animations: gltf.animations }), reject);
  });
};

describe("Donnie 47-action 15 Hz STEP playback & seat-side props", () => {
  let filmGltf: { scene: THREE.Group; animations: THREE.AnimationClip[] };
  let roughGltf: { scene: THREE.Group; animations: THREE.AnimationClip[] };

  beforeAll(async () => {
    filmGltf = await loadBodyGlb("film");
    roughGltf = await loadBodyGlb("rough");
  });

  it("loads all 47 STEP actions cleanly on both film and rough tiers with clay stand-in head only", () => {
    for (const gltf of [filmGltf, roughGltf]) {
      const man = joinDonnie({ config, body: gltf.scene.clone(true), animations: gltf.animations });
      seatDonnie(man, config);

      expect(man.names.size).toBe(47);
      expect(man.head).toBeNull();
      expect(man.standInHead).not.toBeNull();
      expect(man.standInHead?.name).toBe(STANDIN_HEAD_NODE);
      expect(man.standInHead?.visible).toBe(true);

      // Zero neck/head tracks across all 47 actions so live gaze stays unblocked
      for (const clip of man.clips.values()) {
        for (const track of clip.tracks) {
          expect(track.node.name).not.toBe("neck");
          expect(track.node.name).not.toBe("head");
        }
      }

      man.dispose();
    }
  });

  it("plays all 47 actions deterministically at 15 Hz STEP and holds exact pose between step ticks", () => {
    const man = joinDonnie({ config, body: filmGltf.scene.clone(true), animations: filmGltf.animations });
    seatDonnie(man, config);

    expect(TICKS_PER_STEP).toBe(4);
    const snapshotBones = (): number[] => {
      const out: number[] = [];
      for (const b of man.bones) {
        out.push(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
      }
      return out;
    };

    for (const [name, clip] of man.clips) {
      expect(clip.steps).toBeGreaterThanOrEqual(2);
      const midStep = Math.floor(clip.steps / 2);
      const world = emptyWorld(config, 0);
      const t0 = midStep * TICKS_PER_STEP;

      const shownA = man.drawAt(world, t0, { play: { name, step: midStep } });
      const snapA = snapshotBones();
      const shownB = man.drawAt(world, t0 + 2, { play: { name, step: midStep } });
      const snapB = snapshotBones();

      expect(shownA.now.name).toBe(name);
      expect(shownB.now.step).toBe(midStep);
      expect(shownA.order).toContain("props");
      for (let i = 0; i < snapA.length; i++) {
        expect(snapB[i]).toBeCloseTo(snapA[i]!, 5);
      }
    }

    man.dispose();
  });

  it("in the game he has no glass and no fan of his own on either tier (B510, B505: the table's glass and the table's cards are his); his prop state still says when the hand has them", () => {
    for (const gltf of [filmGltf, roughGltf]) {
      const man = joinDonnie({ config, body: gltf.scene.clone(true), animations: gltf.animations });
      seatDonnie(man, config);
      expect(man.props.glass).toBeNull();
      expect(man.props.cards).toBeNull();
      const named: string[] = [];
      man.root.traverse((o) => {
        if (/glass|whiskey|card/i.test(o.name)) named.push(o.name);
      });
      expect(named).toEqual([]);
      expect(man.drawAt(emptyWorld(config, 0), 0, { play: { name: "donnie.action.look-at-his-cards.1", step: 2 } }).props.cards).toBe("hand");
      const sipClip = man.clips.get("donnie.action.sip.1")!;
      const sipMid = Math.floor(sipClip.steps / 2);
      const shownSip = man.drawAt(emptyWorld(config, 0), sipMid * TICKS_PER_STEP, { play: { name: sipClip.name, step: sipMid } });
      expect(shownSip.props.glass).toBe("hand");
      const m = man.props.measure(man.standInHead);
      expect([m.glassMinY, m.glassClearOfRailM, m.glassClearOfHeadM]).toEqual([null, null, null]);
      man.dispose();
    }
  });

  // His own glass and his own fan are built only where they are asked for (`ownGlass`, `ownFan`: a bench with no
  // table; never in the game: B510, B505).
  it("attaches Donnie's card fan and whiskey glass cleanly and clears the table rail and stand-in head", () => {
    for (const gltf of [filmGltf, roughGltf]) {
      const man = joinDonnie({ config, body: gltf.scene.clone(true), animations: gltf.animations, ownGlass: true, ownFan: true });
      seatDonnie(man, config);

      // 1. cards_up (look-at-his-cards mid-clip): card fan in left hand, whiskey glass resting on table felt
      const cardsClip = man.clips.get("donnie.action.look-at-his-cards.1")!;
      const cardsMid = Math.floor(cardsClip.steps / 2);
      const wCards = emptyWorld(config, 0);
      const shownCards = man.drawAt(wCards, cardsMid * TICKS_PER_STEP, { play: { name: cardsClip.name, step: cardsMid } });
      expect(shownCards.props.cards).toBe("hand");
      expect(shownCards.props.glass).toBe("table");
      expect(man.props.cards!.parent?.name).toBe("donnie_hold_L");
      expect(man.props.glass!.parent).toBe(man.root);

      const mCards = man.props.measure(man.standInHead);
      expect(mCards.cardsMinY).toBeGreaterThan(TABLE_RAIL_TOP_Y);
      expect(mCards.cardsClearOfRailM).toBeGreaterThan(0.01);
      expect(mCards.cardsClearOfHeadM).toBeGreaterThan(0.05);

      // 2. glass_sip (sip mid-clip): whiskey glass in right hand, strictly clear of table rail AND stand-in head
      const sipClip = man.clips.get("donnie.action.sip.1")!;
      const sipMid = Math.floor(sipClip.steps / 2);
      const wSip = emptyWorld(config, 0);
      const shownSip = man.drawAt(wSip, sipMid * TICKS_PER_STEP, { play: { name: sipClip.name, step: sipMid } });
      expect(shownSip.props.glass).toBe("hand");
      expect(man.props.glass!.parent?.name).toBe("donnie_hold_R");

      const mSip = man.props.measure(man.standInHead);
      expect(mSip.glassMinY).toBeGreaterThan(TABLE_RAIL_TOP_Y + 0.05);
      expect(mSip.glassClearOfRailM).toBeGreaterThan(0.05);
      expect(mSip.glassClearOfHeadM).toBeGreaterThan(0.02);

      // 3. sip start/end: glass rests back on the table felt
      const shownSipEnd = man.drawAt(wSip, (sipClip.steps - 1) * TICKS_PER_STEP, {
        play: { name: sipClip.name, step: sipClip.steps - 1 },
      });
      expect(shownSipEnd.props.glass).toBe("table");

      // 4. fold after toss: card fan moves to table
      const foldClip = man.clips.get("donnie.action.fold.1")!;
      const wFold = emptyWorld(config, 0);
      const shownFold = man.drawAt(wFold, 8 * TICKS_PER_STEP, { play: { name: foldClip.name, step: 8 } });
      expect(shownFold.props.cards).toBe("table");

      man.dispose();
    }
  });
});
