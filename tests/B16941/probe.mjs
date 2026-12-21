import { readTheList } from "../../src/sound/testing/listread.ts";
import { gap } from "./gap.ts";
console.log((await readTheList()).said);
for(const [target, prime] of [["hairspray",true],["hairspray",false],["lighter",true],["boombox",false]]) {
  try {console.log("GAP",JSON.stringify(gap(target,prime)));}
  catch(e) {console.log("BLOCKED",target,prime,e.message);}
}
