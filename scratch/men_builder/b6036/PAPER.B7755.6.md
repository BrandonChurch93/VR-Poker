# PAPER.B7755.6 — (3)(iii): the least scratch test, ON PAPER, NOT TYPED
The men's builder, 11:32 AM MT, Dec 13. Nothing below is in any file of the repo but this paper. It would stand as a new file beside the scratch (a name such as tests/men.sheenbyskin.test.ts), 17 lines, a test of no record.

```ts
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { PAINTED_SHEEN, wearWorld } from "../src/scenes/donnie/built/wear";

describe("Donnie's painted rough material: the sheen factor on his skin (scratch)", () => {
  it("carries the typed factors into the cache key and the shader text", () => {
    const m = new THREE.MeshPhysicalMaterial({ name: "donnie_painted" });
    const keyBefore = m.customProgramCacheKey();
    wearWorld(new THREE.Mesh(new THREE.BufferGeometry(), m), "rough", () => m);
    expect(PAINTED_SHEEN).toEqual({ skin: 1, cloth: 1 });
    expect(m.customProgramCacheKey()).toBe(`${keyBefore}|donnie.sheenBySkin.1:1:1`);
    const shader = { fragmentShader: "#include <lights_physical_fragment>" };
    m.onBeforeCompile(shader as never, {} as never);
    expect(shader.fragmentShader).toContain("material.sheenColor *= mix(1.0000, 1.0000, smoothstep(0.54, 0.60, vColor.r)");
    expect(shader.fragmentShader.indexOf("#include <lights_physical_fragment>")).toBeLessThan(shader.fragmentShader.indexOf("material.sheenColor *="));
  });
});
```
- WHAT IT READS: the table PAINTED_SHEEN, the material's cache key, and the shader text after the patch. Not a drawn px.
- IT TURNS RED IF: the skin or cloth number in wear.ts is not the one typed in the test; or the number does not reach the cache key (a changed number would then be drawn with the old program); or it does not reach the shader text, or the block stands before the chunk that writes material.sheenColor.
- IT CANNOT SEE: whether a px of his hands is drawn with the number. That takes a page: the rough tier drawn, his hand's box read at two numbers. The numbers are a const today, so a page test would need a way to set one from outside (a line more in wear.ts) or two builds. On paper only; not counted here.
- FORECAST if it were typed and run on 617c1049: GREEN, under 0.1 s of its own. RECKONED, not run: that the tier's word is "rough"; that a material made with a name takes it.
- Change for a hand's number N: three places in the test (the table, the key "…:N:1", the text "mix(1.0000, N to four places").

Nothing named, offered, laid; nothing MET.
