// Donnie's system: slot "men" (src/core/CONTRACT.md, G).
// Loads Donnie's built body GLB (skeleton, seated/table actions, clean clay stand-in head on donnie_head_mount)
// with graceful fallback to the procedural stand-in if assets are unavailable.
import { DONNIE } from "./character";
import { makeManSystem } from "../sal/puppet/system";
import { builtDonnie } from "./built";

export const system = makeManSystem(DONNIE, { drawer: builtDonnie() });
