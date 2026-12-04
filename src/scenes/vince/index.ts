// Vince's system: slot "men" (src/core/CONTRACT.md, G).
// Loads the built Vince body + skeleton + actions (with clay stand-in head on vince_head_mount) when shipped;
// otherwise draws the stand-in puppet cleanly without requesting missing files.
import { VINCE } from "./character";
import { makeManSystem } from "../sal/puppet/system";
import { builtVince } from "./built";

export const system = makeManSystem(VINCE, { drawer: builtVince() });
