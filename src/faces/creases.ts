// B1438 (8) trial: tangent-space RNM crease normal-map blend for Sal's head material.
// Adds 0 draw calls, 0 lights, and 0 pixel change at rest (uCreaseWeight === 0.0).
import * as THREE from "three";
import type { ManName } from "../game/events";

export interface CreaseHandle {
  weightUniform: { value: number };
  mapUniform: { value: THREE.Texture | null };
  materials: THREE.MeshStandardMaterial[];
  setWeight: (w: number) => void;
  dispose: () => void;
}

const CREASE_URL: Record<"film" | "rough", string> = {
  film: "/assets/men/sal-head-creases-normal.film.png",
  rough: "/assets/men/sal-head-creases-normal.rough.png",
};

export const CREASE_PARS_SNIPPET = `#include <normalmap_pars_fragment>
uniform sampler2D uCreaseNormalMap;
uniform float uCreaseWeight;`;

export const CREASE_RNM_SNIPPET = `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
  if ( uCreaseWeight > 0.0 ) {
    vec3 creaseN = texture2D( uCreaseNormalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
    vec3 cN = normalize( mix( vec3( 0.0, 0.0, 1.0 ), creaseN, uCreaseWeight ) );
    vec3 t = mapN + vec3( 0.0, 0.0, 1.0 );
    vec3 u = cN * vec3( -1.0, -1.0, 1.0 );
    mapN = normalize( t * dot( t, u ) - u * t.z );
  }
  mapN.xy *= normalScale;
  normal = normalize( tbn * mapN );
#else
  #include <normal_fragment_maps>
#endif`;

/** Attaches the B1438 (8) RNM crease normal blend to Sal's clay_head material(s). */
export const attachSalCreases = (
  man: ManName,
  set: "film" | "rough",
  skins: { mesh: THREE.Mesh }[],
  textureOverride?: THREE.Texture,
): CreaseHandle | null => {
  if (man !== "Sal") return null;
  const materials: THREE.MeshStandardMaterial[] = [];
  for (const { mesh } of skins) {
    const ms = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of ms) {
      const std = m as THREE.MeshStandardMaterial | null;
      if (!std || !std.normalMap || !/^clay_head/.test(std.name || "")) continue;
      if (!materials.includes(std)) materials.push(std);
    }
  }
  if (materials.length === 0) return null;

  const baseTex = materials[0]!.normalMap!;
  let ownedTex: THREE.Texture | null = null;
  let tex: THREE.Texture;

  if (textureOverride) {
    tex = textureOverride;
  } else if (typeof Image !== "undefined") {
    const img = new Image();
    ownedTex = new THREE.Texture(img);
    ownedTex.flipY = false;
    ownedTex.colorSpace = baseTex.colorSpace;
    ownedTex.wrapS = baseTex.wrapS;
    ownedTex.wrapT = baseTex.wrapT;
    ownedTex.minFilter = baseTex.minFilter;
    ownedTex.magFilter = baseTex.magFilter;
    img.onload = () => {
      if (ownedTex) ownedTex.needsUpdate = true;
    };
    img.src = CREASE_URL[set];
    tex = ownedTex;
  } else {
    // Headless/node environment: neutral flat tangent-space normal (128, 128, 255).
    const flat = new Uint8Array([128, 128, 255, 255]);
    ownedTex = new THREE.DataTexture(flat, 1, 1);
    ownedTex.flipY = false;
    ownedTex.colorSpace = THREE.NoColorSpace;
    ownedTex.needsUpdate = true;
    tex = ownedTex;
  }

  const weightUniform = { value: 0 };
  const mapUniform: { value: THREE.Texture | null } = { value: tex };

  for (const m of materials) {
    const prev = m.onBeforeCompile;
    const prevKey = m.customProgramCacheKey;
    m.customProgramCacheKey = () => `${prevKey ? prevKey.call(m) : ""}|b1438-creases`;
    m.onBeforeCompile = (shader, renderer) => {
      if (prev) prev.call(m, shader, renderer);
      shader.uniforms.uCreaseNormalMap = mapUniform;
      shader.uniforms.uCreaseWeight = weightUniform;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <normalmap_pars_fragment>", CREASE_PARS_SNIPPET)
        .replace("#include <normal_fragment_maps>", CREASE_RNM_SNIPPET);
    };
    m.needsUpdate = true;
  }

  return {
    weightUniform,
    mapUniform,
    materials,
    setWeight: (w: number) => {
      weightUniform.value = Math.max(0, Math.min(1, Number.isFinite(w) ? w : 0));
    },
    dispose: () => {
      if (ownedTex) {
        ownedTex.dispose();
        ownedTex = null;
      }
      mapUniform.value = null;
      weightUniform.value = 0;
    },
  };
};
