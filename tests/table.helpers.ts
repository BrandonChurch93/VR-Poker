// For the table's tests that hand `buildTable` a props file made in the test (a few models, not the shipped
// file). In a browser the table draws no plain shape for a built part (the lead's B441, 3): a props file with
// no model for a kind of a built part is an error by name. A made-up file is therefore made whole here: every
// kind the shipped file has a model for gets a small one, unless the test has put its own in.
import * as THREE from "three";
import { PROP_GLB_NAME } from "../src/scenes/table/draw";

/** Adds a small lit model under each name of the props file that `props` does not have yet. Returns what it added. */
export const aModelForEveryKind = (props: THREE.Object3D): THREE.Mesh[] => {
  const added: THREE.Mesh[] = [];
  for (const name of Object.values(PROP_GLB_NAME)) {
    if (props.getObjectByName(name)) continue;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshStandardMaterial());
    mesh.name = name;
    props.add(mesh);
    added.push(mesh);
  }
  return added;
};

/**
 * What the shipped files need to be read where there is no browser (three's loader asks for these): to be
 * stubbed with `vi.stubGlobal` beside `window`. Without them the loader throws, and the table no longer
 * falls back to plain shapes when it does.
 */
export const LOADER_GLOBALS: Readonly<Record<string, unknown>> = {
  self: globalThis,
  createImageBitmap: async () => ({ width: 1, height: 1, close() {} }),
};
