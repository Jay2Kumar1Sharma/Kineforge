# Status

Version 0.1.0, first public version. Keep this file neutral and current; it is not a diary.

## Tested on Linux
- 2D and 3D from the same storyboard, constant themes, optional liquid glass.
- Every scene type except `shot`, as stills in the 3D demo. `feed` and `doc` are untested in 2D, 4x5 and 16x9.
- 9x16, 4x5 and 16x9. Built-in music and effects at about -14 LUFS.
- Settings with auto, checks, versions, restore, MP4 editing.

## Not tested yet
- Windows and macOS.
- The API-key mode with a real provider (it passed against a stand-in server).
- `intake --site`.

## Limits
- 3D is slow without a graphics card: about 6 minutes for 15 s, and 14-17 minutes for 35 s, on two cores at 30 fps. 2D takes about 30 seconds for 15 s.
- Product screens are simplified rebuilds. Label them "Example", and prefer real screenshots.

## Ideas for later
- 3D scene for physical products (GLB model)
- Voiceover and captions
- Optional AI music
