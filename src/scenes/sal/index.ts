// The system of Sal: slot "men" (src/core/CONTRACT.md, G). The puppet all three men share is in src/scenes/sal/puppet.
import { SAL } from "./character";
import { builtSal } from "./built";
import { makeManSystem } from "./puppet/system";

// The built Sal (src/scenes/sal/built) draws when his four files are shipped; until then, and whenever one
// is missing, the stand-in draws exactly as before. The puppet's system writes world.men.Sal either way.
export const system = makeManSystem(SAL, { drawer: builtSal() });

// What the other folders read of the men, as functions over world.men.
export * from "./puppet/api";
export { poseOf, type ManPose } from "./puppet/pose";
export { NOT_IN_CONFIG } from "./picture";
