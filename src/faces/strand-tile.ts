// Donnie's rough hair strand tile (kind T15s8, B2196 (4), B2200 (3), B2207 (1)).
// Lines from pipeline/look/bench/donnie_hair/tools/game_three_views.mjs (--strandTile)
// and donnie.T15s8.tile.handover.txt.
import * as THREE from "three";
import tileData from "./strand-tile.json";

export const STRAND_TILE_KEY = "|strandTile|bend";

const VERT_COMMON =
  "attribute float _flow; attribute vec3 _flowg; varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP;";
const VERT_BEGIN = "vStrandFlow = _flow - dot(_flowg, position); vStrandG = _flowg; vStrandP = position;";
const FRAG_COMMON =
  "varying float vStrandFlow; varying vec3 vStrandG; varying vec3 vStrandP; uniform sampler2D uStrandTile; uniform float uStrandTileM; uniform float uStrandSlope;";
const FRAG_NORMAL = `{
  vec3 sp_ = -vViewPosition; vec3 dpx_ = dFdx(sp_); vec3 dpy_ = dFdy(sp_); vec3 r1_ = cross(dpy_, normal); vec3 r2_ = cross(normal, dpx_); float det_ = dot(dpx_, r1_);
  float c_ = vStrandFlow + dot(vStrandG, vStrandP);
  if (abs(det_) > 1e-14) {
    vec3 gc_ = (dFdx(c_) * r1_ + dFdy(c_) * r2_) / det_;
    float s_ = (texture2D(uStrandTile, vec2(c_ / uStrandTileM, 0.5)).r * 2.0 - 1.0) * uStrandSlope;
    normal = normalize(normal - s_ * gc_);
  }
}`;

let cachedTexture: THREE.DataTexture | null = null;

/** Builds a 256x4 RGBA8 DataTexture from tl18.tile.json (shared across draws on the page). */
export const makeStrandTileTexture = (): THREE.DataTexture => {
  const width = tileData.slopes.length;
  const height = 4;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = Math.round((tileData.slopes[x]! * 0.5 + 0.5) * 255);
      const i = (y * width + x) * 4;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
};

const sharedStrandTileTexture = (): THREE.DataTexture => {
  if (!cachedTexture) cachedTexture = makeStrandTileTexture();
  return cachedTexture;
};

const patchMaterial = (mat: THREE.Material): boolean => {
  if (mat.userData.__strandTileApplied) return false;
  mat.userData.__strandTileApplied = true;
  const prevCompile = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
  mat.customProgramCacheKey = () => `${prevKey()}${STRAND_TILE_KEY}`;
  mat.onBeforeCompile = (shader, renderer) => {
    prevCompile.call(mat, shader, renderer);
    shader.uniforms.uStrandTile = { value: sharedStrandTileTexture() };
    shader.uniforms.uStrandTileM = { value: tileData.tileM };
    shader.uniforms.uStrandSlope = { value: tileData.maxSlope };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERT_COMMON}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${VERT_BEGIN}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_COMMON}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FRAG_NORMAL}`);
  };
  mat.needsUpdate = true;
  return true;
};

/**
 * Applies the T15s8 strand tile shader to every material on a mesh under `root` whose geometry
 * carries `_flow`. Meshes without `_flow` are untouched. Returns how many materials were wired.
 */
export const applyStrandTile = (root: THREE.Object3D): number => {
  let count = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry?.getAttribute?.("_flow")) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (mat && patchMaterial(mat)) count++;
    }
  });
  return count;
};
