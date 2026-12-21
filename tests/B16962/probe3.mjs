import {readTheList} from "../../src/sound/testing/listread.ts";
import {triple} from "./triple.ts";
console.log((await readTheList()).said);
for(const path of [0,1,2,3,4,5]) {
  const {tally,...r}=triple(path);
  const {noOrder,...ledger}=tally;
  console.log("CUE",JSON.stringify({...r,tally:ledger}));
}
