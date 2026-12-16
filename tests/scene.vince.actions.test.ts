// VINCE IN-SEAT PLAYBACK, 15 HZ STEP DETERMINISM, & SEAT-SIDE PROPS (src/scenes/vince/built + puppet/props).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import { TABLE } from "../src/scenes/table/layout";
import { seatVince } from "../src/scenes/vince/built/man";
import { HOME_PERFORMANCE, playedFor } from "../src/scenes/vince/built/played";
import { boneNumbers, builtOnDisk, joinFromDisk } from "../src/scenes/vince/built/testing";
import { propStateFor, SIP_HOLD_STEPS } from "../src/scenes/vince/puppet";
import { SEATS } from "../src/scenes/table/layout";

const makeWorld = (inHand = true): World =>
  ({
    tick: 0,
    men: {
      Vince: {
        action: null,
        variant: 0,
        actionStartTick: 0,
        actionEndTick: 0,
        speakingLine: null,
        lookPoint: [0, 1.33, 0],
        lookFromPoint: [0, 1.33, 0],
        lookSince: 0,
        tells: [],
      },
    },
    game: {
      view: {
        stillIn: inHand ? ["Vince", "Sal", "Donnie", "Player"] : ["Sal", "Donnie", "Player"],
      },
    },
  }) as unknown as World;

describe("Vince seat-side prop state (propStateFor)", () => {
  it("shows card fan on card actions and hides on stand-up or post-fold release", () => {
    expect(propStateFor("vince.action.look-at-his-cards.1", 8, true)).toEqual({
      showCards: true,
      glassMode: "table",
    });
    expect(propStateFor("vince.action.show-his-cards.1", 10, true)).toEqual({
      showCards: true,
      glassMode: "table",
    });
    expect(propStateFor("vince.action.fold.1", 8, true).showCards).toBe(true);
    expect(propStateFor("vince.action.fold.1", 20, true).showCards).toBe(false);
    expect(propStateFor("vince.action.fold.3", 8, true).showCards).toBe(true);
    expect(propStateFor("vince.action.fold.3", 9, true).showCards).toBe(false);
    expect(propStateFor("vince.action.stand-up.1", 6, true).showCards).toBe(false);
    expect(propStateFor(HOME_PERFORMANCE, 0, false).showCards).toBe(false);
  });

  it("moves whiskey glass from table to hand_R during sip hold window and back afterwards", () => {
    expect(propStateFor("vince.action.sip.1", SIP_HOLD_STEPS.start - 1, true).glassMode).toBe("table");
    expect(propStateFor("vince.action.sip.1", SIP_HOLD_STEPS.start, true).glassMode).toBe("hand");
    expect(propStateFor("vince.action.sip.1", 26, true).glassMode).toBe("hand");
    expect(propStateFor("vince.action.sip.2", 26, true).glassMode).toBe("hand");
    for (const v of [1, 2, 3]) {
      const held = (n: number) => propStateFor(`vince.action.sip.${v}`, n, true).glassMode;
      expect([12, 13, 28, 38, 39, 40].map(held)).toEqual(["table", "hand", "hand", "hand", "table", "table"]);
    }
    expect(propStateFor("vince.action.sip.1", SIP_HOLD_STEPS.end + 1, true).glassMode).toBe("table");
    expect(propStateFor("vince.action.push-a-bet.1", 17, true).glassMode).toBe("table");
  });
});

