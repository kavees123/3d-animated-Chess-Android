# Animated rigs for armies 9 through 14

Use Node 22 or newer, a C++17 compiler named g++ with OpenMP, and the Embree 4 development files. Run both commands from the release source directory.

```sh
node tools/extrarig/build.cjs
node checks/extrarig.cjs
```

The first command reads the same model sources as the board in tools/views/model and validates the vertex counts of both colors against app/models.js. It builds in work/extrarig and writes app/extrarig.js. The animation math lives in tools/extrarig/deform.js. Update the model exporter and rebuild the board meshes before rebuilding the rigs if geometry changes.

The second command uses @napi-rs/canvas and the current app/depth.js renderer to check every actor across eleven poses and produce six preview sheets in checks.

At runtime, load app/extrarig.js alongside app/models.js and app/depth.js. Call extraMesh with the army index, zero-based role, white boolean and a pose from 0 to 54. The returned mesh uses local +X as forward and +Z as up. The two most recent actors reuse position and normal buffers on each call. Render before requesting a different pose of the same actor. Copy those two arrays if a pose must be held for later.
