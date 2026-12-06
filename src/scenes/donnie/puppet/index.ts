// DONNIE'S PUPPET MODULE (mirrors src/scenes/sal/puppet/ without duplicating the shared puppet engine).
// Re-exports Donnie's character specification, parts/acts manifest, shared puppet system factory,
// and Donnie's built-body drawer wiring.
import { makeManSystem, type ManSystemOptions } from "../../sal/puppet/system";
import { DONNIE } from "../character";
import { builtDonnie, type BuiltDonnieOptions } from "../built";

export { DONNIE } from "../character";
export { DONNIE_FLAGGED } from "../parts";
export { ACTIONS, LOOK_ACTIONS, LOOK_VARIANTS } from "../../sal/puppet/actions";
export { frameOf, poseOf } from "../../sal/puppet/pose";
export { makeManSystem, type ManSystemOptions } from "../../sal/puppet/system";

/** Builds Donnie's full runtime System (slot "men") wired to his built body GLB with stand-in fallback. */
export const makeDonnieSystem = (options: BuiltDonnieOptions & Omit<ManSystemOptions, "drawer"> = {}) =>
  makeManSystem(DONNIE, { drawer: builtDonnie(options) });
