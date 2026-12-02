// STAND-IN drawing of the game's world, for Phase 2 (the whole game on stand-ins). It lays plain shapes
// into the Phase 0 test scene: a slab for each card, a pile for each seat's money and for the pot, a block
// for the keys, a ball at each tracked wrist, a small light over the man who is talking. It reads the
// world and nothing else, so a frame is the same alone or in a run. The real drawing belongs to the
// folders of src/scenes; when they land, this file goes.
import * as THREE from "three";
import type { ShowcaseConfig } from "../core/config";
import { standIn } from "../core/parts";
import { mouthOf } from "../core/standins/layout";
import { HAND_SIDES, type World } from "../core/world";
import { tableCentre } from "../scenes/phase0/sim";

export interface GameView {
  readonly group: THREE.Group;
  /** Sets every shape from the world. */
  apply(world: World): void;
}

const CARD = { w: 0.063, h: 0.088, t: 0.002 };
const PILE = { r: 0.022, perStack: 0.006, most: 0.24 };

export const createGameView = (scene: THREE.Scene, c: ShowcaseConfig): GameView => {
  standIn("code.engine-and-frame-interface");
  const group = new THREE.Group();
  group.name = "stand-in game view";
  // The contract's room space has its origin on the floor under the table's centre; the test scene's is at the player's seat.
  group.position.set(tableCentre[0], 0, tableCentre[2]);
  scene.add(group);

  const mat = (color: number, emissive = 0) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, emissive, emissiveIntensity: emissive ? 1 : 0 });
  const mats = { face: mat(0xf3ead8), back: mat(0x7a1f1f), money: mat(0x3f7a4a), pot: mat(0xc9a13b), keys: mat(0xb8bcc4), hand: mat(0xd9a27e), talk: mat(0xfff0b0, 0xffd060) };
  const geo = {
    card: new THREE.BoxGeometry(CARD.w, CARD.t, CARD.h),
    pile: new THREE.CylinderGeometry(PILE.r, PILE.r, 1, 12),
    keys: new THREE.BoxGeometry(0.06, 0.012, 0.03),
    ball: new THREE.SphereGeometry(0.035, 10, 8),
    talk: new THREE.SphereGeometry(0.03, 10, 8),
  };
  const pool = new Map<string, THREE.Mesh>();
  const mesh = (id: string, g: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh => {
    let it = pool.get(id);
    if (!it) {
      it = new THREE.Mesh(g, m);
      it.castShadow = true;
      it.receiveShadow = true;
      pool.set(id, it);
      group.add(it);
    }
    it.geometry = g;
    it.material = m;
    it.visible = true;
    it.scale.set(1, 1, 1);
    return it;
  };

  return {
    group,
    apply(world) {
      for (const it of pool.values()) it.visible = false;
      for (const t of world.things.list) {
        if (t.where === "away") continue;
        if (t.kind === "card") {
          const it = mesh(t.id, geo.card, t.data && t.data.faceUp ? mats.face : mats.back);
          it.position.set(t.p[0], t.p[1] + CARD.t / 2, t.p[2]);
          it.quaternion.set(t.q[0], t.q[1], t.q[2], t.q[3]);
        } else if (t.kind === "banded stack") {
          const stacks = Number(t.data?.stacks ?? 0);
          if (stacks <= 0) continue;
          const height = Math.min(PILE.most, stacks * PILE.perStack);
          const it = mesh(t.id, geo.pile, t.id === "pot" ? mats.pot : mats.money);
          it.scale.set(1, height, 1);
          it.position.set(t.p[0], t.p[1] + height / 2, t.p[2]);
        } else if (t.kind === "car keys") {
          const it = mesh(t.id, geo.keys, mats.keys);
          it.position.set(t.p[0], t.p[1] + 0.006, t.p[2]);
        }
      }
      for (const side of HAND_SIDES) {
        const hand = world.hands[side];
        if (!hand.tracked) continue;
        const it = mesh(`hand.${side}`, geo.ball, mats.hand);
        it.position.set(hand.wrist.p[0], hand.wrist.p[1], hand.wrist.p[2]);
      }
      for (const line of world.talk.speaking) {
        if (line.what !== "line") continue;
        const at = mouthOf(c, line.speaker);
        const it = mesh(`talk.${line.speaker}`, geo.talk, mats.talk);
        it.castShadow = false;
        it.position.set(at[0], at[1] + 0.32, at[2]);
      }
    },
  };
};
