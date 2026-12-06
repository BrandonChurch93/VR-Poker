import { describe, it, expect, vi } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type Stage } from "../src/core/world";
import { builtDonnie, builtDonnieState, setDonnieStepped, shippedDonnieFiles } from "../src/scenes/donnie/built";
import { BODY_FILES_ON_MAIN, HEAD_FILES_ON_MAIN } from "../src/scenes/donnie/built/shipped";
import { DONNIE } from "../src/scenes/donnie/character";
import { system as donnieSystem } from "../src/scenes/donnie";
import { makeDonnieSystem, frameOf } from "../src/scenes/donnie/puppet";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";

const fakeStage = (tier: Stage["tier"]): Stage =>
  ({
    root: new THREE.Group(),
    tier,
  }) as unknown as Stage;

const fakeCtx = (): Ctx => ({ config }) as unknown as Ctx;

const makeFakeMan = (): BuiltDonnie => {
  const root = new THREE.Group();
  root.name = "donnie.built.fake";
  const drawAt = vi.fn().mockReturnValue({
    now: { name: "donnie.action.idle-at-the-table.1", step: 0, as: "PLAYS" },
    face: {},
    props: { cards: "hand", glass: "table" },
    order: ["action", "faceAt", "applyBody", "shoulders", "breath", "props"],
  });
  const dispose = vi.fn(() => {
    root.parent?.remove(root);
  });
  return {
    root,
    body: {} as BuiltDonnie["body"],
    head: null,
    standInHead: null,
    reach: null,
    props: {} as BuiltDonnie["props"],
    names: new Set(["donnie.action.idle-at-the-table.1"]),
    sips: new Map(),
    clips: new Map(),
    bones: [],
    stepped: false,
    drawAt,
    pose: vi.fn(),
    showNow: vi.fn(),
    dispose,
  };
};

describe("Donnie scene loading & tier wiring", () => {
  it("ships Donnie's body files and his built head's files on main (B480)", () => {
    expect(BODY_FILES_ON_MAIN).toBe(true);
    expect(HEAD_FILES_ON_MAIN).toBe(true);
    const files = shippedDonnieFiles("/");
    expect(files.body).toBe("/assets/men/donnie-body");
    expect(files.head).toBe("/assets/men/donnie-head");
  });

  it("loads Donnie at both film and rough tiers, seats him at Donnie's seat, draws, and disposes cleanly", async () => {
    for (const tier of ["film", "rough"] as const) {
      const fake = makeFakeMan();
      const loadSpy = vi.fn().mockResolvedValue(fake);
      const stage = fakeStage(tier);
      const drawerFn = builtDonnie({ site: "/", load: loadSpy });
      const drawer = await drawerFn(DONNIE, stage, fakeCtx());

      expect(loadSpy).toHaveBeenCalledTimes(1);
      expect(loadSpy.mock.calls[0]![0].tier).toBe(tier);
      expect(loadSpy.mock.calls[0]![0].files.body).toBe("/assets/men/donnie-body");
      expect(builtDonnieState().drawn).toBe("built");
      expect(builtDonnieState().man).toBe(fake);
      expect(stage.root.children).toContain(fake.root);

      const expectedFrame = frameOf("Donnie", config);
      expect(fake.root.position.x).toBeCloseTo(expectedFrame.seat[0], 4);
      expect(fake.root.position.y).toBeCloseTo(expectedFrame.seat[1], 4);
      expect(fake.root.position.z).toBeCloseTo(expectedFrame.seat[2], 4);

      setDonnieStepped(true);
      const world = emptyWorld(config, 0);
      drawer.draw(world, { tick: 0, dt: 1 / 60, time: 0, alpha: 0 } as never);
      expect(fake.drawAt).toHaveBeenCalledTimes(1);

      drawer.dispose?.();
      expect(fake.dispose).toHaveBeenCalledTimes(1);
      expect(stage.root.children).not.toContain(fake.root);
      expect(builtDonnieState().drawn).toBe("not built yet");
    }
  });

  it("falls back cleanly to the stand-in drawer if the body GLB fails to load", async () => {
    const standInDraw = vi.fn();
    const standInSpy = vi.fn().mockReturnValue({ draw: standInDraw, dispose: vi.fn() });
    const failingLoad = vi.fn().mockRejectedValue(new Error("404 donnie-body.film.glb"));

    const stage = fakeStage("film");
    const drawerFn = builtDonnie({ site: "/", load: failingLoad, standIn: standInSpy });
    const drawer = await drawerFn(DONNIE, stage, fakeCtx());

    expect(standInSpy).toHaveBeenCalledTimes(1);
    expect(builtDonnieState().drawn).toBe("stand-in");
    expect(builtDonnieState().why).toContain("404 donnie-body.film.glb");
    expect(builtDonnieState().man).toBeNull();

    const world = emptyWorld(config, 0);
    drawer.draw(world, { tick: 0, dt: 1 / 60, time: 0, alpha: 0 } as never);
    expect(standInDraw).toHaveBeenCalledTimes(1);
  });

  it("exposes Donnie's puppet system on slot 'men' with matching character identity", () => {
    expect(donnieSystem.name).toBe("donnie");
    expect(donnieSystem.slot).toBe("men");
    const custom = makeDonnieSystem({ stepped: true });
    expect(custom.name).toBe("donnie");
    expect(custom.slot).toBe("men");
  });
});
