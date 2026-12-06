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

// FOR MEASURING ON THE DRAWN PICTURE (pipeline/faces/player_sheet.mjs). Only with ?renderer=page, where
// the page owns the renderer and so sees what the viewer draws and through which camera.
//   picture()  the face as the viewer draws it now, a PNG.
//   parts()    the same pose through the same camera, drawn again with every part in one flat colour
//              (the head file's own `_PART` number on each point; the cigar white; all else black), a PNG.
//              A tool counts on it the pixels between the lips that are not skin.
//   mouthAt(point)  where a point of the head's mesh (metres, the file's own axes) lands on the picture, in pixels.
if (renderer) {
  const page = renderer;
  let scene: THREE.Scene | null = null;
  let camera: THREE.Camera | null = null;
  const render = page.render.bind(page);
  page.render = (s: THREE.Object3D, c: THREE.Camera) => {
    scene = s as THREE.Scene;
    camera = c;
    render(s, c);
  };
  // 0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 mouth_interior; optional 6 hair, 7 fringe, 8 brow_L, 9 brow_R, 10 mustache
  const COLOURS = [
    [1, 0, 0], [0, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0], [0, 0, 1],
    [0.5, 0.25, 0], [0.75, 0.4, 0.1], [0.3, 0.6, 0.2], [0.2, 0.6, 0.4], [0.6, 0.3, 0.7],
  ];
  const flat = new Map<THREE.Mesh, THREE.Material>();
  const partColours = new Map<THREE.Mesh, THREE.BufferAttribute>();
  const flatOf = (mesh: THREE.Mesh): THREE.Material => {
    let m = flat.get(mesh);
    if (m) return m;
    const part = mesh.geometry.getAttribute("_part");
    if (part) {
      const colour = new Float32Array(part.count * 3);
      for (let i = 0; i < part.count; i++) colour.set(COLOURS[Math.round(part.getX(i))] ?? [0, 0, 0], i * 3);
      partColours.set(mesh, new THREE.BufferAttribute(colour, 3));
      m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
    } else {
      let own = false;
      for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (o.name === "cigar") own = true;
      m = new THREE.MeshBasicMaterial({ color: own ? 0xffffff : 0x000000, toneMapped: false, side: THREE.DoubleSide });
    }
    flat.set(mesh, m);
    return m;
  };
  const skin = (): THREE.Mesh | null => {
    let found: THREE.Mesh | null = null;
    scene?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry.getAttribute("_part") && (!found || mesh.geometry.getAttribute("position").count > found.geometry.getAttribute("position").count)) found = mesh;
    });
    return found;
  };
  (window as unknown as { faceBench: unknown }).faceBench = {
    picture(): string {
      viewer.draw();
      return page.domElement.toDataURL("image/png");
    },
    parts(): string {
      viewer.draw();
      if (!scene || !camera) return "";
      // The head's own colours (its paint lies on the points) are put back after the picture.
      const was: [THREE.Mesh, THREE.Material | THREE.Material[], THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined][] = [];
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        was.push([mesh, mesh.material, mesh.geometry.getAttribute("color")]);
        mesh.material = flatOf(mesh);
        const colours = partColours.get(mesh);
        if (colours) mesh.geometry.setAttribute("color", colours);
      });
      const back = scene.background;
      scene.background = new THREE.Color(0x000000);
      render(scene, camera);
      const url = page.domElement.toDataURL("image/png");
      for (const [mesh, material, colour] of was) {
        mesh.material = material;
        if (colour) mesh.geometry.setAttribute("color", colour);
        else if (partColours.has(mesh)) mesh.geometry.deleteAttribute("color");
      }
      scene.background = back;
      return url;
    },
    mouthAt(point: [number, number, number]): [number, number] | null {
      viewer.draw();
      const mesh = skin();
      if (!mesh || !camera) return null;
      scene!.updateMatrixWorld(true);
      const v = mesh.localToWorld(new THREE.Vector3(...point)).project(camera);
      return [((v.x + 1) / 2) * page.domElement.width, ((1 - v.y) / 2) * page.domElement.height];
    },
    names(): string[] {
      const out: string[] = [];
      scene?.traverse((o) => out.push(`${o.type}:${o.name}`));
      return out;
    },
  };
}
// ?still=1: the page draws only when it is asked to (faceBench.picture()). For a tool that takes stills:
// the build's capture browser draws as fast as it can, and each still then waits behind those pictures.
if (renderer && ask.get("still") !== "1") {
  const loop = () => {
    viewer.draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
