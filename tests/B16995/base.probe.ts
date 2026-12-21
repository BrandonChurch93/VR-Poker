import { it } from "vitest";
import { routes, stroke } from "./routes";

for (const route of routes) it("record original "+route, () => { stroke(route); },30000);
