// B401 item 1(b) / Faults 3 & 8: Captions are lit by the room's lamp so they differ with place
// and facing, with a self-lit floor keeping letters on plate >= 7:1 with the lamp out.
import { describe, expect, it } from "vitest";
import { captionRoomTint } from "../src/ui/roughbatch";
import { ui } from "../src/ui/tuning";

const srgbToLin = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (rgb: readonly [number, number, number], tint: readonly [number, number, number]): number =>
  0.2126 * (srgbToLin(rgb[0]) * tint[0]) +
  0.7152 * (srgbToLin(rgb[1]) * tint[1]) +
  0.0722 * (srgbToLin(rgb[2]) * tint[2]);

describe("caption room lighting and lamp-out floor (B401 1b, Faults 3 & 8)", () => {
  it("differs across the three men's places when the lamp is on and stays >= 7:1 with the lamp out", () => {
    const salTint = captionRoomTint([-0.02, 0.72, -0.25], [0, 0.35, 0.94], true);
    const vinceTint = captionRoomTint([-0.42, 0.84, 0.08], [0.75, 0.25, 0.61], true);
    const donnieTint = captionRoomTint([0.38, 0.76, 0.14], [-0.72, 0.22, 0.66], true);
    const offTint = captionRoomTint([-0.02, 0.72, -0.25], [0, 0.35, 0.94], false);

    // Lamp-on must be brighter than lamp-out and vary by place/facing
    expect(salTint[0]).toBeGreaterThan(offTint[0] + 0.08);
    expect(salTint[0]).not.toBeCloseTo(vinceTint[0], 2);
    expect(vinceTint[0]).not.toBeCloseTo(donnieTint[0], 2);

    // Lamp-out contrast between ink and ground must be >= 7:1
    const ink = ui.backing.soft.ink;
    const ground = ui.backing.soft.ground;
    const crOff = (lum(ink, offTint) + 0.05) / (lum(ground, offTint) + 0.05);
    const crSal = (lum(ink, salTint) + 0.05) / (lum(ground, salTint) + 0.05);
    expect(crOff).toBeGreaterThanOrEqual(7);
    expect(crSal).toBeGreaterThan(crOff);
  });
});
