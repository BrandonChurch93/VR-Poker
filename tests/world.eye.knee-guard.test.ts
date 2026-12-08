// B3565 (3): Row-first unit contract for the LOST CONTEXT guard in tests/world.eye.knee.test.ts.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertStillContextAlive } from "./lib/eye-knee-guard";

describe("B3565 (3): world.eye.knee LOST CONTEXT guard", () => {
  it("throws LOST CONTEXT when webglcontextlost fired", () => {
    expect(() =>
      assertStillContextAlive({
        contextLost: true,
        isContextLost: false,
        maxRgb: 200,
        label: "film Vince knee=0.85",
      }),
    ).toThrow(/LOST CONTEXT.*film Vince knee=0\.85/);
  });

  it("throws LOST CONTEXT when gl.isContextLost() is true", () => {
    expect(() =>
      assertStillContextAlive({
        contextLost: false,
        isContextLost: true,
        maxRgb: 200,
        label: "film Donnie knee=3",
      }),
    ).toThrow(/LOST CONTEXT.*film Donnie knee=3/);
  });

  it("throws LOST CONTEXT when decoded still is all black (maxRgb === 0)", () => {
    expect(() =>
      assertStillContextAlive({
        contextLost: false,
        isContextLost: false,
        maxRgb: 0,
        label: "film Vince knee=0.85",
      }),
    ).toThrow(/LOST CONTEXT.*film Vince knee=0\.85/);
  });

  it("passes when context is alive and frame has non-zero pixels", () => {
    expect(() =>
      assertStillContextAlive({
        contextLost: false,
        isContextLost: false,
        maxRgb: 240,
        label: "film Sal knee=3",
      }),
    ).not.toThrow();
  });

  it("wires webglcontextlost and LOST CONTEXT reporting in tests/world.eye.knee.test.ts", () => {
    const src = readFileSync(path.join(process.cwd(), "tests/world.eye.knee.test.ts"), "utf8");
    expect(src).toContain("webglcontextlost");
    expect(src).toContain("isContextLost");
    expect(src).toContain("LOST CONTEXT");
  });
});
