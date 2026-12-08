s=open('/tmp/wg/tests/table.pbr-and-budget.test.ts').read()
a='''  it("the one material of every card hands its shader the held-card fill'''
i=s.index(a)
new='''  it("zz the card's shader on the merge", async () => {
    mountRealGlbLoader();
    const count = (s: string, a: string): number => s.split(a).length - 1;
    for (const tier of TIERS) {
      const { stage, ctx } = makeStageAndCtx(tier);
      const world = emptyWorld(config, 1987);
      setPictureT(world.things);
      await buildTable(stage, ctx);
      system.draw?.(world, FRAME);
      let top: THREE.Object3D = stage.root;
      while (top.parent) top = top.parent;
      const lights = (worldLights as any).buildLights(top, [1.2, 2.0, -1.9]);
      const fr = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier, diagnostic: "none", captions: false };
      for (let i = 0; i < 6; i++) lights.set({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] }, fr);
      const meshes: THREE.InstancedMesh[] = [];
      top.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") meshes.push(o as THREE.InstancedMesh);
      });
      const materials = ([] as THREE.Material[]).concat(meshes[0]!.material);
      for (const mat of materials) {
        const shader = { uniforms: {} as Record<string, unknown>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
        mat.onBeforeCompile(shader as never, {} as never);
        const f = shader.fragmentShader, v = shader.vertexShader;
        console.log(`ZZ ${tier} meshes ${meshes.length} materials ${materials.length}: key ${mat.customProgramCacheKey?.()}; fragment: "uniform vec3 uHeldCardFillYou;" ${count(f, "uniform vec3 uHeldCardFillYou;")}, "uniform vec3 uHeldCardFillYouFrom;" ${count(f, "uniform vec3 uHeldCardFillYouFrom;")}, seat-4 gate ${count(f, "vCardHeldSeat > 3.5")}, vCardHeld gate ${count(f, "clamp(vCardHeld,")}, place gate ${count(f, "smoothstep(0.90, 0.96, vHeldCardWorldPos.y)")}; vertex: attribute cardHeldSeat ${count(v, "attribute float cardHeldSeat;")}, attribute cardHeld ${count(v, "attribute float cardHeld;")}, attribute cardFront ${count(v, "attribute vec4 cardFront;")}`);
      }
      disposeTable();
    }
  });

'''
s=s[:i]+new+s[i:]
open('/tmp/wg/tests/zz.light2.test.ts','w').write(s)
