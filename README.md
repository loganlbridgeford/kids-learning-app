# Daniel in the Lions' Den

A phone shell of Daniel 6. `index.html` draws the story, the call, and the night watch. The den's painted characters are posed in `den-anim.js` from the cutouts in `assets/concept/parts/`. No build step and no network assets.

## Play the shell

Serve this folder and open the site in a phone-width browser.

```bash
python3 -m http.server 47321
```

Open `http://127.0.0.1:47321/`.

1. Read the story.
2. Press **Continue**.
3. On the call, press **Continue**. The servant stands, then the watch starts.
4. Hold the stick to move the servant through the den. He stays off Daniel. Swipe a shadow near him to clear it. Hold **Shield** to stop a shadow in front of him. The shield does not remove it.
5. Keep Daniel's bar above empty until the timer hits `0:00`.

The round lasts 75 seconds. Add `?t=` and a number of seconds to shorten it. `http://127.0.0.1:47321/?t=10` runs a 10 second watch. A missing or invalid `t` stays at 75 seconds.

## What the shell keeps fixed

The story page follows Daniel 6. King Darius, the high officials, and the satraps are the people in that chapter. The servant is not an angel, not God, and not the one who saves Daniel. Shadows are the only things he can strike. The win card quotes Daniel 6:22-23.

## A 3D trial

`3d/index.html` is a separate behind-the-shoulder trial of the same watch. It does not change the flat game. Open `http://127.0.0.1:47321/3d/`. The page loads Three.js from a CDN.

The stick moves the servant relative to the camera. A fast flick slashes. A slower drag on the right side turns. Hold **Shield** to stop a shadow or an arrow in front of him. The shield does not remove a shadow. `?t=10` shortens this round too.
