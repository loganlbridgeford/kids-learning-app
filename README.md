# Daniel in the Lions' Den

A phone shell of Daniel 6. One file, `index.html`, draws the story, the call, and the night watch. No build step and no network assets.

## Play the shell

Serve this folder and open the site in a phone-width browser.

```bash
python3 -m http.server 47321
```

Open `http://127.0.0.1:47321/`.

1. Read the story.
2. Press **Continue**.
3. On the call, press **Continue**. The servant stands, then the watch starts.
4. Drag the stick (or use the arrow keys or WASD) to walk the servant anywhere on the den floor. The view is angled from above, so he can walk up, down, left and right and around Daniel and the lions. Tap **Strike** (or press `J`) to clear a shadow. Hold **Shield** (or `K`) to stop a shadow in front of him. The shield does not remove it.
5. Keep Daniel's bar above empty until the timer hits `0:00`.

The round lasts 75 seconds. Add `?t=` and a number of seconds to shorten it. `http://127.0.0.1:47321/?t=10` runs a 10 second watch. A missing or invalid `t` stays at 75 seconds. Add `practice=1` and foes deal no damage. Add `skip=1` to jump straight to the watch.

## Real-3D test room

Add `?room=3d` to play the same game in a real 3D room (three.js, custom rigged characters matching the approved concept art, Babylonian den lighting and soft shadows). The rules, controls, lessons, HUD and screens are the same modules the 2D room uses; `den3d/` only draws. The 3D code loads only when `room=3d` is present. Licensing is listed in `assets/den3d/LICENSES.md`, and `scripts/den3d/build.mjs` rebuilds the tree-shaken three.js bundle.

## What the shell keeps fixed

The story page follows Daniel 6. King Darius, the high officials, and the satraps are the people in that chapter. The servant is not an angel, not God, and not the one who saves Daniel. Shadows are the only things he can strike. The win card quotes Daniel 6:22-23.
