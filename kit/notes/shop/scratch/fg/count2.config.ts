import base from "/home/user/workspace/VR-Poker/vite.config";
const cfg = base as any;
for (const p of cfg.test.projects) if (p.test.name === "unit") p.test.setupFiles = ["/tmp/fg/count2.setup.ts"];
export default cfg;
