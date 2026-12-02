// index.html loads this before src/main.ts, so the page stands (the picture, the button, the words)
// before the game's code has run, and still stands if that code fails to start.
import { buildPage } from "./page/page";

buildPage();
