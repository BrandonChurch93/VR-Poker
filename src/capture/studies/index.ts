// Not cameras in the game. Only capture can ask for these separate, fixed compositions.
import type * as THREE from "three";
import type { ShowcaseConfig, Tier } from "../../core/config";
import names from "./names.json";

export const studyViews = /* @__PURE__ */ names.actors.concat(names.grips);

interface Study {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  frame(aspect: number): void;
  dispose(): void;
}
type Factory = (name: string, config: ShowcaseConfig, tier: Tier, base: string) => Promise<Study>;

/** One slot: a page working through the whole set never keeps nine scenes. A late load
 * cannot replace a newer request or revive a study after a change of tier or take. */
export const studySlot = (load: Factory, config: ShowcaseConfig, base: string) => {
  let slot: { name: string; tier: Tier; study?: Study; ready?: Promise<void> } | undefined;
  const clear = () => {
    const old = slot;
    slot = undefined;
    old?.study?.dispose();
  };
  const prepare = async (name: string, tier: Tier): Promise<void> => {
    if (!studyViews.includes(name)) throw new Error(`Not a study: ${name}.`);
    if (slot?.name === name && slot.tier === tier) return slot.ready;
    clear();
    const request: NonNullable<typeof slot> = { name, tier };
    slot = request;
    request.ready = load(name, config, tier, base).then((study) => {
      if (slot !== request) {
        study.dispose();
        throw new Error(`Study ${name} was superseded.`);
      }
      request.study = study;
    }).catch((error) => {
      if (slot === request) clear();
      throw new Error(`Cannot prepare ${name}: ${String(error)}`, { cause: error });
    });
    return request.ready;
  };
  const get = (name: string, tier: Tier): Study => {
    if (slot?.name !== name || slot.tier !== tier || !slot.study) {
      throw new Error(`Study ${name} is not ready at ${tier}: await vrPoker.prepareStudy("${name}") before still().`);
    }
    return slot.study;
  };
  return { clear, prepare, get };
};

// Lazy even in the full build. A missing factory is an error, never a seat-camera fallback.
export const loadStudy: Factory = async (name, config, tier, base) => {
  if (names.actors.includes(name)) {
    const { makeActorStudy } = await import("./actors");
    return makeActorStudy(name, config, tier, base);
  }
  if (names.grips.includes(name)) {
    const { makeGripStudy } = await import("./grips");
    return makeGripStudy(name, config, tier, base);
  }
  throw new Error(`Not a study: ${name}.`);
};
