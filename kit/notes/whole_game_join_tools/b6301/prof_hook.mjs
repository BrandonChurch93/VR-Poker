// B6547 (3): loaded before a9.mjs by `node --import`; a9.mjs's bytes are not changed. Its one act: the browser a9 starts is given a debug port (9333).
import { chromium } from "/home/user/workspace/VR-Poker/node_modules/playwright-core/index.mjs";
const launch0 = chromium.launch.bind(chromium);
chromium.launch = (o = {}) => launch0({ ...o, args: [...(o.args || []), "--remote-debugging-port=9333"] });
