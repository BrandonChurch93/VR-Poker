// scratch: the gate's own lines that only read files (no test, no browser)
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { keptLine, filmingHoldsLine, readmeParametersLine } from "../../../tools/lib/gate3.mjs";
import { config, root, at } from "../../../tools/lib/paths.mjs";
const cfg = config();
const tracked = (spawnSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 256 * 2 ** 20 }).stdout || "").split("\0").filter(Boolean);
const text = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const say = (what, r) => console.log(`${typeof r.status === "symbol" ? String(r.status) : r.status} | ${what} | ${String(r.detail).slice(0, 330)}`);
const unitName = { sal: "Sal", room: "The Room", table: "The Table", hands: "The Hands", vince: "Vince", donnie: "Donnie", shop: /(The )?(Shop|Buy Menu)/ };
say("P6 shopSheet", keptLine(tracked, cfg, "shopSheet"));
say("P6 unitStill shop", keptLine(tracked, cfg, "unitStill", { Unit: unitName.shop }));
say("P7 previewWholeHand", keptLine(tracked, cfg, "previewWholeHand"));
for (const u of Object.keys(cfg.units)) say(`P7 unitStill ${u}`, keptLine(tracked, cfg, "unitStill", { Unit: unitName[u] ?? u }));
say("P7 FILMING holds", filmingHoldsLine(text(at("FILMING.md"))));
say("P7 README parameters", readmeParametersLine(text(at("README.md"))));
