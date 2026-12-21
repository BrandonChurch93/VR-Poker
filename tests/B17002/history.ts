import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { BEFORES_LONG_STEPS } from "../../src/scenes/sal/puppet/system";
import { ridesRest, underRide } from "../../src/scenes/sal/puppet/rides";
import { readTheList } from "../../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
console.log("list", await readTheList());
const { engine } = startNight({ preset:"night.first", seed:2, mode:"capture", autoplay:true });
const w = engine.world;
type S = typeof w.men.Sal;
type Start = { action: string; variant: number; since: number };
const key = (b: Start) => b.action+"."+b.variant+"@"+b.since;
const name = (s:S) => key({action:s.action, variant:s.variant, since:s.actionSince});
const prev = (s:S) => s.beforesLong.map(key).join(" / ");
let old: Start[] = [], prior = -1, priorUnder = "", first = -1;
const traces:string[]=[];
while (!w.game.over && (first < 0 || w.tick < first + 500)) {
  engine.step(1);
  const s = w.men.Sal, u = underRide(s);
  const change = prior !== s.actionSince;
  if (!change && priorUnder === name(u)) continue;
  const row = [w.tick, name(s), ridesRest(s) ? "over "+name(u) : "plain", prev(s), "under "+prev(u)];
  priorUnder = name(u);
  prior = s.actionSince;
  if (change && s.before) {
    const want:Start[] = [];
    for (const b of [s.before,...old]) {
      want.push(b);
      if (want.length >= s.befores.length && s.actionSince - b.since >= BEFORES_LONG_STEPS*k) break;
    }
    old=want;
    const expected = old.map(key).join(" / ");
    if (expected !== prev(s)) {
      if (first<0) first=w.tick;
      row.push("old test expected "+expected);
    }
  }
  traces.push(row.join(" | "));
  if (first<0 && traces.length>12) traces.shift();
}
console.log("first divergence",first);
console.log(traces.join("\n"));
