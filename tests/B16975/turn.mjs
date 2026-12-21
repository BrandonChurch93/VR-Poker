import { readTheList } from "../../src/sound/testing/listread.ts";
import { turn22 } from "./turn.ts";
console.log((await readTheList()).said);
console.log("TURN",JSON.stringify(turn22()));
