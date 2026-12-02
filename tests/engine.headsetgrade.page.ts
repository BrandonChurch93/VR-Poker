// Run in a page by tests/engine.headsetgrade.test.ts (not a test file itself). Draws one small scene two
// ways with the same grade and gives both pictures' bytes back:
//   the page's way     into the Sampler, one sample, no lens: the grade as a pass after the frame.
//   the session's way  straight to the canvas with useHeadsetGrade: the grade at the end of every material,
//                      as a headset session's frame is drawn. (No headset and no emulator here: only the
//                      shader a session's frame would run.)
// And once more straight to the canvas with the plain curve and no grade, to show the grade moves pixels.
import * as THREE from "three";
import { useHeadsetGrade, type HeadsetGrade } from "../src/core/headsetgrade";
import { Sampler } from "../src/core/sampler";

const SIZE = 64;

export const run = (grade: HeadsetGrade): { page: number[]; session: number[]; plain: number[]; toneMapping: number; size: number } => {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(SIZE, SIZE, false);
  const gl = renderer.getContext();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10);
  camera.position.set(0, 0, 3);
  camera.lookAt(0, 0, 0);
  // A lit backdrop that fills the view, so no pixel is bare background, and four lit tiles and four flat ones.
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(0.5, 0.42, 0.3), roughness: 0.9 }));
  backdrop.position.z = -0.5;
  scene.add(backdrop);
  const colours: [number, number, number][] = [
    [0.8, 0.2, 0.1],
    [0.1, 0.5, 0.9],
    [0.18, 0.18, 0.18],
    [1.6, 1.4, 0.9],
  ];
  colours.forEach((c, i) => {
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2]), roughness: 0.6 }));
    lit.position.set(-0.75 + i * 0.5, 0.35, 0);
    scene.add(lit);
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2]) }));
    flat.position.set(-0.75 + i * 0.5, -0.35, 0);
    scene.add(flat);
  });
  const lamp = new THREE.PointLight(0xffe2b8, 14);
  lamp.position.set(0.6, 0.9, 2);
  scene.add(lamp);
  scene.add(new THREE.AmbientLight(0x8090a0, 0.4));

  const read = (): number[] => {
    const px = new Uint8Array(SIZE * SIZE * 4);
    gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return Array.from(px);
  };

  const sampler = new Sampler(renderer);
  sampler.setSize(SIZE, SIZE);
  sampler.render({ scene, camera, samples: 1, grade });
  const page = read();

  renderer.setRenderTarget(null);
  renderer.toneMapping = grade.toneCurve === "none" ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = grade.exposure;
  renderer.render(scene, camera);
  const plain = read();

  const toneMapping = useHeadsetGrade(renderer, grade);
  renderer.render(scene, camera);
  const session = read();

  renderer.dispose();
  return { page, session, plain, toneMapping, size: SIZE };
};
