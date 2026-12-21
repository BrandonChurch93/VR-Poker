import { execFileSync } from "node:child_process";
import { defineConfig } from "vitest/config";

// Only this production file changed. Read directly from the original commit.
const base = "fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3";
export default defineConfig({
  test: { include: ["tests/B16995/base.probe.ts"] },
  plugins: [{
    name:"baseline-hears", enforce:"pre",
    load(id) {
      if (!id.endsWith("/src/shop/hears.ts")) return;
      console.log("BASELINE",base);
      return execFileSync("git",["-c","gc.auto=0","-c","maintenance.auto=false","show",base+":src/shop/hears.ts"],
        {encoding:"utf8",env:{...process.env,GIT_NO_LAZY_FETCH:"1"}});
    },
  }],
});
