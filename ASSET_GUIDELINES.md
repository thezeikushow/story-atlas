# Asset guidelines

- PNG, exported at 1x with hard pixel edges. Transparent except room backgrounds.
- File name: the asset ID in lowercase plus `.png`, for example `chr_top_sage_idle.png`. Keep all files in the repo root.
- Animations are one horizontal strip: width = frame width x number of frames.
- Character layers share one 96x96 canvas, feet at (48, 89). Seated poses keep the desktop line at y = 64.
- Layer order, back to front: hairback, body, bottom, top, face, hairfront, accessories.
- Every layer of an animation needs the same frame count and timing as the body.
- Missing files will show as labelled placeholder boxes (added with the character phase).
- Start with P1. P2 and P3 can wait.
