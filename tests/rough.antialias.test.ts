import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { config } from "../src/core/config.js";
import { roughMsaaSamples } from "../src/core/sampler.js";

/**
 * B609 (2): Rough-tier antialiasing is controlled by one number,
 * `config.tiers.rough.samples` (= 4, switch back = 1), read by both
 * the WebGL2 / headset layer (`src/capture/api.ts`) and the rough-tier
 * still sampler (`src/core/sampler.ts`), leaving the film tier unchanged.
 */
describe("rough tier antialiasing (B609)", () => {
  it("sets config.tiers.rough.samples to 4 while leaving film at 16", () => {
    expect(config.tiers.rough.samples).toBe(4);
    expect(config.tiers.film.samples).toBe(16);
    expect(roughMsaaSamples(config.tiers.rough.samples, 4)).toBe(4);
    // Switch back: setting config.tiers.rough.samples = 1 disables MSAA cleanly.
    expect(roughMsaaSamples(1, 4)).toBe(0);
    expect(roughMsaaSamples(4, 2)).toBe(2);
  });

  it("reads config.tiers.rough.samples in both src/capture/api.ts and src/core/sampler.ts", () => {
    const apiSrc = fs.readFileSync(path.resolve("src/capture/api.ts"), "utf8");
    const samplerSrc = fs.readFileSync(path.resolve("src/core/sampler.ts"), "utf8");
    // Headset / canvas WebGL2 context reads config.tiers.rough.samples for antialias.
    expect(apiSrc).toMatch(/config\.tiers\.rough\.samples/);
    expect(apiSrc).toMatch(/antialias:\s*roughSamples\s*>\s*1|antialias:\s*roughAntialias/);
    // Rough-tier stills pass msaaSamples derived from config.tiers.rough.samples to Sampler,
    // and Sampler applies WebGL2 MSAA `samples` on its sample render target.
    expect(apiSrc).toMatch(/msaaSamples/);
    expect(samplerSrc).toMatch(/msaaSamples/);
    expect(samplerSrc).toMatch(/samples\s*:/);
  });
});
