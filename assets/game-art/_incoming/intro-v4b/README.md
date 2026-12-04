# _incoming/intro-v4b (Clip Studio, QC'd Dec 4 2026)

Draft drop. Not wired in. Safe to ignore until the cloud agent merges it.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Actor: eve (rig v4b; walk head bob 3 px, planted idle, sandal gaps closed). Other Eden actors unchanged, not re-pushed.
Background: back/middle/front at half size (2280x1080). back opaque, middle and front alpha. Front grass edge and haze cleaned vs v4.
Every sprite faces RIGHT. 8x4 sheets, rows 0 idle, 1 walk, 2 attack, 3 hit. worldHeight uses knight head top 361 px = 1.46. windupFrames is a guess (2).
