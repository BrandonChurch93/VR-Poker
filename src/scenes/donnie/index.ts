// The system of the stand-in Donnie: slot "men" (src/core/CONTRACT.md, G). The puppet all three men share is in src/scenes/sal/puppet.
import { DONNIE } from "./character";
import { makeManSystem } from "../sal/puppet/system";

export const system = makeManSystem(DONNIE);