describe.skipIf(!builtOnDisk("film") || !builtOnDisk("rough"))(
  "Vince built GLB in-seat 15 Hz STEP playback (film + rough tiers)",
  () => {
    it.each(["rough", "film"] as const)("%s: all three turns of each action really move differently", async (tier) => {
      const man = await joinFromDisk(tier);
      try {
        seatVince(man, config);
        for (const action of ["look at his cards", "fold", "ask for cards", "pull in the pot", "sip", "laugh", "lean back"]) {
          // Compare poses, not clip names or byte counts. Sample the same fractions of the action even across cuts of different lengths.
          const turns = [0, 1, 2].map((v) => {
            const { name, kind } = playedFor(action, v, man.names);
            if (!name || kind !== "PLAYS") throw new Error(`${action} turn ${v + 1} did not play on ${tier}`);
            const clip = man.clips.get(name);
            if (!clip) throw new Error(`Missing ${name} on ${tier}`);
            const last = clip.steps - 1;
            return Array.from({ length: 9 }, (_, i) => {
              man.pose(name, Math.round((i + 1) * last / 10));
              return boneNumbers(man);
            }).flat();
          });
          for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) {
            const largest = turns[a].reduce((max, value, i) => Math.max(max, Math.abs(value - turns[b][i])), 0);
            expect(largest, `${action} ${a + 1} vs ${b + 1}`).toBeGreaterThan(0.01);
          }
        }
      } finally {
        man.dispose();
      }
    });

    it("loads both film and rough tiers with 44 STEP clips, clay stand-in head only, and zero neck/head tracks", async () => {
      for (const tier of ["film", "rough"] as const) {
        const man = await joinFromDisk(tier);
        try {
          expect(man.names.size).toBe(44);
          expect(man.standinHead).toBeDefined();
          expect(man.body.mount.name).toBe("vince_head_mount");
          expect(man.body.holds.L.name).toBe("vince_hold_L");
          expect(man.body.holds.R.name).toBe("vince_hold_R");

          // Stand-in head only: zero morph targets on any mesh
          let morphCount = 0;
          man.root.traverse((o) => {
            const m = o as THREE.Mesh;
            if (m.isMesh && m.morphTargetInfluences) morphCount += m.morphTargetInfluences.length;
          });
          expect(morphCount).toBe(0);

          // Zero keys on neck or head in any of the 44 clips
          for (const clip of man.clips.values()) {
            for (const t of clip.tracks) {
              expect(t.node.name).not.toBe("neck");
              expect(t.node.name).not.toBe("head");
            }
          }
        } finally {
          man.dispose();
        }
      }
    });

    it("plays all 44 actions deterministically at 15 Hz STEP and attaches props cleanly in Vince's seat", async () => {
      const man = await joinFromDisk("film");
      try {
        seatVince(man, config);
        const seat = SEATS.Vince.at;
        expect(man.root.position.x).toBeCloseTo(seat[0], 2);
        expect(man.root.position.z).toBeCloseTo(seat[1], 2);

        const world = makeWorld(true);
        const clock = clockNumbers(config);
        expect(clock.puppetStepHz).toBe(15);
        const tblY = TABLE.feltY;

        // Determinism check across every one of the 44 actions
        for (const name of man.names) {
          const clip = man.clips.get(name)!;
          const midStep = Math.floor(clip.steps / 2);
          const s1 = man.drawAt(world, midStep * 4, { play: { name, step: midStep } });
          const b1 = boneNumbers(man);
          const s2 = man.drawAt(world, midStep * 4, { play: { name, step: midStep } });
          const b2 = boneNumbers(man);
          expect(s1.order.join(" ")).toMatch(/^action breath( guard)? props$/);
          expect(s2.order).toEqual(s1.order);
          expect(b1).toEqual(b2);
        }

        // The cards are in his left hand during look-at-his-cards. In the game he has no fan of his own (the
        // lead's rulings B505 and B651, 4: the table's cards are his hand) and no glass of his own (B510: the
        // table's is the one at his place); his left hold, where the table puts its cards, is over the felt.
        man.drawAt(world, 40, { play: { name: "vince.action.look-at-his-cards.1", step: 10 } });
        expect(man.props.cardFan).toBeNull();
        expect(man.props.state.showCards).toBe(true);
        expect(man.props.whiskeyGlass).toBeNull();
        expect(man.props.state.glassMode).toBe("table");
        const cardPos = new THREE.Vector3();
        man.body.holds.L.getWorldPosition(cardPos);
        expect(cardPos.y).toBeGreaterThan(tblY - 0.02);

        // Whiskey glass lifted in right hand during sip drink, clear of table rail and head. The step is 19, the
        // sip's nearest to his lips. It was 26 until the lead's ruling B614 (6) (Dec 5, 2026): step 26 is on the
        // way back down, and since that ruling his hand takes and sets the glass at the table's own place for it
        // (felt height) and no longer 49 mm above it, so at step 26 the glass is 73 mm over the felt, not 100.
        man.drawAt(world, 76, { play: { name: "vince.action.sip.1", step: 19 } });
        expect(man.props.whiskeyGlass).toBeNull();
        expect(man.props.state.glassMode).toBe("hand");
      } finally {
        man.dispose();
      }
      // His own glass and his own fan, as a bench with no table asks for them (`ownGlass`, `ownFan`; never in the
      // game: B510, B505): the same measures as before those rulings, on the same two steps.
      const bench = await joinFromDisk("film", { ownGlass: true, ownFan: true });
      try {
        seatVince(bench, config);
        const world = makeWorld(true);
        bench.drawAt(world, 40, { play: { name: "vince.action.look-at-his-cards.1", step: 10 } });
        expect(bench.props.cardFan!.visible).toBe(true);
        expect(bench.props.cardFan!.parent).toBe(bench.body.holds.L);
        const fanPos = new THREE.Vector3();
        bench.props.cardFan!.getWorldPosition(fanPos);
        expect(fanPos.y).toBeGreaterThan(TABLE.feltY - 0.02);
        expect(bench.props.whiskeyGlass!.parent).toBe(bench.props.tableAnchor);
        bench.drawAt(world, 76, { play: { name: "vince.action.sip.1", step: 19 } });
        expect(bench.props.whiskeyGlass!.parent).toBe(bench.props.handGlassAnchor);
        const glassPos = new THREE.Vector3();
        const headPos = new THREE.Vector3();
        bench.props.whiskeyGlass!.getWorldPosition(glassPos);
        bench.body.mount.getWorldPosition(headPos);
        expect(glassPos.y).toBeGreaterThan(TABLE.feltY + 0.10);
        // Glass origin sits clearly forward/below head eye mount (non-overlapping)
        expect(glassPos.distanceTo(headPos)).toBeGreaterThan(0.08);
      } finally {
        bench.dispose();
      }
    });
  },
);
