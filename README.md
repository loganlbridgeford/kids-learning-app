# Daniel in the Lions' Den

A phone shell of Daniel 6. `index.html` draws the story and the call. The night watch is a stone den in `den-scene.js`. Daniel and the lions are the painted pictures. The knight is a solid figure. The den loads Three.js from a CDN.

## Play the shell

Serve this folder and open the site in a phone-width browser.

```bash
python3 -m http.server 47321
```

Open `http://127.0.0.1:47321/`.

1. Read the story.
2. Press **Continue**.
3. On the call, press **Continue**. The servant stands, then the watch starts.
4. Press the **arrow keys** to move the knight through the den. He stays off Daniel. Press **S** to strike. Hold **D** to block. The on-screen stick, Strike, and Shield do the same.
5. Shadows come in around Daniel the same way they do on the other nights, and an archer stands on the ring and shoots at Daniel. A strike cuts a shadow in front of the knight. Hold block to stop a swing or an arrow. The lions stay calm unless the knight touches one. A touch makes that lion swipe. A block from that direction stops the swipe. A strike pushes the lion back and does not remove it. Keep Daniel safe and the knight standing until the timer hits `0:00`.

The round lasts 75 seconds. Add `?t=` and a number of seconds to shorten it. `http://127.0.0.1:47321/?t=10` runs a 10 second watch. A missing or invalid `t` stays at 75 seconds.

## What the shell keeps fixed

The story page follows Daniel 6. King Darius, the high officials, and the satraps are the people in that chapter. The knight is not an angel, not God, and not the one who saves Daniel. The lions do not harm Daniel. They swipe only when the knight touches them. The win card quotes Daniel 6:22-23.
