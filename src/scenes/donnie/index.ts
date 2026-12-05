// Donnie's system: slot "men" (src/core/CONTRACT.md, G).
// Loads Donnie's built body GLB (skeleton, seated/table actions, clean clay stand-in head on donnie_head_mount)
// with graceful fallback to the procedural stand-in if assets are unavailable.
import { DONNIE } from "./character";
import { cutByHisOwnLine, makeManSystem } from "../sal/puppet/system";
import { businessGate } from "../men/known";
import { builtDonnie } from "./built";
import { clipSteps, longestSteps } from "./built/played";

// What is drawn decides the length (the lead's ruling B520 (2)): each action lasts as long as the performance
// of the body's file that is drawn for it, and a business he picks himself begins only if it can end before
// his next action that is already known. The game's own waits (`busyUntil`) are not moved.
export const system = makeManSystem(DONNIE, { drawer: builtDonnie(), clipSteps, businessMayBegin: businessGate("Donnie", longestSteps, cutByHisOwnLine) });
