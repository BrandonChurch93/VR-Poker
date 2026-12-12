78a\
        const c239L = []; root.traverse((o) => { if (o.isLight && o.shadow) { c239L.push(o); o.shadow.intensity = 0; } });\
        const c239M = []; mount.traverse((o) => { if (o.isMesh) { c239M.push(o); o.receiveShadow = false; } });
115a\
          win.__c239 = { lights: c239L.map((o) => [o.type, o.castShadow, o.shadow.intensity]), meshes: c239M.map((o) => [o.name, o.receiveShadow]) };
260s/return { c218: {/return { c239: win.__c239, c218: {/
