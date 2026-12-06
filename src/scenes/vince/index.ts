// Vince's system: slot "men" (src/core/CONTRACT.md, G).
// Loads the built Vince body + skeleton + actions (with clay stand-in head on vince_head_mount) when shipped;
// otherwise draws the stand-in puppet cleanly without requesting missing files.
import { VINCE } from "./character";
import { cutByHisOwnLine, makeManSystem } from "../sal/puppet/system";
import { businessGate } from "../men/known";
import { builtVince } from "./built";
import { clipSteps, longestSteps } from "./built/played";

// What is drawn decides the length (the lead's ruling B520 (2)): each action lasts as long as the performance
// of the body's file that is drawn for it, and a business he picks himself begins only if it can end before
// his next action that is already known. The game's own waits (`busyUntil`) are not moved.
export const system = makeManSystem(VINCE, { drawer: builtVince(), clipSteps, businessMayBegin: businessGate("Vince", longestSteps, cutByHisOwnLine) });
