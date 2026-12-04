# _incoming/intro-v2 (Clip Studio Eden, QC'd Dec 3 2026)
Draft drop. Not wired in. Safe to ignore until the cloud agent merges it.

Decode (any git-capable shell):
    for f in *.webp.b64; do base64 -d "$f" > "${f%.b64}"; done

Actors: adam, eve (rig v4), cain, abel, cherub, serpent. Cherub sheet is downscaled 50% for size.
Background: back/middle/front at half size (2280x1080). back opaque, middle and front alpha. Layer geometry (parallax/depth/y/width/height) copied from noah-v3: re-tune. Clip Studio's own parallax values were 0.25 / 1.0 / 1.35.
Every sprite faces RIGHT. Sheets are 8x4: rows 0 idle, 1 walk, 2 attack, 3 hit; 8 cells each; short clips retimed by held frames. Cell anchor (ground pivot) sits a few px above the cell bottom.
worldHeight = cell height in game units; scale is uniform with knight head top (361 px) = 1.46. windupFrames is a guess (2): tune in code.
