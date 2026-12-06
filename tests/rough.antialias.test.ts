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

  it("pays for rough 4x MSAA once in Sampler (Road B, B779), keeps default canvas 1-sample, and releases targets at headset start", () => {
    const apiSrc = fs.readFileSync(path.resolve("src/capture/api.ts"), "utf8");
    const samplerSrc = fs.readFileSync(path.resolve("src/core/sampler.ts"), "utf8");
    // B779 (1) Road B: default canvas is 1-sample (antialias: false); rough 4x MSAA lives once in Sampler's msaaSample target.
    expect(apiSrc).toMatch(/config\.tiers\.rough\.samples/);
    expect(apiSrc).toMatch(/antialias:\s*false/);
    expect(apiSrc).toMatch(/sampler\.releaseTargets\(\)/);
    expect(apiSrc).toMatch(/msaaSamples/);
    expect(samplerSrc).toMatch(/msaaSamples/);
    expect(samplerSrc).toMatch(/samples\s*:/);
    expect(samplerSrc).toMatch(/releaseTargets\s*\(\)/);
  });
});
