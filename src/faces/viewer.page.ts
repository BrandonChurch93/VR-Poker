// The bench page of the face viewer (src/faces/viewer.html). Not part of the game's page.
import * as THREE from "three";
import { config } from "../core/config";
import type { ManName } from "../game/events";
import { MEN } from "./names";
import { mountFaceViewer } from "./viewer";

const ask = new URLSearchParams(location.search);
const man = (MEN as readonly string[]).includes(ask.get("man") ?? "") ? (ask.get("man") as ManName) : "Sal";
const head = ask.get("head");
const container = document.getElementById("faces")!;
// ?renderer=page: the page makes the renderer and draws, as the engine would with its own.
let renderer: THREE.WebGLRenderer | undefined;
if (ask.get("renderer") === "page") {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  container.appendChild(renderer.domElement);
  renderer.setSize(container.clientWidth, container.clientHeight, false);
}
const viewer = mountFaceViewer({
  container,
  renderer,
  config,
  man,
  lineId: ask.get("line"),
  stepped: ask.get("stepped") !== "0",
  // The site's base: this page sits two folders under it in the dev server.
  url: new URL("../../", location.href).pathname,
  headUrl: head ? () => head : undefined,
  facesUrl: ask.get("faces") ?? undefined,
  seed: Number(ask.get("seed") ?? 1) || 1,
  // ?tier=rough shows the rough head; anything else the film head.
  tier: ask.get("tier") === "rough" ? "rough" : "film",
});
// For a tool or a test that drives the page.
(window as unknown as { faceViewer: typeof viewer }).faceViewer = viewer;
if (renderer) {
  const loop = () => {
    viewer.draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
